/**
 * @module visual-regression
 * @description Screenshot comparison for visual regression detection.
 * Takes screenshots of ecosystem service URLs via the devtools-manager bridge,
 * compares them against baselines using file-size heuristics and optional
 * pixel-level diffing (when pixelmatch is available).
 *
 * Tier: browser (requires devtools-manager Chrome pool)
 *
 * Baselines: audit/reports/visual-regression/baselines/{service-name}.png
 * Current:   audit/reports/visual-regression/current/{service-name}.png
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const DIFF_THRESHOLD_PERCENT = 0.5;
const SIZE_DIFF_THRESHOLD_PERCENT = 20;
const DEVTOOLS_TIMEOUT_MS = 30_000;

/**
 * Attempt to load pixelmatch for pixel-level comparison.
 * Returns null if the package is not installed.
 *
 * @returns {Promise<Function|null>}
 */
async function tryLoadPixelmatch() {
  try {
    const mod = await import('pixelmatch');
    return mod.default || mod;
  } catch {
    return null;
  }
}

/**
 * Attempt to load pngjs for decoding PNG buffers.
 * Required alongside pixelmatch for pixel comparison.
 *
 * @returns {Promise<Object|null>}
 */
async function tryLoadPngjs() {
  try {
    const mod = await import('pngjs');
    return mod.PNG || mod.default?.PNG || null;
  } catch {
    return null;
  }
}

/**
 * Compute a SHA-256 hash of a buffer for quick comparison.
 *
 * @param {Buffer} buf
 * @returns {string}
 */
function hashBuffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

/**
 * Extract services with URLs from ecosystem repos that have infrastructure metadata.
 *
 * @param {import('../shared/ecosystem-iterator.js').RepoInfo[]} repos
 * @returns {Array<{name: string, url: string, repo: string}>}
 */
function extractServiceUrls(repos) {
  /** @type {Array<{name: string, url: string, repo: string}>} */
  const services = [];

  for (const repo of repos) {
    const infra = repo.infrastructure;
    if (!infra) continue;

    if (Array.isArray(infra.services)) {
      for (const svc of infra.services) {
        if (typeof svc === 'object' && svc.port) {
          const serviceName = `${repo.name}--${svc.name || 'app'}`;
          services.push({
            name: serviceName,
            url: `http://localhost:${svc.port}`,
            repo: repo.name,
          });
        }
      }
    } else if (infra.deployment?.port) {
      services.push({
        name: `${repo.name}--app`,
        url: `http://localhost:${infra.deployment.port}`,
        repo: repo.name,
      });
    }
  }

  return services;
}

/**
 * Take a screenshot via the devtools-manager control plane.
 *
 * @param {string} devtoolsUrl - Base URL of the devtools-manager
 * @param {string} targetUrl   - Page URL to screenshot
 * @returns {Promise<Buffer|null>} PNG buffer or null on failure
 */
