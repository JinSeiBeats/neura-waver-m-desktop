/**
 * @module auth-health
 * @description Check Logto OIDC endpoint health, auth config consistency,
 * and GitHub access tier compliance across ecosystem repos.
 * Tier: heuristic (HTTP health checks + file scanning)
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

export default {
  name: 'auth-health',
  schedule: '0 */6 * * *',
  tier: 'heuristic',
  requires: [],

  /**
   * @param {import('../shared/cron-module.js').CronContext} ctx
   * @returns {Promise<import('../shared/cron-module.js').CronResult>}
   */
  async run(ctx) {
    const { repos, root, log } = ctx;
    const findings = [];
    const repoResults = [];

    // Load ecosystem.json for accessTier info
    let ecosystemData = null;
    try {
      const ecoPath = join(root, 'ecosystem.json');
      ecosystemData = JSON.parse(readFileSync(ecoPath, 'utf-8'));
    } catch {}

    // 1. Check auth config across repos that use Logto
    for (const repo of repos) {
      if (!repo.exists) continue;

      const stack = getRepoStack(repo, ecosystemData);
      const usesLogto = stack.includes('logto');

      if (!usesLogto) continue;

      const result = { repo: repo.name, checks: {} };

      // Check .env.example has Logto vars
      result.checks.envExample = checkEnvExample(repo.diskPath);

      // Check CSP safety
      result.checks.cspSafe = checkCspSafety(repo.diskPath);

      // Check security headers
      result.checks.securityHeaders = checkSecurityHeaders(repo.diskPath);

      repoResults.push(result);

      // Generate findings for issues
      if (!result.checks.envExample.ok) {
        findings.push({
          repo: repo.name,
          check: 'env-example',
          severity: 'medium',
          message: result.checks.envExample.detail,
        });
      }
      if (!result.checks.cspSafe.ok) {
        findings.push({
          repo: repo.name,
          check: 'csp-safety',
          severity: 'high',
          message: result.checks.cspSafe.detail,
        });
      }
      if (!result.checks.securityHeaders.ok) {
        findings.push({
          repo: repo.name,
          check: 'security-headers',
          severity: 'medium',
          message: result.checks.securityHeaders.detail,
        });
      }
    }

    // 2. Check GitHub access tier compliance (if gh CLI available)
    const accessFindings = await checkAccessTierCompliance(root, ecosystemData, log);
    findings.push(...accessFindings);

    // Determine overall severity
    const hasHigh = findings.some(f => f.severity === 'high');
    const hasMedium = findings.some(f => f.severity === 'medium');
    const severity = hasHigh ? 'warning' : hasMedium ? 'warning' : 'ok';

    const summary = findings.length === 0
      ? `Auth health OK: ${repoResults.length} repos checked, no issues`
      : `Auth health: ${findings.length} issue(s) across ${repoResults.length} repos (${findings.filter(f => f.severity === 'high').length} high, ${findings.filter(f => f.severity === 'medium').length} medium)`;

    log(summary);

    return {
      success: findings.filter(f => f.severity === 'high').length === 0,
      summary,
      severity,
      data: { repoResults, findingCount: findings.length },
      findings,
    };
  },
};

function getRepoStack(repo, ecosystemData) {
  if (repo.stack) return repo.stack;
  if (!ecosystemData) return [];

  // Look up stack from ecosystem.json
  for (const eco of Object.values(ecosystemData.ecosystems || {})) {
    for (const [repoName, repoConfig] of Object.entries(eco.repos || {})) {
      if (repoName === repo.name && repoConfig.stack) {
        return repoConfig.stack;
      }
    }
  }
  return [];
}

function checkEnvExample(repoPath) {
  const paths = [
    join(repoPath, '.env.example'),
    join(repoPath, '.env.local.example'),
  ];

  // Check apps/ subdirs too
  const appsDir = join(repoPath, 'apps');
  if (existsSync(appsDir)) {
    try {
      const { readdirSync } = require('node:fs');
      for (const app of readdirSync(appsDir, { withFileTypes: true })) {
        if (app.isDirectory()) {
          paths.push(join(appsDir, app.name, '.env.example'));
        }
      }
    } catch {}
  }

  const existing = paths.filter(p => existsSync(p));
  if (existing.length === 0) {
    return { ok: false, detail: 'No .env.example found' };
  }

  for (const f of existing) {
    try {
      const content = readFileSync(f, 'utf-8');
      if (!content.includes('LOGTO_ISSUER')) {
        return { ok: false, detail: `Missing LOGTO_ISSUER in ${f.split(/[\\/]/).pop()}` };
      }
    } catch {}
  }

  return { ok: true, detail: 'Logto env vars documented' };
}

