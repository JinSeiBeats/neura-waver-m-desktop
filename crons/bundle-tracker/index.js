/**
 * @module bundle-tracker
 * @description Tracks Next.js bundle sizes across ecosystem repos.
 * Reads .next/build-manifest.json artifacts and detects size regressions.
 * Tier: heuristic (no browser needed, reads build artifacts from disk)
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

/**
 * Discover Next.js app directories inside a repo.
 * Looks for next.config.* files in apps/* subdirectories and the root.
 *
 * @param {string} repoPath
 * @returns {Array<{ name: string, dir: string }>}
 */
function findNextApps(repoPath) {
  /** @type {Array<{ name: string, dir: string }>} */
  const apps = [];
  const nextConfigPatterns = ['next.config.js', 'next.config.mjs', 'next.config.ts'];

  // Check root
  if (nextConfigPatterns.some((f) => existsSync(join(repoPath, f)))) {
    apps.push({ name: basename(repoPath), dir: repoPath });
  }

  // Check apps/*/
  const appsDir = join(repoPath, 'apps');
  if (existsSync(appsDir)) {
    try {
      for (const entry of readdirSync(appsDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const appDir = join(appsDir, entry.name);
        if (nextConfigPatterns.some((f) => existsSync(join(appDir, f)))) {
          apps.push({ name: entry.name, dir: appDir });
        }
      }
    } catch { /* skip unreadable */ }
  }

  return apps;
}

/**
 * Read build-manifest.json and compute per-page chunk sizes.
 *
 * @param {string} appDir
 * @returns {{ pages: Record<string, number>, totalSize: number } | null}
 */
function readBuildManifest(appDir) {
  const manifestPath = join(appDir, '.next', 'build-manifest.json');
  if (!existsSync(manifestPath)) return null;

  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    const chunksDir = join(appDir, '.next', 'static', 'chunks');
    /** @type {Map<string, number>} */
    const chunkSizeCache = new Map();

    /**
     * @param {string} chunkFile
     * @returns {number}
     */
    function getChunkSize(chunkFile) {
      if (chunkSizeCache.has(chunkFile)) return /** @type {number} */ (chunkSizeCache.get(chunkFile));
      const filePath = join(appDir, '.next', chunkFile);
      let size = 0;
      try { size = statSync(filePath).size; } catch { /* chunk may be missing */ }
      chunkSizeCache.set(chunkFile, size);
      return size;
    }

    /** @type {Record<string, number>} */
    const pages = {};
    let totalSize = 0;

    for (const [pageName, chunks] of Object.entries(manifest.pages || {})) {
      if (!Array.isArray(chunks)) continue;
      let pageSize = 0;
      for (const chunk of chunks) {
        pageSize += getChunkSize(chunk);
      }
      pages[pageName] = pageSize;
      totalSize += pageSize;
    }

    return { pages, totalSize };
  } catch {
    return null;
  }
}

/**
 * Compare current sizes to baselines and detect regressions.
 *
 * @param {Record<string, number>} current
 * @param {Record<string, number>} baseline
 * @returns {Array<{ page: string, baseline: number, current: number, pctChange: number, severity: string }>}
 */
function detectRegressions(current, baseline) {
  /** @type {Array<{ page: string, baseline: number, current: number, pctChange: number, severity: string }>} */
  const regressions = [];

  for (const [page, size] of Object.entries(current)) {
    const base = baseline[page];
    if (!base || base === 0) continue;

    const pctChange = ((size - base) / base) * 100;
    if (pctChange <= 10) continue;

    regressions.push({
      page,
      baseline: base,
      current: size,
      pctChange: Math.round(pctChange * 10) / 10,
      severity: pctChange > 50 ? 'critical' : pctChange > 25 ? 'warning' : 'info',
    });
  }

  return regressions;
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'bundle-tracker',
  schedule: '0 5 * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, state, log } = ctx;
    const existing = state.load();
    const baselines = existing.baselines || {};

    /** @type {Array<Object>} */
    const appResults = [];
    /** @type {Array<Object>} */
    const allRegressions = [];
    let appsScanned = 0;
    let appsMissing = 0;

    for (const repo of repos) {
      const nextApps = findNextApps(repo.diskPath);
      if (nextApps.length === 0) continue;

      for (const app of nextApps) {
        const appKey = `${repo.name}/${app.name}`;
        log(`Checking ${appKey}...`);

        const manifest = readBuildManifest(app.dir);
        if (!manifest) {
          appsMissing++;
          appResults.push({ app: appKey, status: 'no-build', pages: null });
          continue;
        }

        appsScanned++;

        // Set baseline on first run
        if (!baselines[appKey]) {
          baselines[appKey] = { pages: manifest.pages, totalSize: manifest.totalSize, setAt: new Date().toISOString() };
        }

        const baselinePages = baselines[appKey]?.pages || {};
        const regressions = detectRegressions(manifest.pages, baselinePages);

        if (regressions.length > 0) {
          allRegressions.push(...regressions.map((r) => ({ ...r, app: appKey })));
        }

        appResults.push({
          app: appKey,
          status: 'scanned',
          totalSize: manifest.totalSize,
          pageCount: Object.keys(manifest.pages).length,
          regressions: regressions.length,
        });
      }
    }

    // Persist baselines
    const updated = state.load();
    updated.baselines = baselines;
    state.save(updated);

    const hasCritical = allRegressions.some((r) => r.severity === 'critical');
    const hasWarning = allRegressions.some((r) => r.severity === 'warning');
    const severity = hasCritical ? 'critical' : hasWarning ? 'warning' : 'ok';
    const summary = `${appsScanned} apps scanned, ${appsMissing} missing builds, ${allRegressions.length} regressions`;

    return {
      success: !hasCritical,
      summary,
      severity,
      data: { appsScanned, appsMissing, apps: appResults },
      findings: allRegressions,
    };
  },
};
