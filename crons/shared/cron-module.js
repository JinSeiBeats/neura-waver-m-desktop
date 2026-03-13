/**
 * @module cron-module
 * @description Base interface, module loader, and runner lifecycle for cron modules.
 * Provides the full lifecycle: load -> context -> run -> hooks -> report.
 */

import { join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { createStateStore } from './state-store.js';
import { createReportWriter } from './report-writer.js';
import { loadEcosystemRepos } from './ecosystem-iterator.js';
import { summarizeCronResult, formatDuration } from './summarizer.js';

/**
 * @typedef {'shell'|'heuristic'|'browser'|'ai-assisted'} CronTier
 *
 * @typedef {Object} CronModule
 * @property {string} name
 * @property {string} schedule
 * @property {CronTier} tier
 * @property {string[]} [requires]
 * @property {(ctx: CronContext) => Promise<CronResult>} run
 *
 * @typedef {Object} CronContext
 * @property {string} root
 * @property {Object[]} repos
 * @property {import('./state-store.js').StateStore} state
 * @property {import('./report-writer.js').ReportWriter} report
 * @property {object|null} devtools
 * @property {Object} flags
 * @property {Function} log
 *
 * @typedef {Object} CronResult
 * @property {boolean} success
 * @property {string} summary
 * @property {Object} data
 * @property {'ok'|'warning'|'critical'} [severity]
 * @property {Object[]} [findings]
 */

/**
 * Dynamically import a cron module from `crons/{cronName}/index.js`.
 *
 * @param {string} root     - Absolute path to master-weaver-master repo root
 * @param {string} cronName - Cron identifier (directory name under crons/)
 * @returns {Promise<CronModule>}
 */
export async function loadCronModule(root, cronName) {
  const modulePath = join(root, 'crons', cronName, 'index.js');

  if (!existsSync(modulePath)) {
    throw new Error(`Cron module not found: ${modulePath}`);
  }

  // Convert to file:// URL for dynamic import on Windows
  const moduleUrl = new URL(`file:///${modulePath.replace(/\\/g, '/')}`).href;
  const mod = await import(moduleUrl);

  const cronModule = mod.default || mod;

  if (typeof cronModule.run !== 'function') {
    throw new Error(`Cron module "${cronName}" does not export a run() function`);
  }

  return cronModule;
}

/**
 * Build a CronContext for a specific cron run.
 *
 * @param {string} root     - Absolute path to master-weaver-master repo root
 * @param {string} cronName - Cron identifier
 * @param {Object} flags    - CLI flags (--save, --dry-run, etc.)
 * @returns {CronContext}
 */
export async function createCronContext(root, cronName, flags) {
  const state = createStateStore(root, cronName);
  const report = createReportWriter(root, cronName);
  const repos = loadEcosystemRepos(root);

  // Create devtools bridge for browser-tier crons
  let devtools = null;
  try {
    const bridgePath = join(root, 'crons', 'shared', 'devtools-bridge.js');
    if (existsSync(bridgePath)) {
      const bridgeUrl = new URL(`file:///${bridgePath.replace(/\\/g, '/')}`).href;
      const { createDevToolsBridge } = await import(bridgeUrl);
      devtools = await createDevToolsBridge();
    }
  } catch {
    // devtools-bridge not available or devtools-manager unreachable
  }

  /** @param {...any} args */
  function log(...args) {
    const timestamp = new Date().toISOString().slice(11, 19);
    console.log(`[${timestamp}][${cronName}]`, ...args);
  }

  return { root, repos, state, report, devtools, flags, log };
}

/**
 * Run a single cron module through its full lifecycle.
 *
 * Lifecycle: load module -> create context -> run -> record history -> write report (if --save)
 *
 * @param {string} root     - Absolute path to master-weaver-master repo root
 * @param {string} cronName - Cron identifier
 * @param {Object} flags    - CLI flags
 * @returns {Promise<CronResult>}
 */
export async function runCron(root, cronName, flags) {
  const startTime = Date.now();

  const cronModule = await loadCronModule(root, cronName);
  const ctx = await createCronContext(root, cronName, flags);

  ctx.log(`Starting (tier: ${cronModule.tier || 'unknown'})`);

  /** @type {CronResult} */
  let result;

  try {
    result = await cronModule.run(ctx);
  } catch (err) {
    result = {
      success: false,
      summary: `Cron failed: ${err instanceof Error ? err.message : String(err)}`,
      data: { error: err instanceof Error ? err.stack : String(err) },
      severity: 'critical',
    };
  }

  const elapsed = Date.now() - startTime;

  // Record in history
  try {
    ctx.state.pushHistory({
      success: result.success,
      severity: result.severity || 'ok',
      summary: result.summary,
      duration: elapsed,
    });
  } catch (err) {
    ctx.log(`Warning: failed to save history: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Write report if --save flag is set
  if (flags.save) {
    try {
      const reportPath = ctx.report.writeYaml({
        success: result.success,
        severity: result.severity || 'ok',
        summary: result.summary,
        duration: formatDuration(elapsed),
        data: result.data,
        findings: result.findings || [],
      });
      ctx.log(`Report saved: ${reportPath}`);
    } catch (err) {
      ctx.log(`Warning: failed to write report: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  ctx.log(`${summarizeCronResult(result)} (${formatDuration(elapsed)})`);

  return result;
}

/**
 * Run all crons matching the given filter options.
 *
 * Reads crons/registry.yaml to discover available crons, filters by tier
 * and name, then runs each sequentially.
 *
 * @param {string} root    - Absolute path to master-weaver-master repo root
 * @param {Object} options - Filter options
 * @param {CronTier} [options.tier]   - Only run crons of this tier
 * @param {string}   [options.filter] - Only run crons whose name includes this substring
 * @param {Object} flags   - CLI flags passed to each cron
 * @returns {Promise<Map<string, CronResult>>}
 */
export async function runAllCrons(root, options, flags) {
  const registryPath = join(root, 'crons', 'registry.yaml');

  if (!existsSync(registryPath)) {
    throw new Error(`Cron registry not found: ${registryPath}`);
  }

  const registry = yaml.load(readFileSync(registryPath, 'utf-8'));

  // Collect all cron names from universal + ecosystem entries
  /** @type {string[]} */
  const cronNames = [];

  for (const entry of registry.universal || []) {
    if (entry.status === 'active') {
      cronNames.push(entry.name);
    }
  }

  for (const [, ecoCrons] of Object.entries(registry.ecosystems || {})) {
    if (!Array.isArray(ecoCrons)) continue;
    for (const entry of ecoCrons) {
      if (entry.status === 'active' && !cronNames.includes(entry.name)) {
        cronNames.push(entry.name);
      }
    }
  }

  // Apply name filter
  let filtered = cronNames;

  if (options.filter) {
    const pattern = options.filter.toLowerCase();
    filtered = filtered.filter((name) => name.toLowerCase().includes(pattern));
  }

  // Only keep crons that have an actual module on disk
  filtered = filtered.filter((name) => {
    const modulePath = join(root, 'crons', name, 'index.js');
    return existsSync(modulePath);
  });

  // Run sequentially, filtering by tier if requested
  /** @type {Map<string, CronResult>} */
  const results = new Map();

  for (const cronName of filtered) {
    try {
      const cronModule = await loadCronModule(root, cronName);

      if (options.tier && cronModule.tier !== options.tier) {
        continue;
      }

      const result = await runCron(root, cronName, flags);
      results.set(cronName, result);
    } catch (err) {
      results.set(cronName, {
        success: false,
        summary: `Failed to load: ${err instanceof Error ? err.message : String(err)}`,
        data: {},
        severity: 'critical',
      });
    }
  }

  return results;
}
