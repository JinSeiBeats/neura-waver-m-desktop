/**
 * @fileoverview Claude Code update scanner for the master-weaver ecosystem.
 *
 * Checks the currently installed Claude Code version against npm and GitHub,
 * scores each release for ecosystem relevance, and produces actionable
 * recommendations.
 *
 * Pure ESM -- Node.js built-ins only (+ js-yaml for report output).
 */

import { execSync } from 'node:child_process';
import {
  buildEcosystemSurface,
  scoreUpdate,
  classifyChangelogEntry,
} from './relevance-engine.js';
import { loadState, saveState, hasNewVersions } from './version-tracker.js';
import { generateReport } from './report-generator.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const NPM_REGISTRY_URL =
  'https://registry.npmjs.org/@anthropic-ai/claude-code';

const GITHUB_RELEASES_URL =
  'https://api.github.com/repos/anthropics/claude-code/releases';

const FETCH_TIMEOUT_MS = 15_000;

// ---------------------------------------------------------------------------
// Data fetchers
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} NpmMetadata
 * @property {string}               latestVersion  dist-tags.latest
 * @property {Record<string,string>} versionDates   version -> ISO date
 */

/**
 * Fetch package metadata from the npm registry.
 *
 * @returns {Promise<NpmMetadata | null>}  null on any error.
 */
async function fetchNpmMetadata() {
  try {
    const res = await fetch(NPM_REGISTRY_URL, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!res.ok) {
      console.error(
        `[scanner] npm registry returned ${res.status}: ${res.statusText}`,
      );
      return null;
    }

    const data = await res.json();
    const latestVersion = data['dist-tags']?.latest ?? 'unknown';

    // `time` is { "created": "...", "modified": "...", "1.0.0": "...", ... }
    /** @type {Record<string,string>} */
    const versionDates = {};
    if (data.time && typeof data.time === 'object') {
      for (const [key, value] of Object.entries(data.time)) {
        if (key !== 'created' && key !== 'modified') {
          versionDates[key] = /** @type {string} */ (value);
        }
      }
    }

    return { latestVersion, versionDates };
  } catch (err) {
    console.error(`[scanner] Failed to fetch npm metadata: ${err.message}`);
    return null;
  }
}

/**
 * @typedef {Object} GitHubRelease
 * @property {string}  tag_name
 * @property {string}  title
 * @property {string}  body
 * @property {string}  published_at
 */

/**
 * Fetch recent releases from the GitHub API.
 * Handles rate-limiting gracefully by returning an empty array.
 *
 * @param {number} [perPage=30]  Number of releases to fetch.
 * @returns {Promise<GitHubRelease[]>}
 */
