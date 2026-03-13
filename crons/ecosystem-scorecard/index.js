/**
 * @module ecosystem-scorecard
 * @description Weekly AI-synthesized ecosystem health report.
 * Aggregates state from all cron modules, builds structured metrics,
 * and optionally invokes Claude CLI to produce a natural-language summary.
 *
 * Tier: ai-assisted (uses Claude CLI when available, gracefully degrades)
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import yaml from 'js-yaml';

/**
 * Known cron modules whose state files we aggregate.
 * @type {string[]}
 */
const KNOWN_CRONS = [
  'code-health',
  'system-entropy',
  'secret-scanner',
  'dep-freshness',
  'drift-check',
  'license-compliance',
  'resource-guardian',
  'watchdog',
  'backup-verification',
  'visual-regression',
  'claude-code-scanner',
];

/**
 * @typedef {Object} CronStateSnapshot
 * @property {string} name
 * @property {boolean} hasState
 * @property {string|null} lastRun
 * @property {string|null} severity
 * @property {string|null} summary
 * @property {Object|null} metrics
 * @property {number} historyCount
 * @property {string|null} trend
 */

/**
 * Read and extract key metrics from a cron's state.yaml file.
 *
 * @param {string} root     - Repository root
 * @param {string} cronName - Cron identifier
 * @returns {CronStateSnapshot}
 */
function readCronState(root, cronName) {
  const statePath = join(root, 'audit', 'reports', cronName, 'state.yaml');

  /** @type {CronStateSnapshot} */
  const snapshot = {
    name: cronName,
    hasState: false,
    lastRun: null,
    severity: null,
    summary: null,
    metrics: null,
    historyCount: 0,
    trend: null,
  };

  if (!existsSync(statePath)) return snapshot;

  try {
    const raw = readFileSync(statePath, 'utf-8');
    const state = yaml.load(raw);
    if (!state || typeof state !== 'object') return snapshot;

    snapshot.hasState = true;
    snapshot.lastRun = state.lastRun || null;

    // Extract latest history entry for severity and summary
    const history = Array.isArray(state.history) ? state.history : [];
    snapshot.historyCount = history.length;

    if (history.length > 0) {
      const latest = history[history.length - 1];
      snapshot.severity = latest.severity || null;
      snapshot.summary = latest.summary || null;
    }

    // Compute trend from recent history (last 5 entries)
    if (history.length >= 2) {
      snapshot.trend = computeTrend(history.slice(-5));
    }

    // Extract cron-specific metrics from state (exclude history and meta fields)
    const metricsKeys = Object.keys(state).filter(
      (k) => !['lastRun', 'history'].includes(k)
    );

    if (metricsKeys.length > 0) {
      snapshot.metrics = {};
      for (const key of metricsKeys) {
        snapshot.metrics[key] = state[key];
      }
    }
  } catch {
    // Malformed state file, return defaults
  }

  return snapshot;
}

/**
 * Compute a trend direction from recent history entries.
 * Uses severity as a numeric proxy: ok=0, warning=1, critical=2.
 *
 * @param {Array<{severity?: string}>} history
 * @returns {'improving'|'degrading'|'stable'}
 */
function computeTrend(history) {
  /** @param {string|undefined} sev */
  const severityScore = (sev) => {
    if (sev === 'critical') return 2;
    if (sev === 'warning') return 1;
    return 0;
  };

  if (history.length < 2) return 'stable';

  const scores = history.map((h) => severityScore(h.severity));
  const firstHalf = scores.slice(0, Math.ceil(scores.length / 2));
  const secondHalf = scores.slice(Math.ceil(scores.length / 2));

  const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

  if (avgSecond < avgFirst - 0.1) return 'improving';
  if (avgSecond > avgFirst + 0.1) return 'degrading';
  return 'stable';
}

/**
 * Discover cron state directories on disk beyond the known list.
 *
 * @param {string} root - Repository root
 * @returns {string[]} Additional cron names found
 */
