/**
 * @module smoke-test
 * @description E2E smoke tests on deployed ecosystem services.
 * Uses DevTools Manager DIRECT task DSL (no AI agent, pure deterministic steps).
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

/** @param {string} url @returns {Object[]} */
function buildSmokeSteps(url) {
  return [
    { action: 'navigate', url, waitFor: 'load' },
    { action: 'console-collect' },
    { action: 'network-collect' },
    { action: 'screenshot', outputKey: 'loaded', fullPage: false },
    { action: 'evaluate', script: 'document.title', returnAs: 'title' },
    { action: 'evaluate', script: "document.querySelectorAll('[data-testid]').length", returnAs: 'testIdCount' },
  ];
}

/** @param {Object} result @param {string} service @returns {{ passed: boolean, checks: Object[], errors: string[] }} */
function analyzeResult(result, service) {
  /** @type {string[]} */
  const errors = [];
  /** @type {Object[]} */
  const checks = [];

  // Check task-level errors
  if (result.status === 'failed' || result.error) {
    errors.push(result.error?.message || 'Task failed');
  }

  const data = result.result || {};

  // Console errors
  const consoleMessages = data.consoleMessages || [];
  const consoleErrors = consoleMessages.filter(
    (/** @type {{ type: string }} */ m) => m.type === 'error'
  );
  checks.push({ name: 'no-console-errors', passed: consoleErrors.length === 0, value: consoleErrors.length });
  if (consoleErrors.length > 0) {
    errors.push(`${consoleErrors.length} console error(s) on ${service}`);
  }

  // Network errors (4xx/5xx)
  const networkRequests = data.networkRequests || [];
  const failedRequests = networkRequests.filter(
    (/** @type {{ status: number }} */ r) => r.status >= 400
  );
  checks.push({ name: 'no-network-errors', passed: failedRequests.length === 0, value: failedRequests.length });
  if (failedRequests.length > 0) {
    errors.push(`${failedRequests.length} failed network request(s)`);
  }

  // Title check
  const title = data.title || '';
  checks.push({ name: 'has-title', passed: title.length > 0, value: title });
  if (!title) {
    errors.push('Page title is empty');
  }

  // Test ID coverage (informational, not a failure)
  const testIdCount = data.testIdCount || 0;
  checks.push({ name: 'testid-coverage', passed: true, value: testIdCount });

  const passed = errors.length === 0;
  return { passed, checks, errors };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'smoke-test',
  schedule: '0 */4 * * *',
  tier: 'browser',
  requires: ['devtools-manager'],

  async run(ctx) {
    const { root, state, log, devtools } = ctx;

    if (!devtools || !(await devtools.isAvailable())) {
      return { success: false, summary: 'DevTools Manager unavailable', data: {}, severity: 'warning' };
    }

    const services = discoverServiceUrls(root);
    /** @type {Array<Object>} */
    const results = [];
    let passed = 0;
    let failed = 0;
    let skipped = 0;

    for (const svc of services) {
      log(`Smoke-testing ${svc.service} at ${svc.url}...`);

      // Quick reachability check before submitting browser task
      let reachable = false;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5_000);
        const res = await fetch(svc.url, { signal: controller.signal });
        clearTimeout(timer);
        reachable = res.ok || res.status === 304;
      } catch { /* unreachable */ }

      if (!reachable) {
        skipped++;
        results.push({ service: svc.service, ecosystem: svc.ecosystem, status: 'offline' });
        continue;
      }

      try {
        const steps = buildSmokeSteps(svc.url);
        const taskResult = await devtools.submitTask(steps, { timeout: 30_000 });
        const analysis = analyzeResult(taskResult, svc.service);

        if (analysis.passed) {
          passed++;
        } else {
          failed++;
        }

        results.push({
          service: svc.service,
          ecosystem: svc.ecosystem,
          status: analysis.passed ? 'passed' : 'failed',
          checks: analysis.checks,
          errors: analysis.errors,
        });
      } catch (err) {
        failed++;
        results.push({
          service: svc.service,
          ecosystem: svc.ecosystem,
          status: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // Save results snapshot for trend tracking
    const updated = state.load();
    updated.lastResults = { passed, failed, skipped, timestamp: new Date().toISOString() };
    state.save(updated);

    const severity = failed > 2 ? 'critical' : failed > 0 ? 'warning' : 'ok';
    const summary = `${passed} passed, ${failed} failed, ${skipped} offline (${services.length} total)`;

    return {
      success: failed === 0,
      summary,
      severity,
      data: { passed, failed, skipped, totalServices: services.length, services: results },
    };
  },
};
