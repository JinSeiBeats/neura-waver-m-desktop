/**
 * @module code-health
 * @description ESLint scanning and file metrics across all ecosystem repos.
 * Tier: heuristic (no external services, pure static analysis)
 */
import { execSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const SOURCE_EXTS = new Set(['.js', '.ts', '.jsx', '.tsx']);
const TIMEOUT_MS = 60_000;
const DEAD_CODE_RULES = new Set(['no-unused-vars', '@typescript-eslint/no-unused-vars']);

/** Count source files recursively. */
function countSourceFiles(dir, maxDepth = 6) {
  let count = 0;
  let bytes = 0;

  function walk(d, depth) {
    if (depth > maxDepth) return;
    let entries;
    try { entries = readdirSync(d, { withFileTypes: true }); } catch { return; }

    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      const full = join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (SOURCE_EXTS.has(extname(entry.name))) {
        count++;
        try { bytes += statSync(full).size; } catch { /* skip */ }
      }
    }
  }

  walk(dir, 0);
  return { count, bytes };
}

/** Parse ESLint JSON output into counts. */
function parseEslintResults(json) {
  const results = JSON.parse(json);
  let errors = 0, warnings = 0, deadCode = 0;
  for (const file of results) {
    errors += file.errorCount || 0;
    warnings += file.warningCount || 0;
    for (const msg of file.messages || []) {
      if (DEAD_CODE_RULES.has(msg.ruleId)) deadCode++;
    }
  }
  return { errors, warnings, deadCode };
}

/** Run ESLint on a repo and parse JSON output. */
function runEslint(repoPath) {
  const cmd = 'npx eslint src/ --format json --no-error-on-unmatched-pattern 2>/dev/null';
  const opts = { cwd: repoPath, timeout: TIMEOUT_MS, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] };
  try {
    return parseEslintResults(execSync(cmd, opts));
  } catch (err) {
    // ESLint exits 1 when there are lint errors but still has JSON on stdout
    const stdout = err.stdout || '';
    if (stdout.startsWith('[')) {
      try { return parseEslintResults(stdout); } catch { /* fall through */ }
    }
    return { errors: -1, warnings: -1, deadCode: -1 };
  }
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'code-health',
  schedule: '0 */2 * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, state, log } = ctx;
    const existing = state.load();
    const baselines = existing.baselines || {};
    const repoResults = [];

    let totalErrors = 0;
    let totalWarnings = 0;
    let totalDeadCode = 0;

    for (const repo of repos) {
      log(`Scanning ${repo.name}...`);
      const lint = runEslint(repo.diskPath);
      const files = countSourceFiles(repo.diskPath);

      // Track baseline (first run sets it)
      if (!baselines[repo.name] && lint.errors >= 0) {
        baselines[repo.name] = { errors: lint.errors, warnings: lint.warnings, deadCode: lint.deadCode, setAt: new Date().toISOString() };
      }

      const baseline = baselines[repo.name] || null;
      const delta = baseline && lint.errors >= 0
        ? { errors: lint.errors - baseline.errors, warnings: lint.warnings - baseline.warnings, deadCode: lint.deadCode - baseline.deadCode }
        : null;

      if (lint.errors >= 0) {
        totalErrors += lint.errors;
        totalWarnings += lint.warnings;
        totalDeadCode += lint.deadCode;
      }

      repoResults.push({
        name: repo.name,
        ecosystem: repo.ecosystem,
        lint: lint.errors >= 0 ? lint : { skipped: true },
        files,
        delta,
      });
    }

    // Persist baselines
    const updated = state.load();
    updated.baselines = baselines;
    state.save(updated);

    const severity = totalErrors > 50 ? 'critical' : totalErrors > 10 ? 'warning' : 'ok';
    const summary = `${repos.length} repos: ${totalErrors} errors, ${totalWarnings} warnings, ${totalDeadCode} dead-code refs`;

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: {
        totals: { errors: totalErrors, warnings: totalWarnings, deadCode: totalDeadCode },
        repos: repoResults,
      },
    };
  },
};
