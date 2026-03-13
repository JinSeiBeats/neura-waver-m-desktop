#!/usr/bin/env node

/**
 * @fileoverview Unified cron scheduler HTTP server.
 *
 * Pure Node.js HTTP server (no Express dependency). Loads cron modules from
 * the registry, runs them on their declared schedules, and evaluates hooks
 * after every run. Designed for Docker deployment via crons/docker-compose.yml.
 *
 * Environment variables:
 *   PORT           - HTTP server port (default: 3061)
 *   SCAN_SCHEDULE  - Override schedule for testing (applies to all crons)
 *   DEVTOOLS_URL   - devtools-manager base URL (default: http://localhost:3050)
 *   WORKER_URL     - worker-core URL for hook actions (default: http://localhost:3021)
 *   SLACK_WEBHOOK_URL - Slack webhook for alert hooks
 */

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { loadCronModule, createCronContext } from './shared/cron-module.js';
import { evaluateHooks, executeActions } from './shared/hook-evaluator.js';
import { formatDuration, summarizeCronResult } from './shared/summarizer.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const PORT = parseInt(process.env.PORT || '3061', 10);
const SCAN_SCHEDULE_OVERRIDE = process.env.SCAN_SCHEDULE || null;

// ---------------------------------------------------------------------------
// Cron expression parser
// ---------------------------------------------------------------------------

/**
 * Parse a single cron field (minute, hour, day-of-month, month, day-of-week).
 * Supports: *, specific values, comma-separated lists, ranges (a-b), steps (* /n, a-b/n).
 *
 * @param {string} field   - Raw cron field (e.g., star-slash-5, "1,15", "0-23/2", "1-5")
 * @param {number} min     - Minimum allowed value (inclusive)
 * @param {number} max     - Maximum allowed value (inclusive)
 * @returns {Set<number>}  - Set of matching values
 */
function parseCronField(field, min, max) {
  /** @type {Set<number>} */
  const values = new Set();

  for (const part of field.split(',')) {
    const trimmed = part.trim();

    // Step pattern: */n or range/n
    if (trimmed.includes('/')) {
      const [rangePart, stepStr] = trimmed.split('/');
      const step = parseInt(stepStr, 10);

      if (Number.isNaN(step) || step <= 0) continue;

      let rangeMin = min;
      let rangeMax = max;

      if (rangePart !== '*') {
        if (rangePart.includes('-')) {
          const [lo, hi] = rangePart.split('-').map(Number);
          if (!Number.isNaN(lo)) rangeMin = lo;
          if (!Number.isNaN(hi)) rangeMax = hi;
        } else {
          const start = parseInt(rangePart, 10);
          if (!Number.isNaN(start)) rangeMin = start;
        }
      }

      for (let i = rangeMin; i <= rangeMax; i += step) {
        values.add(i);
      }
      continue;
    }

    // Range pattern: a-b
    if (trimmed.includes('-')) {
      const [lo, hi] = trimmed.split('-').map(Number);
      if (!Number.isNaN(lo) && !Number.isNaN(hi)) {
        for (let i = lo; i <= hi; i++) {
          values.add(i);
        }
      }
      continue;
    }

    // Wildcard
    if (trimmed === '*') {
      for (let i = min; i <= max; i++) {
        values.add(i);
      }
      continue;
    }

    // Specific value
    const num = parseInt(trimmed, 10);
    if (!Number.isNaN(num) && num >= min && num <= max) {
      values.add(num);
    }
  }

  return values;
}

/**
 * Parse a full 5-field cron expression into sets of allowed values.
 *
 * @param {string} expression - Cron expression (e.g., "0 star-slash-2 * * *")
 * @returns {{minute: Set<number>, hour: Set<number>, dayOfMonth: Set<number>, month: Set<number>, dayOfWeek: Set<number>}|null}
 */
