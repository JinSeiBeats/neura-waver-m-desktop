/**
 * @module report-generator
 * @description Report generation for Claude Code update scan results.
 * Produces YAML reports (persisted to disk), markdown summaries, and
 * GitHub-issue-formatted output.
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';

/** @type {string} Relative path from repo root to report directory */
const REPORT_DIR = 'audit/reports/claude-code-updates';

/**
 * @typedef {Object} UpdateEntry
 * @property {string} version       - Semver version string
 * @property {string} type          - Update type: 'feature' | 'fix' | 'breaking' | 'chore'
 * @property {string} relevance     - Relevance level: 'high' | 'medium' | 'low'
 * @property {string} title         - Short human-readable title
 * @property {string[]} affectedAreas - Areas impacted (e.g. 'hooks', 'templates', 'cli')
 * @property {string} [detail]      - Extended description
 */

/**
 * @typedef {Object} Recommendation
 * @property {string} action   - Recommended action: 'adopt' | 'skip' | 'test'
 * @property {string} version  - Version this recommendation applies to
 * @property {string} reason   - Human-readable justification
 * @property {string} priority - Priority level: 'high' | 'medium' | 'low'
 */

/**
 * @typedef {Object} TestBranch
 * @property {string}      name    - Branch name
 * @property {string|null} version - Version deployed on test branch
 * @property {string|null} status  - Branch status: 'pending' | 'tested' | 'merged' | 'rejected' | null
 */

/**
 * @typedef {Object} ScanResult
 * @property {string}           currentVersion  - Installed Claude Code version
 * @property {string}           latestVersion   - Latest available version
 * @property {number}           versionsBehind  - Number of versions between current and latest
 * @property {number}           relevanceScore  - 0-100 relevance to this ecosystem
 * @property {number}           riskScore       - 0-100 risk of upgrading
 * @property {UpdateEntry[]}    updates         - Individual update entries
 * @property {Recommendation[]} recommendations - Actionable recommendations
 * @property {TestBranch}       testBranch      - Test branch state
 */

/**
 * Resolve the absolute path to the report directory.
 * @param {string} root - Absolute path to repo root
 * @returns {string}
 */
function reportDir(root) {
  return join(root, REPORT_DIR);
}

/**
 * Get today's date as YYYY-MM-DD.
 * @returns {string}
 */
function today() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Write a YAML report to disk at `audit/reports/claude-code-updates/YYYY-MM-DD.yaml`.
 *
 * The report captures the full scan result including version delta, relevance
 * and risk scores, individual updates, recommendations, and test branch state.
 *
 * @param {string}     root       - Absolute path to repo root
 * @param {ScanResult} scanResult - Scan result data to persist
 * @returns {string} Absolute path to the written report file
 */
export function generateReport(root, scanResult) {
  const dir = reportDir(root);
  mkdirSync(dir, { recursive: true });

  const date = today();
  const filePath = join(dir, `${date}.yaml`);

  const report = {
    date,
    scanner: 'claude-code-updates',
    currentVersion: scanResult.currentVersion,
    latestVersion: scanResult.latestVersion,
    versionsBehind: scanResult.versionsBehind,
    relevanceScore: scanResult.relevanceScore,
    riskScore: scanResult.riskScore,
    updates: (scanResult.updates || []).map((u) => ({
      version: u.version,
      type: u.classification || u.type || 'feature',
      relevance: u.relevance,
      title: u.title,
      affectedAreas: u.affectedAreas || [],
      detail: u.body || u.detail || null,
    })),
    recommendations: (scanResult.recommendations || []).map((r) => ({
      action: r.action,
      reason: r.reason,
    })),
    testBranch: {
      name: scanResult.testBranch?.name || 'claude-code-latest',
      version: scanResult.testBranch?.version || null,
      status: scanResult.testBranch?.status || null,
    },
  };

  const content = yaml.dump(report, {
    lineWidth: 120,
    noRefs: true,
    sortKeys: false,
  });

  writeFileSync(filePath, content, 'utf-8');

  return filePath;
}

/**
 * Generate a markdown summary of the scan result.
 * Suitable for console output, PR descriptions, or GitHub issue bodies.
 *
 * @param {ScanResult} scanResult - Scan result data
 * @returns {string} Formatted markdown string
 */
export function generateMarkdownSummary(scanResult) {
  const lines = [];

  // Header
  lines.push('## Claude Code Update Report');
  lines.push('');
  lines.push(
    `**Current:** v${scanResult.currentVersion} | ` +
    `**Latest:** v${scanResult.latestVersion} | ` +
    `**Behind:** ${scanResult.versionsBehind} version${scanResult.versionsBehind !== 1 ? 's' : ''}`
  );
  lines.push(
    `**Relevance:** ${scanResult.relevanceScore}/100 | ` +
    `**Risk:** ${scanResult.riskScore}/100`
  );

  // Updates table
  const updates = scanResult.updates || [];
  if (updates.length > 0) {
    lines.push('');
    lines.push('### Updates Found');
    lines.push('');
    lines.push('| Version | Type | Relevance | Title |');
    lines.push('|---------|------|-----------|-------|');
    for (const u of updates) {
      const type = u.classification || u.type || 'feature';
      lines.push(`| ${u.version} | ${type} | ${u.relevance} | ${u.title} |`);
    }
  }

  // Recommendations
  const recs = scanResult.recommendations || [];
  if (recs.length > 0) {
    lines.push('');
    lines.push('### Recommendations');
    lines.push('');
    for (const r of recs) {
      lines.push(`- **${r.action.toUpperCase()}**: ${r.reason}`);
    }
  }

  // Test branch
  const tb = scanResult.testBranch;
  if (tb) {
    lines.push('');
    lines.push('### Test Branch');
    lines.push('');
    lines.push(`Status: ${tb.status || 'none'} | Branch: ${tb.name || 'claude-code-latest'}`);
  }

  return lines.join('\n');
}

/**
 * Format a scan result as a GitHub issue body.
 * Wraps the markdown summary with issue metadata (date, workflow link, footer).
 *
 * Environment variables used for workflow links (optional):
 * - `GITHUB_SERVER_URL`  (default: https://github.com)
 * - `GITHUB_REPOSITORY`  (e.g. org/repo)
 * - `GITHUB_RUN_ID`      (numeric run ID)
 *
 * @param {ScanResult} scanResult - Scan result data
 * @returns {string} Full GitHub issue body as markdown
 */
export function formatForGitHubIssue(scanResult) {
  const lines = [];
  const date = today();

  // Metadata header
  lines.push(`**Date:** ${date}`);

  // Workflow run link (if running in GitHub Actions)
  const serverUrl = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const repo = process.env.GITHUB_REPOSITORY;
  const runId = process.env.GITHUB_RUN_ID;

  if (repo && runId) {
    lines.push(`**Workflow Run:** ${serverUrl}/${repo}/actions/runs/${runId}`);
  }

  lines.push('');

  // Main body
  lines.push(generateMarkdownSummary(scanResult));

  // Footer
  lines.push('');
  lines.push('---');
  lines.push('_Generated by master-weaver claude-code-scanner_');

  return lines.join('\n');
}
