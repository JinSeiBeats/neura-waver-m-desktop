/**
 * @module drift-check
 * @description Checks template drift between master-weaver-master templates
 * and actual files in ecosystem repos. Compares hooks, rules, and skills.
 * Calculates a drift score (0-100, 100 = fully synced).
 * Tier: heuristic (file comparison only)
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

/**
 * @typedef {Object} TemplateMapping
 * @property {string} templateDir - Path within templates/ to compare from
 * @property {string} repoDir    - Path within repo to compare against
 */

/** @type {TemplateMapping[]} */
const TEMPLATE_MAPPINGS = [
  { templateDir: 'templates/claude-hooks/base',  repoDir: '.claude/hooks' },
  { templateDir: 'templates/claude-rules/base',  repoDir: '.claude/rules' },
  { templateDir: 'templates/claude-skills/base', repoDir: '.claude/commands' },
];

/**
 * List files in a directory (non-recursive, files only).
 *
 * @param {string} dir
 * @returns {string[]} File names
 */
function listFiles(dir) {
  if (!existsSync(dir)) return [];
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter(e => e.isFile())
      .map(e => e.name);
  } catch {
    return [];
  }
}

/**
 * Compare two files by content.
 *
 * @param {string} pathA
 * @param {string} pathB
 * @returns {'match'|'differs'|'missing-in-repo'|'missing-in-template'}
 */
function compareFiles(pathA, pathB) {
  const existsA = existsSync(pathA);
  const existsB = existsSync(pathB);

  if (!existsA && !existsB) return 'match';
  if (existsA && !existsB) return 'missing-in-repo';
  if (!existsA && existsB) return 'missing-in-template';

  try {
    const contentA = readFileSync(pathA, 'utf-8').trim();
    const contentB = readFileSync(pathB, 'utf-8').trim();
    return contentA === contentB ? 'match' : 'differs';
  } catch {
    return 'differs';
  }
}

/**
 * Compare a template directory against a repo directory.
 *
 * @param {string} templatePath - Absolute path to template dir
 * @param {string} repoPath    - Absolute path to repo dir
 * @returns {{ total: number, matched: number, differs: Array<string>, missing: Array<string> }}
 */
function compareDirectory(templatePath, repoPath) {
  const templateFiles = listFiles(templatePath);

  // Filter out .template files (parameterized versions)
  const files = templateFiles.filter(f => !f.endsWith('.template'));

  let matched = 0;
  /** @type {string[]} */
  const differs = [];
  /** @type {string[]} */
  const missing = [];

  for (const file of files) {
    const tPath = join(templatePath, file);
    const rPath = join(repoPath, file);
    const result = compareFiles(tPath, rPath);

    if (result === 'match') {
      matched++;
    } else if (result === 'missing-in-repo') {
      missing.push(file);
    } else if (result === 'differs') {
      differs.push(file);
    }
  }

  return { total: files.length, matched, differs, missing };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'drift-check',
  schedule: '0 0 * * 1',
  tier: 'heuristic',

  async run(ctx) {
    const { root, repos, log } = ctx;

    // Only check repos that have Claude config
    const claudeRepos = repos.filter(r => r.hasClaude);

    /** @type {Array<{repo: string, ecosystem: string, score: number, totalFiles: number, matched: number, differs: string[], missing: string[]}>} */
    const repoResults = [];

    let totalScore = 0;

    for (const repo of claudeRepos) {
      log(`Checking drift for ${repo.name}...`);

      let repoTotal = 0;
      let repoMatched = 0;
      /** @type {string[]} */
      const allDiffers = [];
      /** @type {string[]} */
      const allMissing = [];

      for (const mapping of TEMPLATE_MAPPINGS) {
        const templatePath = join(root, mapping.templateDir);
        const repoPath = join(repo.diskPath, mapping.repoDir);

        const result = compareDirectory(templatePath, repoPath);

        repoTotal += result.total;
        repoMatched += result.matched;

        for (const f of result.differs) {
          allDiffers.push(`${mapping.repoDir}/${f}`);
        }
        for (const f of result.missing) {
          allMissing.push(`${mapping.repoDir}/${f}`);
        }
      }

      // Also check ecosystem-specific templates
      const ecoMappings = [
        { templateDir: `templates/claude-hooks/${repo.ecosystem}`,  repoDir: '.claude/hooks' },
        { templateDir: `templates/claude-rules/${repo.ecosystem}`,  repoDir: '.claude/rules' },
        { templateDir: `templates/claude-skills/${repo.ecosystem}`, repoDir: '.claude/commands' },
      ];

      for (const mapping of ecoMappings) {
        const templatePath = join(root, mapping.templateDir);
        if (!existsSync(templatePath)) continue;

        const repoPath = join(repo.diskPath, mapping.repoDir);
        const result = compareDirectory(templatePath, repoPath);

        repoTotal += result.total;
        repoMatched += result.matched;

        for (const f of result.differs) {
          allDiffers.push(`${mapping.repoDir}/${f} (eco:${repo.ecosystem})`);
        }
        for (const f of result.missing) {
          allMissing.push(`${mapping.repoDir}/${f} (eco:${repo.ecosystem})`);
        }
      }

      const score = repoTotal > 0 ? Math.round((repoMatched / repoTotal) * 100) : 100;
      totalScore += score;

      repoResults.push({
        repo: repo.name,
        ecosystem: repo.ecosystem,
        score,
        totalFiles: repoTotal,
        matched: repoMatched,
        differs: allDiffers,
        missing: allMissing,
      });

      log(`  ${repo.name}: ${score}/100 (${repoMatched}/${repoTotal} synced, ${allDiffers.length} differ, ${allMissing.length} missing)`);
    }

    const avgScore = claudeRepos.length > 0 ? Math.round(totalScore / claudeRepos.length) : 100;
    const lowScoreRepos = repoResults.filter(r => r.score < 50);

    const severity = avgScore < 30 ? 'critical' : avgScore < 60 ? 'warning' : 'ok';
    const summary = `Avg drift score: ${avgScore}/100 across ${claudeRepos.length} repos`;

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: {
        averageScore: avgScore,
        repoCount: claudeRepos.length,
        repos: repoResults,
      },
      findings: repoResults
        .filter(r => r.score < 80)
        .map(r => ({
          severity: r.score < 30 ? 'critical' : 'warning',
          message: `[${r.repo}] drift score ${r.score}/100: ${r.differs.length} differ, ${r.missing.length} missing`,
        })),
    };
  },
};