async function takeScreenshot(devtoolsUrl, targetUrl) {
  try {
    const response = await fetch(`${devtoolsUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: [
          { action: 'navigate', url: targetUrl },
          { action: 'wait', duration: 2000 },
          { action: 'screenshot', fullPage: true },
        ],
      }),
      signal: AbortSignal.timeout(DEVTOOLS_TIMEOUT_MS),
    });

    if (!response.ok) return null;

    const result = await response.json();

    // Extract screenshot data from task result
    const screenshotStep = (result.results || []).find(
      /** @param {Object} r */ (r) => r.action === 'screenshot'
    );

    if (screenshotStep?.data) {
      return Buffer.from(screenshotStep.data, 'base64');
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Compare two PNG buffers using heuristics and optional pixel diffing.
 *
 * @param {Buffer} baseline   - Baseline PNG buffer
 * @param {Buffer} current    - Current PNG buffer
 * @param {Function|null} pixelmatch - pixelmatch function or null
 * @param {Object|null} PNG   - pngjs PNG class or null
 * @returns {{changed: boolean, reason: string, diffPercent: number|null}}
 */
function compareScreenshots(baseline, current, pixelmatch, PNG) {
  // 1. Identical bytes (hash check)
  if (hashBuffer(baseline) === hashBuffer(current)) {
    return { changed: false, reason: 'identical', diffPercent: 0 };
  }

  // 2. File size comparison
  const sizeDiffPercent = Math.abs(baseline.length - current.length) / baseline.length * 100;
  if (sizeDiffPercent > SIZE_DIFF_THRESHOLD_PERCENT) {
    return {
      changed: true,
      reason: `file size differs by ${sizeDiffPercent.toFixed(1)}% (baseline: ${baseline.length}B, current: ${current.length}B)`,
      diffPercent: sizeDiffPercent,
    };
  }

  // 3. Pixel-level comparison if pixelmatch + pngjs are available
  if (pixelmatch && PNG) {
    try {
      const baseImg = PNG.sync.read(baseline);
      const currImg = PNG.sync.read(current);

      // Dimension mismatch is a definite regression
      if (baseImg.width !== currImg.width || baseImg.height !== currImg.height) {
        return {
          changed: true,
          reason: `dimensions differ (baseline: ${baseImg.width}x${baseImg.height}, current: ${currImg.width}x${currImg.height})`,
          diffPercent: null,
        };
      }

      const totalPixels = baseImg.width * baseImg.height;
      const diffPixels = pixelmatch(
        baseImg.data,
        currImg.data,
        null,
        baseImg.width,
        baseImg.height,
        { threshold: 0.1 }
      );

      const diffPercent = (diffPixels / totalPixels) * 100;

      if (diffPercent > DIFF_THRESHOLD_PERCENT) {
        return {
          changed: true,
          reason: `${diffPercent.toFixed(2)}% pixel diff (${diffPixels}/${totalPixels} pixels)`,
          diffPercent,
        };
      }

      return { changed: false, reason: `within threshold (${diffPercent.toFixed(2)}%)`, diffPercent };
    } catch {
      // PNG decode failed, fall through to hash-only comparison
    }
  }

  // 4. Fallback: hashes differ but size is similar -- flag as potential change
  return {
    changed: true,
    reason: `content hash differs (size delta: ${sizeDiffPercent.toFixed(1)}%)`,
    diffPercent: sizeDiffPercent,
  };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'visual-regression',
  schedule: '0 4 * * 1',
  tier: 'browser',
  requires: ['devtools-manager'],

  async run(ctx) {
    const { repos, state, log, root } = ctx;

    const devtoolsUrl = process.env.DEVTOOLS_URL || ctx.devtools?.controlPlane || 'http://localhost:3050';

    // Verify devtools-manager is reachable
    let devtoolsAvailable = false;
    try {
      const healthRes = await fetch(`${devtoolsUrl}/health`, {
        signal: AbortSignal.timeout(5000),
      });
      devtoolsAvailable = healthRes.ok;
    } catch {
      // not reachable
    }

    if (!devtoolsAvailable) {
      log('devtools-manager is not reachable, skipping visual regression scan');
      return {
        success: true,
        summary: 'Skipped: devtools-manager not available',
        severity: 'ok',
        data: { skipped: true, reason: 'devtools-manager unreachable' },
      };
    }

    // Load optional pixel comparison libraries
    const pixelmatch = await tryLoadPixelmatch();
    const PNG = await tryLoadPngjs();

    if (pixelmatch && PNG) {
      log('pixelmatch + pngjs available, using pixel-level comparison');
    } else {
      log('pixelmatch/pngjs not available, using file-size + hash heuristics');
    }

    // Prepare directories
    const baselineDir = join(root, 'audit', 'reports', 'visual-regression', 'baselines');
    const currentDir = join(root, 'audit', 'reports', 'visual-regression', 'current');
    mkdirSync(baselineDir, { recursive: true });
    mkdirSync(currentDir, { recursive: true });

    // Extract all service URLs
    const services = extractServiceUrls(repos);

    if (services.length === 0) {
      log('No services with ports found in ecosystem');
      return {
        success: true,
        summary: 'No services to screenshot',
        severity: 'ok',
        data: { services: 0 },
      };
    }

    log(`Found ${services.length} services to screenshot`);

    // Load previous state for tracking
    const existing = state.load();
    /** @type {Record<string, string>} */
    const hashes = existing.hashes || {};

    /** @type {Array<Object>} */
    const results = [];
    /** @type {Array<Object>} */
    const findings = [];
    let regressions = 0;
    let newBaselines = 0;
    let unchanged = 0;
    let screenshotFailures = 0;

    for (const svc of services) {
      log(`Screenshotting ${svc.name} (${svc.url})...`);

      const screenshot = await takeScreenshot(devtoolsUrl, svc.url);

      if (!screenshot) {
        log(`  Failed to capture screenshot for ${svc.name}`);
        screenshotFailures++;
        results.push({
          service: svc.name,
          repo: svc.repo,
          status: 'screenshot-failed',
        });
        continue;
      }

      // Save current screenshot
      const currentPath = join(currentDir, `${svc.name}.png`);
      writeFileSync(currentPath, screenshot);

      const currentHash = hashBuffer(screenshot);
      const baselinePath = join(baselineDir, `${svc.name}.png`);

      if (!existsSync(baselinePath)) {
        // No baseline exists -- save current as baseline
        log(`  No baseline found, saving current as baseline`);
        writeFileSync(baselinePath, screenshot);
        hashes[svc.name] = currentHash;
        newBaselines++;
        results.push({
          service: svc.name,
          repo: svc.repo,
          status: 'new-baseline',
          hash: currentHash,
        });
        continue;
      }

      // Compare against baseline
      const baselineBuffer = readFileSync(baselinePath);
      const comparison = compareScreenshots(baselineBuffer, screenshot, pixelmatch, PNG);

      if (comparison.changed) {
        log(`  REGRESSION: ${comparison.reason}`);
        regressions++;
        findings.push({
          severity: 'warning',
          message: `[${svc.repo}] ${svc.name}: visual regression detected -- ${comparison.reason}`,
        });
        results.push({
          service: svc.name,
          repo: svc.repo,
          status: 'regression',
          reason: comparison.reason,
          diffPercent: comparison.diffPercent,
          hash: currentHash,
          previousHash: hashes[svc.name] || null,
        });
      } else {
        log(`  OK: ${comparison.reason}`);
        unchanged++;
        results.push({
          service: svc.name,
          repo: svc.repo,
          status: 'unchanged',
          reason: comparison.reason,
          diffPercent: comparison.diffPercent,
          hash: currentHash,
        });
      }

      hashes[svc.name] = currentHash;
    }

    // Persist hashes
    const updated = state.load();
    updated.hashes = hashes;
    state.save(updated);

    const severity = regressions > 3 ? 'critical' : regressions > 0 ? 'warning' : 'ok';
    const summary = `${services.length} services: ${unchanged} unchanged, ${regressions} regressions, ${newBaselines} new baselines, ${screenshotFailures} failures`;

    return {
      success: regressions === 0,
      summary,
      severity,
      data: {
        totalServices: services.length,
        unchanged,
        regressions,
        newBaselines,
        screenshotFailures,
        comparisonMode: pixelmatch ? 'pixel-diff' : 'heuristic',
        services: results,
      },
      findings,
    };
  },
};
