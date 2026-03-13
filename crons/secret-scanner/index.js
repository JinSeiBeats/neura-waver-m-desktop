/**
 * @module secret-scanner
 * @description Scans ecosystem repos for leaked secrets in git history and working tree.
 * Tier: heuristic (git + file reads, no external services)
 */
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const TIMEOUT_MS = 90_000, MAX_TREE_FILES = 100;
const SCAN_EXTS = new Set(['.js', '.ts', '.jsx', '.tsx', '.json', '.yaml', '.yml', '.env', '.toml', '.cfg', '.ini', '.sh']);

/** @type {Array<{name: string, pattern: RegExp, severity: 'CRITICAL' | 'HIGH'}>} */
const PATTERNS = [
  { name: 'private_keys',        pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g,                   severity: 'CRITICAL' },
  { name: 'connection_strings',  pattern: /(?:mongodb|postgres|mysql|redis):\/\/[^\s'"]+/gi,                  severity: 'CRITICAL' },
  { name: 'aws_keys',            pattern: /AKIA[0-9A-Z]{16}/g,                                               severity: 'CRITICAL' },
  { name: 'passwords',           pattern: /(?:password|passwd)\s*[:=]\s*['"][^'"]{4,}['"]/gi,                  severity: 'HIGH' },
  { name: 'api_keys',            pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"][^'"]{8,}['"]/gi,               severity: 'HIGH' },
  { name: 'tokens',              pattern: /(?:token|secret|credential)\s*[:=]\s*['"][^'"]{8,}['"]/gi,          severity: 'HIGH' },
  { name: 'github_tokens',       pattern: /gh[ps]_[A-Za-z0-9_]{36,}/g,                                       severity: 'CRITICAL' },
  { name: 'jwt_secrets',         pattern: /(?:jwt[_-]?secret)\s*[:=]\s*['"][^'"]{8,}['"]/gi,                   severity: 'HIGH' },
];

/** Scan text against all patterns, redacting matched values. */
function scanText(text, source) {
  const findings = [];
  for (const { name, pattern, severity } of PATTERNS) {
    pattern.lastIndex = 0;
    let m;
    while ((m = pattern.exec(text)) !== null) {
      const raw = m[0];
      const redacted = raw.length > 12 ? raw.slice(0, 6) + '...' + raw.slice(-4) : '[redacted]';
      findings.push({ pattern: name, severity, source, match: redacted });
    }
  }
  return findings;
}

/** Scan last 50 git commits for secrets. */
function scanGitHistory(repoPath) {
  try {
    const diff = execSync('git log -50 --all -p --diff-filter=ACMR -- . 2>/dev/null', {
      cwd: repoPath,
      timeout: TIMEOUT_MS,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return scanText(diff, 'git-history');
  } catch {
    return [];
  }
}

/** Collect scannable files from working tree (first N). */
function collectFiles(dir) {
  const files = [];
  function walk(d, depth) {
    if (depth > 5 || files.length >= MAX_TREE_FILES) return;
    let entries;
    try { entries = readdirSync(d, { withFileTypes: true }); } catch { return; }

    for (const entry of entries) {
      if (files.length >= MAX_TREE_FILES) return;
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      const full = join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (SCAN_EXTS.has(extname(entry.name)) || entry.name.startsWith('.env')) {
        files.push(full);
      }
    }
  }
  walk(dir, 0);
  return files;
}

/** Scan working tree files for secrets. */
function scanWorkingTree(repoPath) {
  const files = collectFiles(repoPath);
  const findings = [];
  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf-8');
      const relPath = file.replace(repoPath, '').replace(/\\/g, '/');
      findings.push(...scanText(content, `file:${relPath}`));
    } catch { /* skip unreadable */ }
  }
  return findings;
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'secret-scanner',
  schedule: '0 1 * * *',
  tier: 'heuristic',

  async run(ctx) {
    const { repos, log } = ctx;
    const repoResults = [];
    let totalCritical = 0;
    let totalHigh = 0;

    for (const repo of repos) {
      log(`Scanning ${repo.name}...`);
      const historyFindings = scanGitHistory(repo.diskPath);
      const treeFindings = scanWorkingTree(repo.diskPath);
      const all = [...historyFindings, ...treeFindings];

      const seen = new Set();
      const unique = all.filter(f => {
        const key = `${f.pattern}:${f.match}`;
        return seen.has(key) ? false : (seen.add(key), true);
      });

      const critical = unique.filter(f => f.severity === 'CRITICAL').length;
      const high = unique.filter(f => f.severity === 'HIGH').length;
      totalCritical += critical;
      totalHigh += high;

      repoResults.push({
        name: repo.name,
        ecosystem: repo.ecosystem,
        findings: unique,
        counts: { critical, high, total: unique.length },
      });
    }

    const severity = totalCritical > 0 ? 'critical' : totalHigh > 0 ? 'warning' : 'ok';
    const summary = `${totalCritical} critical, ${totalHigh} high secret findings across ${repos.length} repos`;

    log(`Found ${totalCritical} critical, ${totalHigh} high findings across ${repos.length} repos`);

    // Build structured findings array for report framework
    const findings = repoResults.flatMap(r =>
      r.findings.map(f => ({
        severity: f.severity.toLowerCase(),
        message: `[${r.name}] ${f.pattern} in ${f.source}: ${f.match}`,
      }))
    );

    return {
      success: severity !== 'critical',
      summary,
      severity,
      findings,
      data: {
        totals: { critical: totalCritical, high: totalHigh },
        repos: repoResults,
      },
    };
  },
};
