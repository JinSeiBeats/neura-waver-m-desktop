/**
 * @fileoverview Ecosystem-aware relevance scoring for Claude Code updates.
 *
 * Scans the master-weaver template directories to build a "surface" of
 * hooks, rules, skills, and agents the ecosystem actually uses, then scores
 * incoming Claude Code release notes against that surface.
 *
 * Pure ESM -- Node.js built-ins only.
 */

import { readdirSync, statSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

// ---------------------------------------------------------------------------
// Keyword weight tiers
// ---------------------------------------------------------------------------

/** @type {Record<string, number>} */
const KEYWORD_WEIGHTS = {
  // HIGH relevance (weight 3) -- core Claude Code extension points
  hooks: 3,
  'pre-bash': 3,
  'pre-write': 3,
  'on-error': 3,
  'session-start': 3,
  stop: 3,
  'pre-compact': 3,
  mcp: 3,
  'model-context-protocol': 3,
  agents: 3,
  agent: 3,
  subagent: 3,

  // MEDIUM relevance (weight 2) -- features we rely on
  commands: 2,
  skills: 2,
  rules: 2,
  settings: 2,
  'CLAUDE.md': 2,
  'claude.md': 2,
  streaming: 2,
  'json-output': 2,
  worktree: 2,

  // LOW relevance (weight 1) -- tangentially useful
  git: 1,
  terminal: 1,
  ui: 1,
  ide: 1,
  vscode: 1,
  memory: 1,
  todo: 1,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Recursively collect filenames (without extension) from a directory tree.
 *
 * @param {string} dir  Absolute path to walk.
 * @returns {string[]}  De-duplicated list of stem names.
 */
function collectFilenames(dir) {
  /** @type {string[]} */
  const names = [];

  /** @param {string} current */
  function walk(current) {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      // Directory may not exist -- that is fine.
      return;
    }
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const stem = basename(entry.name, extname(entry.name));
        // Skip generic files that do not represent a meaningful surface token
        if (stem && stem !== 'index' && stem !== 'README' && stem !== 'tsconfig') {
          names.push(stem.toLowerCase());
        }
      }
    }
  }

  walk(dir);
  return [...new Set(names)];
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} EcosystemSurface
 * @property {Set<string>} hooks   Filenames from templates/claude-hooks/
 * @property {Set<string>} rules   Filenames from templates/claude-rules/
 * @property {Set<string>} skills  Filenames from templates/claude-skills/
 * @property {Set<string>} agents  Filenames from templates/claude-agents/
 * @property {Set<string>} allKeywords  Union of all four sets
 */

/**
 * Scan the master-weaver template directories and build a keyword set
 * representing the ecosystem's Claude Code surface area.
 *
 * @param {string} root  Absolute path to master-weaver-master repo root.
 * @returns {EcosystemSurface}
 */
export function buildEcosystemSurface(root) {
  const templatesDir = join(root, 'templates');

  const hooks = new Set(collectFilenames(join(templatesDir, 'claude-hooks')));
  const rules = new Set(collectFilenames(join(templatesDir, 'claude-rules')));
  const skills = new Set(collectFilenames(join(templatesDir, 'claude-skills')));
  const agents = new Set(collectFilenames(join(templatesDir, 'claude-agents')));

  const allKeywords = new Set([...hooks, ...rules, ...skills, ...agents]);

  return { hooks, rules, skills, agents, allKeywords };
}

/**
 * @typedef {Object} UpdateScoreResult
 * @property {'high' | 'medium' | 'low' | 'none'} relevance
 * @property {string[]} affectedAreas  Keywords that matched.
 * @property {number}   score          Numeric score (higher = more relevant).
 */

/**
 * Score a single update entry against the ecosystem surface.
 *
 * Matching logic:
 * 1. Check the update text against the static KEYWORD_WEIGHTS table.
 * 2. Check if any keyword from the ecosystem surface appears in the text.
 *    Surface matches get weight 2 (they mean the update touches something
 *    we actually ship).
 *
 * @param {{ title?: string, body?: string, tag_name?: string }} update
 * @param {EcosystemSurface} surface
 * @returns {UpdateScoreResult}
 */
export function scoreUpdate(update, surface) {
  const text = [
    update.title ?? '',
    update.body ?? '',
    update.tag_name ?? '',
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;
  /** @type {Set<string>} */
  const matched = new Set();

  // --- Static keyword weights ---
  for (const [keyword, weight] of Object.entries(KEYWORD_WEIGHTS)) {
    if (text.includes(keyword.toLowerCase())) {
      score += weight;
      matched.add(keyword);
    }
  }

  // --- Ecosystem surface matches ---
  for (const keyword of surface.allKeywords) {
    if (text.includes(keyword)) {
      score += 2;
      matched.add(keyword);
    }
  }

  /** @type {'high' | 'medium' | 'low' | 'none'} */
  let relevance;
  if (score >= 6) {
    relevance = 'high';
  } else if (score >= 3) {
    relevance = 'medium';
  } else if (score >= 1) {
    relevance = 'low';
  } else {
    relevance = 'none';
  }

  return {
    relevance,
    affectedAreas: [...matched],
    score,
  };
}

/**
 * Classify a changelog / release-note text fragment.
 *
 * @param {string} text  Raw changelog or release body text.
 * @returns {'breaking' | 'deprecation' | 'feature' | 'fix'}
 */
export function classifyChangelogEntry(text) {
  const lower = text.toLowerCase();

  // Order matters -- check most severe first.
  const breakingPatterns = [
    'breaking',
    'breaking change',
    'removed',
    'incompatible',
    'migration required',
  ];
  if (breakingPatterns.some((p) => lower.includes(p))) {
    return 'breaking';
  }

  const deprecationPatterns = [
    'deprecated',
    'deprecate',
    'will be removed',
    'no longer supported',
  ];
  if (deprecationPatterns.some((p) => lower.includes(p))) {
    return 'deprecation';
  }

  const fixPatterns = ['fixed', 'fix', 'bug', 'patch', 'resolved', 'corrected'];
  if (fixPatterns.some((p) => lower.includes(p))) {
    return 'fix';
  }

  const featurePatterns = [
    'added',
    'new',
    'feature',
    'introducing',
    'support for',
  ];
  if (featurePatterns.some((p) => lower.includes(p))) {
    return 'feature';
  }

  // Default when nothing matches
  return 'feature';
}
