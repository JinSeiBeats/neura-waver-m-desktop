/**
 * @module license-compliance
 * @description Scans production dependencies across ecosystem repos for license compliance.
 * Flags copyleft licenses (GPL, AGPL, LGPL), missing licenses, and non-SPDX identifiers.
 * Produces a compliance matrix per repo.
 * Tier: heuristic (file reads only)
 */

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** SPDX-compliant permissive licenses that are safe for production use. */
const ALLOWLIST = new Set([
  'MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause',
  'ISC', '0BSD', 'Unlicense', 'CC0-1.0',
]);

/** Copyleft license prefixes that require flagging. */
const COPYLEFT_PREFIXES = ['GPL', 'AGPL', 'LGPL'];

/**
 * @typedef {Object} LicenseFinding
 * @property {string} package
 * @property {string|null} license
 * @property {'copyleft'|'missing'|'non-spdx'|'ok'} issue
 */

/**
 * Classify a license string.
 *
 * @param {string|null|undefined} license
 * @returns {'copyleft'|'missing'|'non-spdx'|'ok'}
 */
function classifyLicense(license) {
  if (!license || license === 'UNLICENSED') return 'missing';

  // Normalize: handle (MIT OR Apache-2.0) compound expressions
  const parts = license.replace(/[()]/g, '').split(/\s+(?:OR|AND)\s+/i);

  for (const part of parts) {
    const trimmed = part.trim();

    // Check for copyleft
    for (const prefix of COPYLEFT_PREFIXES) {
      if (trimmed.startsWith(prefix)) return 'copyleft';
    }
  }

  // Check if all parts are in the allowlist
  const allAllowed = parts.every(p => ALLOWLIST.has(p.trim()));
  if (allAllowed) return 'ok';

  // Not in allowlist and not copyleft -- non-standard SPDX
  return 'non-spdx';
}

/**
 * Read production dependencies from package.json.
 *
 * @param {string} repoPath
 * @returns {string[]} Dependency names
 */
function getProductionDeps(repoPath) {
  const pkgPath = join(repoPath, 'package.json');
  if (!existsSync(pkgPath)) return [];

  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
    return Object.keys(pkg.dependencies || {});
  } catch {
    return [];
  }
}

/**
 * Try to read a package's license from its installed package.json.
 *
 * @param {string} repoPath
 * @param {string} pkgName
 * @returns {string|null}
 */
function readInstalledLicense(repoPath, pkgName) {
  // Try standard node_modules location
  const paths = [
    join(repoPath, 'node_modules', pkgName, 'package.json'),
    join(repoPath, 'node_modules', '.pnpm', 'node_modules', pkgName, 'package.json'),
  ];

  for (const pkgJsonPath of paths) {
    if (!existsSync(pkgJsonPath)) continue;
    try {
      const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
      return pkg.license || null;
    } catch {
      continue;
    }
  }

  return null;
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'license-compliance',
  schedule: '0 4 * * 1',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, log } = ctx;

    /** @type {Array<{repo: string, ecosystem: string, total: number, ok: number, copyleft: LicenseFinding[], missing: LicenseFinding[], nonSpdx: LicenseFinding[]}>} */
    const repoResults = [];

    let totalCopyleft = 0;
    let totalMissing = 0;
    let totalNonSpdx = 0;

    for (const repo of repos) {
      const deps = getProductionDeps(repo.diskPath);
      if (deps.length === 0) continue;

      log(`Scanning ${repo.name} (${deps.length} production deps)...`);

      /** @type {LicenseFinding[]} */
      const copyleft = [];
      /** @type {LicenseFinding[]} */
      const missing = [];
      /** @type {LicenseFinding[]} */
      const nonSpdx = [];
      let okCount = 0;

      for (const dep of deps) {
        // Skip workspace/file references
        if (dep.startsWith('@mw/') || dep.startsWith('file:')) continue;

        const license = readInstalledLicense(repo.diskPath, dep);
        const classification = classifyLicense(license);

        const finding = { package: dep, license, issue: classification };

        switch (classification) {
          case 'copyleft':
            copyleft.push(finding);
            break;
          case 'missing':
            missing.push(finding);
            break;
          case 'non-spdx':
            nonSpdx.push(finding);
            break;
          default:
            okCount++;
            break;
        }
      }

      totalCopyleft += copyleft.length;
      totalMissing += missing.length;
      totalNonSpdx += nonSpdx.length;

      repoResults.push({
        repo: repo.name,
        ecosystem: repo.ecosystem,
        total: deps.length,
        ok: okCount,
        copyleft,
        missing,
        nonSpdx,
      });

      const issues = copyleft.length + missing.length + nonSpdx.length;
      log(`  ${deps.length} deps: ${okCount} ok, ${copyleft.length} copyleft, ${missing.length} missing, ${nonSpdx.length} non-SPDX`);
    }

    const severity = totalCopyleft > 0 ? 'critical' : (totalMissing > 5 || totalNonSpdx > 5) ? 'warning' : 'ok';
    const summary = `${totalCopyleft} copyleft, ${totalMissing} missing, ${totalNonSpdx} non-SPDX across ${repoResults.length} repos`;

    return {
      success: totalCopyleft === 0,
      summary,
      severity,
      data: {
        totals: { copyleft: totalCopyleft, missing: totalMissing, nonSpdx: totalNonSpdx },
        allowlist: [...ALLOWLIST],
        repos: repoResults,
      },
      findings: [
        ...repoResults.flatMap(r =>
          r.copyleft.map(f => ({
            severity: /** @type {'critical'} */ ('critical'),
            message: `[${r.repo}] COPYLEFT: ${f.package} (${f.license})`,
          }))
        ),
        ...repoResults.flatMap(r =>
          r.missing.map(f => ({
            severity: /** @type {'warning'} */ ('warning'),
            message: `[${r.repo}] MISSING LICENSE: ${f.package}`,
          }))
        ),
      ],
    };
  },
};