function parseCronExpression(expression) {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) return null;

  return {
    minute:     parseCronField(parts[0], 0, 59),
    hour:       parseCronField(parts[1], 0, 23),
    dayOfMonth: parseCronField(parts[2], 1, 31),
    month:      parseCronField(parts[3], 1, 12),
    dayOfWeek:  parseCronField(parts[4], 0, 6),
  };
}

/**
 * Check if a Date matches a parsed cron schedule.
 *
 * @param {ReturnType<typeof parseCronExpression>} parsed - Parsed cron fields
 * @param {Date} date - Date to check
 * @returns {boolean}
 */
function matchesParsedCron(parsed, date) {
  if (!parsed) return false;

  return parsed.minute.has(date.getMinutes())
    && parsed.hour.has(date.getHours())
    && parsed.dayOfMonth.has(date.getDate())
    && parsed.month.has(date.getMonth() + 1)
    && parsed.dayOfWeek.has(date.getDay());
}

// ---------------------------------------------------------------------------
// Cron registration and state
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} RegisteredCron
 * @property {string} name
 * @property {string} schedule
 * @property {ReturnType<typeof parseCronExpression>} parsed
 * @property {boolean} loaded
 * @property {string|null} lastRunAt
 * @property {boolean} isRunning
 * @property {import('./shared/cron-module.js').CronResult|null} lastResult
 * @property {Array<{timestamp: string, success: boolean, severity: string, summary: string, durationMs: number}>} runHistory
 */

/** @type {Map<string, RegisteredCron>} */
const registeredCrons = new Map();
const startedAt = new Date().toISOString();
const MAX_HISTORY = 10;

/**
 * Load cron definitions from registry.yaml and register those that have modules on disk.
 */
function loadRegistry() {
  const registryPath = join(ROOT, 'crons', 'registry.yaml');
  if (!existsSync(registryPath)) {
    console.error('[scheduler] registry.yaml not found');
    return;
  }

  const registry = yaml.load(readFileSync(registryPath, 'utf-8'));

  /** @type {Array<{name: string, schedule: string}>} */
  const entries = [];

  // Universal crons
  for (const entry of registry.universal || []) {
    if (entry.status === 'active') {
      entries.push({ name: entry.name, schedule: entry.schedule });
    }
  }

  // Ecosystem crons
  for (const [, ecoCrons] of Object.entries(registry.ecosystems || {})) {
    if (!Array.isArray(ecoCrons)) continue;
    for (const entry of ecoCrons) {
      if (entry.status === 'active' && !entries.some((e) => e.name === entry.name)) {
        entries.push({ name: entry.name, schedule: entry.schedule });
      }
    }
  }

  // Register crons that have an index.js on disk
  for (const entry of entries) {
    const modulePath = join(ROOT, 'crons', entry.name, 'index.js');
    const hasModule = existsSync(modulePath);

    const schedule = SCAN_SCHEDULE_OVERRIDE || entry.schedule;
    const parsed = parseCronExpression(schedule);

    registeredCrons.set(entry.name, {
      name: entry.name,
      schedule,
      parsed,
      loaded: hasModule,
      lastRunAt: null,
      isRunning: false,
      lastResult: null,
      runHistory: [],
    });

    const status = hasModule ? 'loaded' : 'no module';
    console.log(`[scheduler] Registered: ${entry.name} (${schedule}) [${status}]`);
  }
}

/**
 * Run a single cron by name. Handles lifecycle, history recording, and hook evaluation.
 *
 * @param {string} cronName
 * @returns {Promise<import('./shared/cron-module.js').CronResult>}
 */