async function fetchGitHubReleases(perPage = 30) {
  try {
    const url = `${GITHUB_RELEASES_URL}?per_page=${perPage}`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (res.status === 403 || res.status === 429) {
      const resetHeader = res.headers.get('x-ratelimit-reset');
      const resetAt = resetHeader
        ? new Date(Number(resetHeader) * 1000).toISOString()
        : 'unknown';
      console.warn(
        `[scanner] GitHub rate-limited (${res.status}). Resets at ${resetAt}. Skipping releases.`,
      );
      return [];
    }

    if (!res.ok) {
      console.error(
        `[scanner] GitHub API returned ${res.status}: ${res.statusText}`,
      );
      return [];
    }

    const data = await res.json();
    if (!Array.isArray(data)) return [];

    return data.map((r) => ({
      tag_name: r.tag_name ?? '',
      title: r.name ?? r.tag_name ?? '',
      body: r.body ?? '',
      published_at: r.published_at ?? '',
    }));
  } catch (err) {
    console.error(`[scanner] Failed to fetch GitHub releases: ${err.message}`);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Installed version detection
// ---------------------------------------------------------------------------

/**
 * Detect the locally installed Claude Code version.
 *
 * Strategy: run `claude --version` and parse the output.
 * Falls back to `'unknown'` on any failure.
 *
 * @param {string} _root  Repo root (unused, reserved for future lookup).
 * @returns {string}  Semver string or `'unknown'`.
 */
function getInstalledVersion(_root) {
  try {
    const raw = execSync('claude --version', {
      encoding: 'utf-8',
      timeout: 10_000,
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();

    // Output may be "claude 1.2.3" or just "1.2.3"
    const match = raw.match(/(\d+\.\d+\.\d+(?:-[\w.]+)?)/);
    return match ? match[1] : 'unknown';
  } catch {
    return 'unknown';
  }
}

// ---------------------------------------------------------------------------
// Version comparison
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} VersionComparison
 * @property {boolean} isOutdated
 * @property {number}  versionsBehind  Count of versions published after current.
 */

/**
 * Compare the current version against the latest, using the npm `time`
 * object to count how many versions were published after the current one.
 *
 * @param {string}                  current       Installed semver.
 * @param {string}                  latest        Latest semver from npm.
 * @param {Record<string,string>}   versionDates  version -> ISO publish date.
 * @returns {VersionComparison}
 */
function compareVersions(current, latest, versionDates) {
  if (current === 'unknown' || current === latest) {
    return { isOutdated: current !== latest, versionsBehind: 0 };
  }

  const currentDate = versionDates[current];
  if (!currentDate) {
    // Cannot determine position -- just flag as outdated if strings differ
    return { isOutdated: current !== latest, versionsBehind: -1 };
  }

  const currentTs = new Date(currentDate).getTime();
  let behind = 0;

  for (const [ver, dateStr] of Object.entries(versionDates)) {
    if (ver === current) continue;
    const ts = new Date(dateStr).getTime();
    if (ts > currentTs) {
      behind++;
    }
  }

  return { isOutdated: behind > 0, versionsBehind: behind };
}

// ---------------------------------------------------------------------------
// Scoring aggregation
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} UpdateEntry
 * @property {string}  version
 * @property {string}  title
 * @property {string}  body
 * @property {string}  publishedAt
 * @property {'breaking' | 'deprecation' | 'feature' | 'fix'} classification
 * @property {'high' | 'medium' | 'low' | 'none'}             relevance
 * @property {string[]} affectedAreas
 * @property {number}   score
 */

/**
 * @typedef {Object} Recommendation
 * @property {'upgrade-now' | 'upgrade-soon' | 'monitor' | 'skip'} action
 * @property {string} reason
 */

/**
 * @typedef {Object} ScanResult
 * @property {string}           currentVersion
 * @property {string}           latestVersion
 * @property {boolean}          isOutdated
 * @property {number}           versionsBehind
 * @property {UpdateEntry[]}    updates
 * @property {number}           relevanceScore   Aggregate relevance (0-100).
 * @property {number}           riskScore        Aggregate risk (0-100).
 * @property {Recommendation[]} recommendations
 * @property {string}           scannedAt        ISO timestamp.
 */

/**
 * Build scored UpdateEntry objects from GitHub releases, filtered to only
 * those published after the current version.
 *
 * @param {GitHubRelease[]}       releases
 * @param {string}                currentVersion
 * @param {Record<string,string>} versionDates
 * @param {import('./relevance-engine.js').EcosystemSurface} surface
 * @returns {UpdateEntry[]}
 */
function buildUpdateEntries(releases, currentVersion, versionDates, surface) {
  const currentDate = versionDates[currentVersion];
  const currentTs = currentDate ? new Date(currentDate).getTime() : 0;

  return releases
    .filter((r) => {
      if (!currentTs) return true; // cannot filter, include all
      const pubTs = new Date(r.published_at).getTime();
      return pubTs > currentTs;
    })
    .map((r) => {
      const version =
        r.tag_name.replace(/^v/, '') || r.title.replace(/^v/, '') || 'unknown';
      const fullText = `${r.title} ${r.body}`;
      const classification = classifyChangelogEntry(fullText);
      const { relevance, affectedAreas, score } = scoreUpdate(r, surface);

      return {
        version,
        title: r.title,
        body: r.body,
        publishedAt: r.published_at,
        classification,
        relevance,
        affectedAreas,
        score,
      };
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/**
 * Derive aggregate relevance and risk scores from individual update entries.
 *
 * @param {UpdateEntry[]} updates
 * @returns {{ relevanceScore: number, riskScore: number }}
 */
function aggregateScores(updates) {
  if (updates.length === 0) {
    return { relevanceScore: 0, riskScore: 0 };
  }

  // Relevance: weighted average of individual scores, capped at 100
  const totalScore = updates.reduce((sum, u) => sum + u.score, 0);
  const relevanceScore = Math.min(100, Math.round((totalScore / updates.length) * 10));

  // Risk: breaking/deprecation count drives risk
  const breakingCount = updates.filter(
    (u) => u.classification === 'breaking' || u.classification === 'deprecation',
  ).length;
  const riskScore = Math.min(100, Math.round((breakingCount / updates.length) * 100));

  return { relevanceScore, riskScore };
}

/**
 * Generate actionable recommendations based on the scan results.
 *
 * @param {UpdateEntry[]} updates
 * @param {number}        versionsBehind
 * @param {number}        relevanceScore
 * @param {number}        riskScore
 * @returns {Recommendation[]}
 */
function generateRecommendations(updates, versionsBehind, relevanceScore, riskScore) {
  /** @type {Recommendation[]} */
  const recs = [];

  const hasBreaking = updates.some((u) => u.classification === 'breaking');
  const hasHighRelevance = updates.some((u) => u.relevance === 'high');

  // Critical: breaking changes that touch our surface area
  if (hasBreaking && hasHighRelevance) {
    recs.push({
      action: 'upgrade-now',
      reason:
        'Breaking changes detected that affect ecosystem hooks/agents. ' +
        'Upgrade immediately to avoid template drift.',
    });
  } else if (hasHighRelevance && versionsBehind >= 3) {
    recs.push({
      action: 'upgrade-soon',
      reason:
        `${versionsBehind} versions behind with high-relevance updates. ` +
        'Schedule upgrade within the next sprint.',
    });
  } else if (relevanceScore >= 30) {
    recs.push({
      action: 'upgrade-soon',
      reason:
        `Aggregate relevance score is ${relevanceScore}/100. ` +
        'Beneficial features available for the ecosystem.',
    });
  } else if (versionsBehind >= 5) {
    recs.push({
      action: 'monitor',
      reason:
        `${versionsBehind} versions behind but low ecosystem relevance. ` +
        'Monitor for accumulating drift.',
    });
  } else {
    recs.push({
      action: 'skip',
      reason: 'No urgent updates affecting the ecosystem surface area.',
    });
  }

  // Risk advisory
  if (riskScore >= 40) {
    recs.push({
      action: 'upgrade-now',
      reason:
        `Risk score ${riskScore}/100 -- multiple breaking changes or deprecations. ` +
        'Review changelog before upgrading and test all hooks.',
    });
  }

  // Deprecation warning
  const deprecations = updates.filter((u) => u.classification === 'deprecation');
  if (deprecations.length > 0) {
    const areas = deprecations.flatMap((u) => u.affectedAreas);
    const unique = [...new Set(areas)];
    recs.push({
      action: 'monitor',
      reason:
        `${deprecations.length} deprecation(s) detected` +
        (unique.length > 0 ? ` affecting: ${unique.join(', ')}` : '') +
        '. Plan migration before removal.',
    });
  }

  return recs;
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Scan for Claude Code updates, score them against the ecosystem surface,
 * and produce a structured result with recommendations.
 *
 * @param {Object}  options
 * @param {string}  options.root     Absolute path to master-weaver-master.
 * @param {boolean} [options.save]   Persist report to disk via report-generator.
 * @param {boolean} [options.dryRun] Log results without side-effects.
 * @returns {Promise<ScanResult>}
 */
export async function scanClaudeCodeUpdates(options) {
  const { root, save = false, dryRun = false } = options;
  const scannedAt = new Date().toISOString();

  // 1. Build ecosystem surface from template directories
  const surface = buildEcosystemSurface(root);

  // 2. Detect installed version
  const currentVersion = getInstalledVersion(root);

  // 3. Fetch upstream data (npm + GitHub in parallel)
  const [npmData, releases] = await Promise.all([
    fetchNpmMetadata(),
    fetchGitHubReleases(),
  ]);

  const latestVersion = npmData?.latestVersion ?? 'unknown';
  const versionDates = npmData?.versionDates ?? {};

  // 4. Compare versions
  const { isOutdated, versionsBehind } = compareVersions(
    currentVersion,
    latestVersion,
    versionDates,
  );

  // 5. Score updates
  const updates = buildUpdateEntries(releases, currentVersion, versionDates, surface);

  // 6. Aggregate scores
  const { relevanceScore, riskScore } = aggregateScores(updates);

  // 7. Generate recommendations
  const recommendations = generateRecommendations(
    updates,
    versionsBehind,
    relevanceScore,
    riskScore,
  );

  /** @type {ScanResult} */
  const result = {
    currentVersion,
    latestVersion,
    isOutdated,
    versionsBehind,
    updates,
    relevanceScore,
    riskScore,
    recommendations,
    scannedAt,
  };

  // 8. Version tracking -- detect new versions since last scan
  const previousState = loadState(root);
  if (previousState && hasNewVersions(previousState, latestVersion)) {
    console.log(
      `[scanner] New versions detected since last scan (${previousState.lastScanned || 'never'}).`,
    );
  }

  // 9. Persist state + report
  if (!dryRun) {
    const updatedState = {
      ...previousState,
      installedVersion: currentVersion,
      latestKnownVersion: latestVersion,
      lastReportedVersion: latestVersion,
    };
    saveState(root, updatedState);
  }

  if (save && !dryRun) {
    generateReport(root, result);
    console.log('[scanner] Report saved.');
  }

  if (dryRun) {
    console.log('[scanner] Dry-run mode -- no files written.');
    console.log(JSON.stringify(result, null, 2));
  }

  return result;
}