function discoverAdditionalCrons(root) {
  const reportsDir = join(root, 'audit', 'reports');
  if (!existsSync(reportsDir)) return [];

  try {
    const entries = readdirSync(reportsDir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .filter((name) => !KNOWN_CRONS.includes(name))
      .filter((name) => {
        const statePath = join(reportsDir, name, 'state.yaml');
        return existsSync(statePath);
      });
  } catch {
    return [];
  }
}

/**
 * Compute an overall health score (0-100) from cron snapshots.
 *
 * Scoring:
 * - Each cron with state contributes up to (100 / totalCrons) points
 * - ok = full points, warning = half, critical = 0
 * - Stale data (>7 days since last run) halves the contribution
 *
 * @param {CronStateSnapshot[]} snapshots
 * @returns {number}
 */
function computeOverallScore(snapshots) {
  const withState = snapshots.filter((s) => s.hasState);
  if (withState.length === 0) return 0;

  const pointsPerCron = 100 / withState.length;
  let total = 0;

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  for (const snap of withState) {
    let score = pointsPerCron;

    // Severity penalty
    if (snap.severity === 'warning') score *= 0.5;
    if (snap.severity === 'critical') score = 0;

    // Staleness penalty
    if (snap.lastRun) {
      const lastRunMs = new Date(snap.lastRun).getTime();
      if (lastRunMs < sevenDaysAgo) score *= 0.5;
    }

    total += score;
  }

  return Math.round(total);
}

/**
 * Build a structured prompt payload for AI synthesis.
 *
 * @param {CronStateSnapshot[]} snapshots
 * @param {number} overallScore
 * @returns {string}
 */
function buildAiPrompt(snapshots, overallScore) {
  const cronSummaries = snapshots
    .filter((s) => s.hasState)
    .map((s) => {
      const parts = [`- ${s.name}: severity=${s.severity || 'unknown'}, trend=${s.trend || 'unknown'}`];
      if (s.summary) parts.push(`  summary: ${s.summary}`);
      if (s.lastRun) parts.push(`  lastRun: ${s.lastRun}`);
      return parts.join('\n');
    })
    .join('\n');

  const withoutState = snapshots.filter((s) => !s.hasState).map((s) => s.name);

  return `You are an ecosystem health analyst. Given the following cron scan results from the master-weaver ecosystem (9 ecosystems, 16+ repos), produce a concise weekly health report with:
1) Overall health score (0-100) — the computed score is ${overallScore}, but adjust based on your analysis
2) Top 3 issues requiring attention (priority-ordered)
3) Cross-repo patterns (e.g., "all 3 finder repos have the same outdated dep")
4) Trend summary (improving/degrading/stable)
5) Recommended actions for the next sprint

Cron scan results:
${cronSummaries}

Crons without state data (not yet run): ${withoutState.length > 0 ? withoutState.join(', ') : 'none'}

Respond in plain text with clear section headers. Keep it under 500 words.`;
}

/**
 * Attempt to invoke Claude CLI for AI synthesis.
 *
 * @param {string} prompt
 * @returns {string|null} AI-generated report or null
 */
function invokeClaudeCli(prompt) {
  // Check if claude CLI is available
  try {
    execSync('claude --version', { stdio: 'pipe', timeout: 5000 });
  } catch {
    return null;
  }

  try {
    // Use --print for non-interactive single-shot
    const result = execSync(
      `claude --print "${prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`,
      {
        encoding: 'utf-8',
        timeout: 120_000,
        stdio: ['pipe', 'pipe', 'pipe'],
        maxBuffer: 1024 * 1024,
      }
    );
    return result.trim();
  } catch {
    return null;
  }
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'ecosystem-scorecard',
  schedule: '0 8 * * 1',
  tier: 'ai-assisted',

  async run(ctx) {
    const { root, log, state } = ctx;

    log('Aggregating cron state files...');

    // Discover all cron names (known + any additional on disk)
    const additionalCrons = discoverAdditionalCrons(root);
    const allCronNames = [...KNOWN_CRONS, ...additionalCrons];

    if (additionalCrons.length > 0) {
      log(`Discovered ${additionalCrons.length} additional cron state(s): ${additionalCrons.join(', ')}`);
    }

    // Read state snapshots
    /** @type {CronStateSnapshot[]} */
    const snapshots = allCronNames.map((name) => readCronState(root, name));

    const withState = snapshots.filter((s) => s.hasState);
    const withoutState = snapshots.filter((s) => !s.hasState);

    log(`Read state from ${withState.length}/${allCronNames.length} crons`);

    // Compute overall health score
    const overallScore = computeOverallScore(snapshots);
    log(`Computed overall health score: ${overallScore}/100`);

    // Count severities
    const severityCounts = { ok: 0, warning: 0, critical: 0 };
    for (const snap of withState) {
      const sev = snap.severity || 'ok';
      if (sev in severityCounts) severityCounts[sev]++;
    }

    // Count trends
    const trendCounts = { improving: 0, degrading: 0, stable: 0 };
    for (const snap of withState) {
      const trend = snap.trend || 'stable';
      if (trend in trendCounts) trendCounts[trend]++;
    }

    // Overall trend
    const overallTrend = trendCounts.degrading > trendCounts.improving
      ? 'degrading'
      : trendCounts.improving > trendCounts.degrading
        ? 'improving'
        : 'stable';

    // Critical findings for quick reference
    const criticalCrons = withState
      .filter((s) => s.severity === 'critical')
      .map((s) => ({ name: s.name, summary: s.summary }));

    const warningCrons = withState
      .filter((s) => s.severity === 'warning')
      .map((s) => ({ name: s.name, summary: s.summary }));

    // Attempt AI synthesis
    let aiReport = null;
    const prompt = buildAiPrompt(snapshots, overallScore);

    log('Attempting AI synthesis via Claude CLI...');
    aiReport = invokeClaudeCli(prompt);

    if (aiReport) {
      log('AI synthesis successful');
    } else {
      log('Claude CLI not available or failed, producing structured-only output');
    }

    // Persist scorecard state
    const existing = state.load();
    existing.lastScore = overallScore;
    existing.lastTrend = overallTrend;
    existing.cronCount = allCronNames.length;
    existing.withStateCount = withState.length;
    state.save(existing);

    // Determine severity
    const severity = overallScore < 40 ? 'critical' : overallScore < 70 ? 'warning' : 'ok';

    const summary = `Ecosystem health: ${overallScore}/100 (${overallTrend}) -- ${withState.length}/${allCronNames.length} crons reporting, ${severityCounts.critical} critical, ${severityCounts.warning} warnings`;

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: {
        overallScore,
        overallTrend,
        severityCounts,
        trendCounts,
        criticalCrons,
        warningCrons,
        cronsCovered: withState.length,
        cronsTotal: allCronNames.length,
        cronsWithoutState: withoutState.map((s) => s.name),
        snapshots: withState.map((s) => ({
          name: s.name,
          severity: s.severity,
          trend: s.trend,
          lastRun: s.lastRun,
          historyCount: s.historyCount,
          summary: s.summary,
        })),
        aiReport: aiReport || null,
      },
      findings: [
        ...criticalCrons.map((c) => ({
          severity: /** @type {'critical'} */ ('critical'),
          message: `[${c.name}] ${c.summary || 'Critical severity reported'}`,
        })),
        ...warningCrons.map((c) => ({
          severity: /** @type {'warning'} */ ('warning'),
          message: `[${c.name}] ${c.summary || 'Warning severity reported'}`,
        })),
      ],
    };
  },
};
