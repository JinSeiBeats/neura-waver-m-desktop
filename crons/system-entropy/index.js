/**
 * @module system-entropy
 * @description Weighted health score (0-100) per repo from cross-cron data.
 * Weights: lint 40%, deps 30%, drift 30%. Tier: heuristic.
 */

import { createStateStore } from '../shared/state-store.js';

/** @type {Record<string, number>} */
const WEIGHTS = { lint: 0.4, deps: 0.3, drift: 0.3 };

/** Lint score: 100 = clean, -2/error, -0.5/warning, -1/dead-code. */
function lintScore(lintData, repoName) {
  if (!lintData?.repos) return 100;
  const repo = lintData.repos.find(r => r.name === repoName);
  if (!repo || repo.lint?.skipped) return 100;
  const raw = 100 - (repo.lint.errors * 2) - (repo.lint.warnings * 0.5) - (repo.lint.deadCode * 1);
  return Math.max(0, Math.min(100, raw));
}

/** Dep score: 100 = all current, -5 per outdated dep. */
function depScore(depState, repoName) {
  if (!depState?.repos) return 100;
  const repo = depState.repos?.[repoName];
  if (!repo) return 100;
  const outdated = repo.outdated || 0;
  return Math.max(0, 100 - outdated * 5);
}

/** Drift score: 100 = no drift, -10 per drifted file. */
function driftScore(driftState, repoName) {
  if (!driftState?.repos) return 100;
  const repo = driftState.repos?.[repoName];
  if (!repo) return 100;
  const drifted = repo.driftedFiles || 0;
  return Math.max(0, 100 - drifted * 10);
}

/** Detect trend from recent history entries. */
function detectTrend(history, window = 3) {
  if (history.length < 2) return 'insufficient';
  const recent = history.slice(-window);
  if (recent.length < 2) return 'insufficient';

  const first = recent[0].score;
  const last = recent[recent.length - 1].score;
  const diff = last - first;

  if (diff > 3) return 'improving';
  if (diff < -3) return 'degrading';
  return 'stable';
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'system-entropy',
  schedule: '0 6 * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { root, repos, state, log } = ctx;

    // Load cross-cron state (gracefully handle missing)
    const codeHealthState = loadCronState(root, 'code-health');
    const depFreshnessState = loadCronState(root, 'dep-freshness');
    const driftCheckState = loadCronState(root, 'drift-check');

    const repoScores = [];
    let overallSum = 0;

    for (const repo of repos) {
      const lint = lintScore(codeHealthState, repo.name);
      const deps = depScore(depFreshnessState, repo.name);
      const drift = driftScore(driftCheckState, repo.name);

      const weighted = Math.round(lint * WEIGHTS.lint + deps * WEIGHTS.deps + drift * WEIGHTS.drift);

      repoScores.push({
        name: repo.name,
        ecosystem: repo.ecosystem,
        scores: { lint, deps, drift },
        overall: weighted,
      });

      overallSum += weighted;
    }

    const overallAvg = repos.length > 0 ? Math.round(overallSum / repos.length) : 100;

    // Read history for trend detection
    const history = state.getHistory(5);
    const trend = detectTrend(history.map(h => ({ score: h.overall || 0 })));

    const severity = overallAvg < 40 ? 'critical' : overallAvg < 60 ? 'warning' : 'ok';
    const summary = `Ecosystem health ${overallAvg}/100 (${trend}) across ${repos.length} repos`;

    log(`Overall ecosystem health: ${overallAvg}/100 (trend: ${trend})`);

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: {
        overall: overallAvg,
        trend,
        weights: WEIGHTS,
        repos: repoScores,
      },
    };
  },
};

/** Safely load another cron's state, returning empty object on failure. */
function loadCronState(root, cronName) {
  try {
    const store = createStateStore(root, cronName);
    return store.load();
  } catch {
    return {};
  }
}