async function runSingleCron(cronName) {
  const reg = registeredCrons.get(cronName);
  if (!reg) {
    throw new Error(`Unknown cron: ${cronName}`);
  }
  if (!reg.loaded) {
    throw new Error(`Cron module not found on disk: ${cronName}`);
  }
  if (reg.isRunning) {
    throw new Error(`Cron already running: ${cronName}`);
  }

  reg.isRunning = true;
  const startTime = Date.now();

  console.log(`[scheduler][${cronName}] Starting...`);

  /** @type {import('./shared/cron-module.js').CronResult} */
  let result;

  try {
    const cronModule = await loadCronModule(ROOT, cronName);
    const ctx = createCronContext(ROOT, cronName, { save: true });
    result = await cronModule.run(ctx);
  } catch (err) {
    result = {
      success: false,
      summary: `Cron failed: ${err instanceof Error ? err.message : String(err)}`,
      data: { error: err instanceof Error ? err.stack : String(err) },
      severity: /** @type {'critical'} */ ('critical'),
    };
  }

  const durationMs = Date.now() - startTime;
  reg.lastRunAt = new Date().toISOString();
  reg.lastResult = result;
  reg.isRunning = false;

  // Maintain run history
  reg.runHistory.push({
    timestamp: reg.lastRunAt,
    success: result.success,
    severity: result.severity || 'ok',
    summary: result.summary,
    durationMs,
  });
  if (reg.runHistory.length > MAX_HISTORY) {
    reg.runHistory = reg.runHistory.slice(-MAX_HISTORY);
  }

  console.log(`[scheduler][${cronName}] ${summarizeCronResult(result)} (${formatDuration(durationMs)})`);

  // Evaluate hooks
  try {
    const triggeredActions = evaluateHooks(cronName, result, ROOT);
    if (triggeredActions.length > 0) {
      console.log(`[scheduler][${cronName}] ${triggeredActions.length} hook action(s) triggered`);
      await executeActions(triggeredActions, { root: ROOT, cronName });
    }
  } catch (hookErr) {
    console.error(`[scheduler][${cronName}] Hook evaluation error: ${hookErr instanceof Error ? hookErr.message : String(hookErr)}`);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Schedule ticker
// ---------------------------------------------------------------------------

/**
 * Check all registered crons against the current time.
 * Runs matching crons that have modules on disk and are not already running.
 */
function tick() {
  const now = new Date();

  for (const [name, reg] of registeredCrons) {
    if (!reg.loaded || reg.isRunning) continue;

    if (matchesParsedCron(reg.parsed, now)) {
      // Prevent re-triggering within the same minute
      if (reg.lastRunAt) {
        const lastRun = new Date(reg.lastRunAt);
        if (
          lastRun.getFullYear() === now.getFullYear() &&
          lastRun.getMonth() === now.getMonth() &&
          lastRun.getDate() === now.getDate() &&
          lastRun.getHours() === now.getHours() &&
          lastRun.getMinutes() === now.getMinutes()
        ) {
          continue;
        }
      }

      // Fire and forget -- errors are caught inside runSingleCron
      runSingleCron(name).catch((err) => {
        console.error(`[scheduler][${name}] Unhandled error: ${err instanceof Error ? err.message : String(err)}`);
      });
    }
  }
}

// ---------------------------------------------------------------------------
// HTTP server
// ---------------------------------------------------------------------------

/**
 * Send a JSON response.
 *
 * @param {import('node:http').ServerResponse} res
 * @param {number} statusCode
 * @param {Object} body
 */
function jsonResponse(res, statusCode, body) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body, null, 2));
}

/**
 * Parse the request body as JSON.
 *
 * @param {import('node:http').IncomingMessage} req
 * @returns {Promise<Object>}
 */
