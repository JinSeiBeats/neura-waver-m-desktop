/**
 * @module ecosystem-iterator
 * @description Loads ecosystem repos from ecosystem.json and provides
 * iteration utilities for cron modules that need to scan across repos.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * @typedef {Object} RepoInfo
 * @property {string} name        - Repository directory name
 * @property {string} ecosystem   - Ecosystem key (finder, odyn, etc.)
 * @property {string} type        - Repo type (monorepo, starter, standalone, etc.)
 * @property {string} diskPath    - Absolute path on disk
 * @property {string[]} stack     - Technology stack entries
 * @property {boolean} hasClaude  - Whether repo has Claude config
 * @property {Object|null} infrastructure - Infrastructure metadata if present
 */

/**
 * @typedef {Object} RepoFilter
 * @property {string} [ecosystem] - Filter to specific ecosystem
 * @property {string} [type]      - Filter to repo type (starter, monorepo, etc.)
 * @property {string} [hasFeature] - Filter to repos with a specific feature/stack entry
 */

/**
 * Load and filter ecosystem repos that exist on disk.
 *
 * @param {string} root          - Absolute path to master-weaver-master repo root
 * @param {RepoFilter} [filter]  - Optional filter criteria
 * @returns {RepoInfo[]}
 */
export function loadEcosystemRepos(root, filter) {
  const registryPath = join(root, 'ecosystem.json');

  if (!existsSync(registryPath)) {
    throw new Error(`ecosystem.json not found at ${registryPath}`);
  }

  const registry = JSON.parse(readFileSync(registryPath, 'utf-8'));
  const basePath = resolve(root, registry.basePath || '..');

  /** @type {RepoInfo[]} */
  const repos = [];

  for (const [ecoKey, ecosystem] of Object.entries(registry.ecosystems || {})) {
    if (filter?.ecosystem && filter.ecosystem !== ecoKey) {
      continue;
    }

    for (const [repoName, repoMeta] of Object.entries(ecosystem.repos || {})) {
      if (filter?.type && repoMeta.type !== filter.type) {
        continue;
      }

      if (filter?.hasFeature) {
        const stack = repoMeta.stack || [];
        const features = repoMeta.customFeatures || [];
        const allFeatures = [...stack, ...features];
        if (!allFeatures.includes(filter.hasFeature)) {
          continue;
        }
      }

      const diskPath = join(basePath, repoName);

      if (!existsSync(diskPath)) {
        continue;
      }

      repos.push({
        name: repoName,
        ecosystem: ecoKey,
        type: repoMeta.type,
        diskPath,
        stack: repoMeta.stack || [],
        hasClaude: repoMeta.hasClaude || false,
        infrastructure: repoMeta.infrastructure || null,
      });
    }
  }

  return repos;
}

/**
 * Iterate over ecosystem repos, running an async function for each.
 * Results are collected in a Map keyed by repo name.
 *
 * @template T
 * @param {string} root          - Absolute path to master-weaver-master repo root
 * @param {RepoFilter|null} filter - Optional filter criteria
 * @param {(repo: RepoInfo) => Promise<T>} fn - Async function to run per repo
 * @returns {Promise<Map<string, T>>}
 */
export async function forEachRepo(root, filter, fn) {
  const repos = loadEcosystemRepos(root, filter || undefined);

  /** @type {Map<string, T>} */
  const results = new Map();

  for (const repo of repos) {
    try {
      const result = await fn(repo);
      results.set(repo.name, result);
    } catch (err) {
      results.set(repo.name, /** @type {T} */ ({
        error: true,
        message: err instanceof Error ? err.message : String(err),
      }));
    }
  }

  return results;
}