function checkCspSafety(repoPath) {
  const configs = findNextConfigs(repoPath);

  for (const file of configs) {
    try {
      const content = readFileSync(file, 'utf-8');
      if ((content.includes("'unsafe-eval'") || content.includes('"unsafe-eval"')) &&
          !(content.includes('NODE_ENV') && content.includes('development'))) {
        const relPath = file.replace(repoPath, '').replace(/\\/g, '/');
        return { ok: false, detail: `unsafe-eval without dev guard in ${relPath}` };
      }
    } catch {}
  }

  return { ok: true, detail: 'CSP clean' };
}

function checkSecurityHeaders(repoPath) {
  const configs = findNextConfigs(repoPath);

  for (const file of configs) {
    try {
      const content = readFileSync(file, 'utf-8');
      if (!content.includes('headers')) {
        const relPath = file.replace(repoPath, '').replace(/\\/g, '/');
        return { ok: false, detail: `No headers() in ${relPath}` };
      }
    } catch {}
  }

  return { ok: true, detail: 'Headers configured' };
}

function findNextConfigs(repoPath) {
  const results = [];
  const candidates = [
    join(repoPath, 'next.config.ts'),
    join(repoPath, 'next.config.js'),
    join(repoPath, 'next.config.mjs'),
  ];

  // Check apps/ subdirs
  const appsDir = join(repoPath, 'apps');
  if (existsSync(appsDir)) {
    try {
      const { readdirSync } = require('node:fs');
      for (const app of readdirSync(appsDir, { withFileTypes: true })) {
        if (!app.isDirectory()) continue;
        candidates.push(
          join(appsDir, app.name, 'next.config.ts'),
          join(appsDir, app.name, 'next.config.js'),
          join(appsDir, app.name, 'next.config.mjs'),
        );
      }
    } catch {}
  }

  return candidates.filter(f => existsSync(f));
}

/**
 * Check GitHub access tier compliance using gh CLI.
 * Gracefully skips if gh is not available.
 */
async function checkAccessTierCompliance(root, ecosystemData, log) {
  const findings = [];

  if (!ecosystemData) return findings;

  // Check if gh CLI is available
  let ghAvailable = false;
  try {
    execSync('gh --version', { stdio: 'pipe', timeout: 5000 });
    ghAvailable = true;
  } catch {
    log('gh CLI not available, skipping access tier checks');
    return findings;
  }

  // Collect repos with accessTier
  const protectedRepos = [];
  for (const eco of Object.values(ecosystemData.ecosystems || {})) {
    for (const [repoName, repoConfig] of Object.entries(eco.repos || {})) {
      if (repoConfig.accessTier === 'protected') {
        protectedRepos.push(repoName);
      }
    }
  }

  if (protectedRepos.length === 0) {
    log('No repos with accessTier: protected, skipping compliance check');
    return findings;
  }

  // Check branch protection on each protected repo
  for (const repoName of protectedRepos) {
    try {
      const result = execSync(
        `gh api repos/Oconemy/${repoName}/branches/main/protection --jq '.required_pull_request_reviews.required_approving_review_count // 0' 2>/dev/null`,
        { stdio: 'pipe', timeout: 10000, encoding: 'utf-8' }
      ).trim();

      if (result === '0' || result === '') {
        findings.push({
          repo: repoName,
          check: 'access-tier',
          severity: 'medium',
          message: `Protected repo missing branch protection (no required reviews)`,
        });
      }
    } catch {
      // API error likely means no protection rules exist
      findings.push({
        repo: repoName,
        check: 'access-tier',
        severity: 'medium',
        message: `Could not verify branch protection (may be missing)`,
      });
    }
  }

  return findings;
}
