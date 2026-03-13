/**
 * @module lighthouse-audit
 * @description Runs Lighthouse-style audits on deployed ecosystem services
 * via DevTools Manager agent tasks. Detects performance regressions.
 * Tier: browser (requires devtools-manager control plane)
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Known port allocations for ecosystem services. */
const SERVICE_PORTS = {
  'finder-finder': 3001, 'filament-finder': 3002, 'machine-finder': 3003,
  'resin-finder': 3004, 'finder-auth': 3005, 'openmailer-api': 3010,
  'odyn-hub': 3011, 'odyn-maker': 3012, 'design-hub': 3006,
  'playground': 3001, 'theme-studio': 3002, 'layout-builder': 3003,
  'ui-generator': 3007, 'feedback-app': 3030, 'analytics': 3040,
  'dashboard-app': 3050,
};

/** @param {string} root @returns {Array<{ ecosystem: string, service: string, url: string }>} */
function discoverServiceUrls(root) {
  const registryPath = join(root, 'ecosystem.json');
  const registry = JSON.parse(readFileSync(registryPath, 'utf-8'));

  /** @type {Array<{ ecosystem: string, service: string, url: string }>} */
  const urls = [];

  for (const [ecoKey, ecosystem] of Object.entries(registry.ecosystems || {})) {
    for (const [, repoMeta] of Object.entries(ecosystem.repos || {})) {
      const services = repoMeta.infrastructure?.services || [];
      for (const svc of services) {
        const port = SERVICE_PORTS[svc];
        if (port) {
          urls.push({ ecosystem: ecoKey, service: svc, url: `http://localhost:${port}` });
        }
      }
    }
  }

  return urls;
}

/** @param {string} url @returns {Promise<boolean>} */
async function isServiceUp(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5_000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok || res.status === 304;
  } catch {
    return false;
  }
}

/** @param {string} url @param {string} serviceName @returns {string} */
function buildAuditPlan(url, serviceName) {
  return [
    `Navigate to ${url}.`,
    `Check that the page loads with HTTP 200 within 5 seconds.`,
    `Check that no JavaScript console errors appear.`,
    `Check the number of network requests made (report total count and total bytes).`,
    `Check the DOM content loaded time.`,
    `Take a screenshot of the full page as 'lighthouse-${serviceName}'.`,
    `Report all findings with report_check.`,
  ].join('\n');
}

/** @param {Object} report @returns {{ loadTime: number, networkCount: number, networkBytes: number, consoleErrors: number, passed: boolean }} */
function parseAgentScores(report) {
  const checks = report.report?.checks || report.checks || [];
  let loadTime = 0, networkCount = 0, networkBytes = 0, consoleErrors = 0, passed = true;

  for (const check of checks) {
    const desc = (check.description || check.name || '').toLowerCase();
    if (desc.includes('load') && desc.includes('time')) loadTime = Number(check.value) || 0;
    if (desc.includes('network') && desc.includes('count')) networkCount = Number(check.value) || 0;
    if (desc.includes('network') && desc.includes('bytes')) networkBytes = Number(check.value) || 0;
    if (desc.includes('console') && desc.includes('error')) consoleErrors = Number(check.value) || 0;
    if (check.status === 'failed' || check.passed === false) passed = false;
  }

  return { loadTime, networkCount, networkBytes, consoleErrors, passed };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'lighthouse-audit',
  schedule: '0 3 * * *',
  tier: 'browser',
  requires: ['devtools-manager'],

  async run(ctx) {
    const { root, state, log, devtools } = ctx;

    if (!devtools || !(await devtools.isAvailable())) {
      return { success: false, summary: 'DevTools Manager unavailable', data: {}, severity: 'warning' };
    }

    const existing = state.load();
    const baselines = existing.baselines || {};
    const services = discoverServiceUrls(root);

    /** @type {Array<Object>} */
    const results = [];
    /** @type {Array<Object>} */
    const regressions = [];
    let audited = 0;
    let skipped = 0;

    for (const svc of services) {
      log(`Probing ${svc.service} at ${svc.url}...`);

      const up = await isServiceUp(svc.url);
      if (!up) {
        skipped++;
        results.push({ service: svc.service, ecosystem: svc.ecosystem, status: 'offline' });
        continue;
      }

      log(`Auditing ${svc.service}...`);
      try {
        const plan = buildAuditPlan(svc.url, svc.service);
        const report = await devtools.submitAgentTask(plan, { timeout: 90_000 });
        const scores = parseAgentScores(report);

        audited++;

        // Set baseline on first run
        if (!baselines[svc.service]) {
          baselines[svc.service] = { ...scores, setAt: new Date().toISOString() };
        }

        // Detect regressions (load time increase >5s or console errors appeared)
        const base = baselines[svc.service];
        if (base.loadTime > 0 && scores.loadTime > 0) {
          const delta = scores.loadTime - base.loadTime;
          if (delta > 5000) {
            regressions.push({
              service: svc.service,
              metric: 'loadTime',
              baseline: base.loadTime,
              current: scores.loadTime,
              delta,
            });
          }
        }

        if (scores.consoleErrors > 0 && (base.consoleErrors || 0) === 0) {
          regressions.push({
            service: svc.service,
            metric: 'consoleErrors',
            baseline: 0,
            current: scores.consoleErrors,
          });
        }

        results.push({
          service: svc.service,
          ecosystem: svc.ecosystem,
          status: report.status === 'failed' ? 'error' : 'audited',
          scores,
        });
      } catch (err) {
        results.push({
          service: svc.service,
          ecosystem: svc.ecosystem,
          status: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // Persist baselines
    const updated = state.load();
    updated.baselines = baselines;
    state.save(updated);

    const severity = regressions.length > 2 ? 'critical' : regressions.length > 0 ? 'warning' : 'ok';
    const summary = `${audited} services audited, ${skipped} offline, ${regressions.length} regressions`;

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: { audited, skipped, totalServices: services.length, services: results },
      findings: regressions,
    };
  },
};
