/**
 * @module dep-freshness
 * @description Checks dependency freshness across ecosystem repos.
 * Runs pnpm/npm outdated and audit to flag outdated and vulnerable packages.
 * Tracks new-outdated-since-last-run for trend analysis.
 * Tier: heuristic (CLI tooling, no external services)
 */

import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const TIMEOUT_MS = 120_000;

/**
 * Detect package manager for a repo.
 *
 * @param {string} repoPath
 * @returns {'pnpm'|'npm'}
 */
function detectPM(repoPath) {
  if (existsSync(join(repoPath, 'pnpm-lock.yaml'))) return 'pnpm';
  return 'npm';
}

/**
 * Run `<pm> outdated --json` and parse the output.
 *
 * @param {string} repoPath
 * @param {'pnpm'|'npm'} pm
 * @returns {{ packages: Array<{name: string, current: string, wanted: string, latest: string, type: string}>, error: string|null }}
 */
function getOutdated(repoPath, pm) {
  const cmd = `${pm} outdated --json 2>/dev/null`;

  try {
    const output = execSync(cmd, {
      cwd: repoPath,
      timeout: TIMEOUT_MS,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return parseOutdated(output, pm);
  } catch (err) {
    // npm/pnpm outdated exits 1 when there ARE outdated packages (stdout has data)
    const stdout = err.stdout || '';
    if (stdout.trim().startsWith('{') || stdout.trim().startsWith('[')) {
      return parseOutdated(stdout, pm);
    }
    return { packages: [], error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Parse outdated JSON output (format differs between npm and pnpm).
 *
 * @param {string} raw
 * @param {'pnpm'|'npm'} pm
 * @returns {{ packages: Array<{name: string, current: string, wanted: string, latest: string, type: string}>, error: string|null }}
 */
function parseOutdated(raw, pm) {
  try {
    const data = JSON.parse(raw.trim());

    /** @type {Array<{name: string, current: string, wanted: string, latest: string, type: string}>} */
    const packages = [];

    if (pm === 'pnpm' && Array.isArray(data)) {
      // pnpm returns array of objects
      for (const pkg of data) {
        packages.push({
          name: pkg.packageName || pkg.name || 'unknown',
          current: pkg.current || '',
          wanted: pkg.wanted || '',
          latest: pkg.latest || '',
          type: classifyDelta(pkg.current, pkg.latest),
        });
      }
    } else if (typeof data === 'object' && !Array.isArray(data)) {
      // npm returns { "pkgName": { current, wanted, latest } }
      for (const [name, info] of Object.entries(data)) {
        const pkg = /** @type {{ current?: string, wanted?: string, latest?: string }} */ (info);
        packages.push({
          name,
          current: pkg.current || '',
          wanted: pkg.wanted || '',
          latest: pkg.latest || '',
          type: classifyDelta(pkg.current || '', pkg.latest || ''),
        });
      }
    }

    return { packages, error: null };
  } catch {
    return { packages: [], error: 'Failed to parse outdated output' };
  }
}

/**
 * Classify the delta between current and latest as major/minor/patch.
 *
 * @param {string} current
 * @param {string} latest
 * @returns {'major'|'minor'|'patch'|'unknown'}
 */
function classifyDelta(current, latest) {
  const cParts = (current || '').replace(/^[^0-9]*/, '').split('.');
  const lParts = (latest || '').replace(/^[^0-9]*/, '').split('.');

  if (cParts.length < 3 || lParts.length < 3) return 'unknown';
  if (cParts[0] !== lParts[0]) return 'major';
  if (cParts[1] !== lParts[1]) return 'minor';
  return 'patch';
}

/**
 * Run `<pm> audit --json` and count vulnerabilities.
 *
 * @param {string} repoPath
 * @param {'pnpm'|'npm'} pm
 * @returns {{ critical: number, high: number, moderate: number, low: number, total: number }}
 */
function getAudit(repoPath, pm) {
  const defaults = { critical: 0, high: 0, moderate: 0, low: 0, total: 0 };
  const cmd = `${pm} audit --json 2>/dev/null`;

  try {
    const output = execSync(cmd, {
      cwd: repoPath,
      timeout: TIMEOUT_MS,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return parseAudit(output);
  } catch (err) {
    const stdout = err.stdout || '';
    if (stdout.trim().startsWith('{')) {
      try { return parseAudit(stdout); } catch { /* fall through */ }
    }
    return defaults;
  }
}

/**
 * Parse audit JSON output.
 *
 * @param {string} raw
 * @returns {{ critical: number, high: number, moderate: number, low: number, total: number }}
 */
function parseAudit(raw) {
  const data = JSON.parse(raw.trim());

  // npm format: { metadata: { vulnerabilities: { critical, high, moderate, low, total } } }
  if (data.metadata?.vulnerabilities) {
    const v = data.metadata.vulnerabilities;
    return { critical: v.critical || 0, high: v.high || 0, moderate: v.moderate || 0, low: v.low || 0, total: v.total || 0 };
  }

  // pnpm format: { advisories: { ... } } or similar
  if (data.advisories) {
    let critical = 0, high = 0, moderate = 0, low = 0;
    for (const adv of Object.values(data.advisories)) {
      const a = /** @type {{ severity?: string }} */ (adv);
      if (a.severity === 'critical') critical++;
      else if (a.severity === 'high') high++;
      else if (a.severity === 'moderate') moderate++;
      else low++;
    }
    return { critical, high, moderate, low, total: critical + high + moderate + low };
  }

  return { critical: 0, high: 0, moderate: 0, low: 0, total: 0 };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'dep-freshness',
  schedule: '0 6 * * 1',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, state, log } = ctx;

    const existing = state.load();
    /** @type {Record<string, string[]>} */
    const previousOutdated = existing.outdatedByRepo || {};

    /** @type {Array<{repo: string, pm: string, outdated: number, major: number, minor: number, patch: number, vulns: object, newSinceLastRun: string[]}>} */
    const repoResults = [];

    let totalOutdated = 0;
    let totalMajor = 0;
    let hasCriticalVulns = false;

    for (const repo of repos) {
      if (!existsSync(join(repo.diskPath, 'package.json'))) continue;

      const pm = detectPM(repo.diskPath);
      log(`Checking ${repo.name} (${pm})...`);

      const { packages } = getOutdated(repo.diskPath, pm);
      const audit = getAudit(repo.diskPath, pm);

      const major = packages.filter(p => p.type === 'major').length;
      const minor = packages.filter(p => p.type === 'minor').length;
      const patch = packages.filter(p => p.type === 'patch').length;

      // Track new outdated since last run
      const prevNames = previousOutdated[repo.name] || [];
      const currentNames = packages.map(p => p.name);
      const newSinceLastRun = currentNames.filter(n => !prevNames.includes(n));

      totalOutdated += packages.length;
      totalMajor += major;
      if (audit.critical > 0) hasCriticalVulns = true;

      repoResults.push({
        repo: repo.name,
        pm,
        outdated: packages.length,
        major,
        minor,
        patch,
        vulns: audit,
        newSinceLastRun,
        _packageNames: currentNames,
      });

      log(`  ${packages.length} outdated (${major} major), ${audit.total} vulnerabilities`);
    }

    // Persist current outdated package names for next run comparison
    const updated = state.load();
    updated.outdatedByRepo = {};
    for (const r of repoResults) {
      updated.outdatedByRepo[r.repo] = r._packageNames;
    }
    state.save(updated);

    const severity = hasCriticalVulns ? 'critical' : totalMajor > 10 ? 'warning' : 'ok';
    const summary = `${totalOutdated} outdated packages across ${repoResults.length} repos (${totalMajor} major)`;

    return {
      success: !hasCriticalVulns,
      summary,
      severity,
      data: {
        totalOutdated,
        totalMajor,
        hasCriticalVulns,
        repos: repoResults,
      },
      findings: repoResults
        .filter(r => r.vulns.critical > 0 || r.major > 5)
        .map(r => ({
          severity: r.vulns.critical > 0 ? 'critical' : 'warning',
          message: `[${r.repo}] ${r.outdated} outdated (${r.major} major), ${r.vulns.critical} critical vulns`,
        })),
    };
  },
};
