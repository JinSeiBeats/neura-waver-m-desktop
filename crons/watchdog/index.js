/**
 * @module watchdog
 * @description Health check watchdog. For each repo with infrastructure.services,
 * pings /health or /api/health and records up/down status.
 * Detects degradations by comparing to previous run state.
 * Tier: heuristic (HTTP health checks)
 */

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const TIMEOUT_MS = 5000;

/** Default Next.js port when none is specified. */
const DEFAULT_PORT = 3000;

/**
 * Extract port mappings from ecosystem.json infrastructure metadata.
 *
 * @param {import('../shared/ecosystem-iterator.js').RepoInfo} repo
 * @returns {Array<{name: string, port: number}>}
 */
function extractServices(repo) {
  const infra = repo.infrastructure;
  if (!infra) return [];

  /** @type {Array<{name: string, port: number}>} */
  const services = [];

  // infrastructure.services is an array of { name, port } or strings
  if (Array.isArray(infra.services)) {
    for (const svc of infra.services) {
      if (typeof svc === 'object' && svc.port) {
        services.push({ name: svc.name || 'app', port: svc.port });
      } else if (typeof svc === 'string') {
        services.push({ name: svc, port: DEFAULT_PORT });
      }
    }
  }

  // Fallback: check for deployment.port
  if (services.length === 0 && infra.deployment?.port) {
    services.push({ name: 'app', port: infra.deployment.port });
  }

  return services;
}

/**
 * Ping a health endpoint. Tries /health then /api/health.
 *
 * @param {number} port
 * @returns {Promise<{up: boolean, endpoint: string|null, statusCode: number|null, latencyMs: number}>}
 */
async function checkHealth(port) {
  const endpoints = [`http://localhost:${port}/health`, `http://localhost:${port}/api/health`];

  for (const url of endpoints) {
    const start = Date.now();
    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const latencyMs = Date.now() - start;

      if (response.ok) {
        return { up: true, endpoint: url, statusCode: response.status, latencyMs };
      }

      // Non-2xx but reachable
      return { up: false, endpoint: url, statusCode: response.status, latencyMs };
    } catch {
      // Not reachable on this endpoint, try next
    }
  }

  return { up: false, endpoint: null, statusCode: null, latencyMs: 0 };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'watchdog',
  schedule: '*/5 * * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, state, log } = ctx;

    // Load previous run's status map
    const existing = state.load();
    /** @type {Record<string, boolean>} */
    const previousStatus = existing.serviceStatus || {};

    /** @type {Record<string, boolean>} */
    const currentStatus = {};

    /** @type {Array<{repo: string, service: string, port: number, up: boolean, statusCode: number|null, latencyMs: number, degraded: boolean}>} */
    const results = [];

    let totalUp = 0;
    let totalDown = 0;
    let totalDegraded = 0;
    let totalChecked = 0;

    for (const repo of repos) {
      const services = extractServices(repo);
      if (services.length === 0) continue;

      for (const svc of services) {
        totalChecked++;
        const key = `${repo.name}:${svc.name}:${svc.port}`;
        log(`Checking ${key}...`);

        const check = await checkHealth(svc.port);
        currentStatus[key] = check.up;

        // Degradation = was up last run, now down
        const wasUp = previousStatus[key] === true;
        const degraded = wasUp && !check.up;

        if (check.up) totalUp++;
        else totalDown++;
        if (degraded) totalDegraded++;

        results.push({
          repo: repo.name,
          service: svc.name,
          port: svc.port,
          up: check.up,
          statusCode: check.statusCode,
          latencyMs: check.latencyMs,
          degraded,
        });

        const status = check.up ? 'UP' : (degraded ? 'DEGRADED' : 'DOWN');
        log(`  ${key}: ${status} (${check.latencyMs}ms)`);
      }
    }

    // Persist current status for next run comparison
    const updated = state.load();
    updated.serviceStatus = currentStatus;
    state.save(updated);

    const severity = totalDegraded > 0 ? 'critical' : totalDown > 0 ? 'warning' : 'ok';
    const summary = `${totalChecked} services checked: ${totalUp} up, ${totalDown} down, ${totalDegraded} degraded`;

    return {
      success: totalDegraded === 0,
      summary,
      severity,
      data: {
        totalChecked,
        up: totalUp,
        down: totalDown,
        degraded: totalDegraded,
        services: results,
      },
      findings: results
        .filter(r => !r.up)
        .map(r => ({
          severity: r.degraded ? 'critical' : 'warning',
          message: `[${r.repo}] ${r.service}:${r.port} is ${r.degraded ? 'DEGRADED' : 'DOWN'}`,
        })),
    };
  },
};