function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf-8');
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const method = req.method || 'GET';

  try {
    // GET /health
    if (pathname === '/health' && method === 'GET') {
      const activeCrons = Array.from(registeredCrons.values()).filter((r) => r.loaded);
      const runningCrons = activeCrons.filter((r) => r.isRunning);

      /** @type {Record<string, string|null>} */
      const lastRuns = {};
      for (const r of activeCrons) {
        lastRuns[r.name] = r.lastRunAt;
      }

      jsonResponse(res, 200, {
        status: 'ok',
        uptime: process.uptime(),
        startedAt,
        activeCrons: activeCrons.length,
        runningCrons: runningCrons.length,
        lastRuns,
      });
      return;
    }

    // GET /crons
    if (pathname === '/crons' && method === 'GET') {
      const crons = Array.from(registeredCrons.values()).map((r) => ({
        name: r.name,
        schedule: r.schedule,
        loaded: r.loaded,
        isRunning: r.isRunning,
        lastRunAt: r.lastRunAt,
        lastSeverity: r.lastResult?.severity || null,
        lastSuccess: r.lastResult?.success ?? null,
        lastSummary: r.lastResult?.summary || null,
      }));

      jsonResponse(res, 200, { crons });
      return;
    }

    // POST /crons/:name/run
    const runMatch = pathname.match(/^\/crons\/([a-z0-9-]+)\/run$/);
    if (runMatch && method === 'POST') {
      const cronName = runMatch[1];
      const reg = registeredCrons.get(cronName);

      if (!reg) {
        jsonResponse(res, 404, { error: `Unknown cron: ${cronName}` });
        return;
      }

      if (!reg.loaded) {
        jsonResponse(res, 400, { error: `Cron module not found on disk: ${cronName}` });
        return;
      }

      if (reg.isRunning) {
        jsonResponse(res, 409, { error: `Cron already running: ${cronName}` });
        return;
      }

      // Run async, respond immediately with 202
      runSingleCron(cronName).catch((err) => {
        console.error(`[scheduler][${cronName}] Manual trigger error: ${err instanceof Error ? err.message : String(err)}`);
      });

      jsonResponse(res, 202, { message: `Cron ${cronName} triggered`, startedAt: new Date().toISOString() });
      return;
    }

    // GET /crons/:name/history
    const historyMatch = pathname.match(/^\/crons\/([a-z0-9-]+)\/history$/);
    if (historyMatch && method === 'GET') {
      const cronName = historyMatch[1];
      const reg = registeredCrons.get(cronName);

      if (!reg) {
        jsonResponse(res, 404, { error: `Unknown cron: ${cronName}` });
        return;
      }

      jsonResponse(res, 200, {
        name: cronName,
        schedule: reg.schedule,
        isRunning: reg.isRunning,
        lastRunAt: reg.lastRunAt,
        history: reg.runHistory,
      });
      return;
    }

    // 404 for everything else
    jsonResponse(res, 404, {
      error: 'Not found',
      routes: [
        'GET /health',
        'GET /crons',
        'POST /crons/:name/run',
        'GET /crons/:name/history',
      ],
    });
  } catch (err) {
    console.error(`[scheduler] Request error: ${err instanceof Error ? err.message : String(err)}`);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

loadRegistry();

// Tick every 60 seconds to check schedules
const tickInterval = setInterval(tick, 60_000);

server.listen(PORT, () => {
  const loadedCount = Array.from(registeredCrons.values()).filter((r) => r.loaded).length;
  const totalCount = registeredCrons.size;

  console.log(`[scheduler] Listening on port ${PORT}`);
  console.log(`[scheduler] ${loadedCount}/${totalCount} crons loaded and scheduled`);
  console.log(`[scheduler] Root: ${ROOT}`);

  if (SCAN_SCHEDULE_OVERRIDE) {
    console.log(`[scheduler] Schedule override active: ${SCAN_SCHEDULE_OVERRIDE}`);
  }
});

// Graceful shutdown
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`[scheduler] Received ${signal}, shutting down...`);
    clearInterval(tickInterval);
    server.close(() => {
      console.log('[scheduler] Server closed');
      process.exit(0);
    });

    // Force exit after 10 seconds if graceful shutdown hangs
    setTimeout(() => {
      console.error('[scheduler] Forced exit after timeout');
      process.exit(1);
    }, 10_000).unref();
  });
}
