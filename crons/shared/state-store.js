/**
 * @module state-store
 * @description Generic persistent state management for cron modules.
 * Generalizes the version-tracker.js pattern into a reusable store.
 * State is stored as YAML in `audit/reports/{cronName}/state.yaml`.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';

/**
 * @typedef {Object} StateStore
 * @property {() => Object} load - Load current state, merged with defaults
 * @property {(state: Object) => void} save - Persist state (auto-sets lastRun)
 * @property {(limit?: number) => Object[]} getHistory - Get recent history entries
 * @property {(entry: Object, maxEntries?: number) => void} pushHistory - Append to history and save
 */

/**
 * Default state skeleton. Every cron state starts with these fields;
 * cron-specific fields are merged on top during load.
 * @returns {Object}
 */
function defaultState() {
  return {
    lastRun: null,
    history: [],
  };
}

/**
 * Create a state store scoped to a specific cron module.
 *
 * @param {string} root     - Absolute path to master-weaver-master repo root
 * @param {string} cronName - Cron identifier (used as subdirectory name)
 * @returns {StateStore}
 */
export function createStateStore(root, cronName) {
  const dir = join(root, 'audit', 'reports', cronName);
  const filePath = join(dir, 'state.yaml');

  /** @type {StateStore} */
  const store = {
    load() {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }

      if (!existsSync(filePath)) {
        return { ...defaultState() };
      }

      const raw = readFileSync(filePath, 'utf-8');
      const parsed = yaml.load(raw);

      if (!parsed || typeof parsed !== 'object') {
        return { ...defaultState() };
      }

      return { ...defaultState(), ...parsed };
    },

    save(state) {
      mkdirSync(dir, { recursive: true });

      state.lastRun = new Date().toISOString();

      const content = yaml.dump(state, {
        lineWidth: 120,
        noRefs: true,
        sortKeys: false,
      });

      writeFileSync(filePath, content, 'utf-8');
    },

    getHistory(limit = 10) {
      const state = store.load();
      const history = Array.isArray(state.history) ? state.history : [];
      return history.slice(-limit);
    },

    pushHistory(entry, maxEntries = 30) {
      const state = store.load();

      if (!Array.isArray(state.history)) {
        state.history = [];
      }

      state.history.push({
        ...entry,
        timestamp: entry.timestamp || new Date().toISOString(),
      });

      // Trim to max entries, keeping the most recent
      if (state.history.length > maxEntries) {
        state.history = state.history.slice(-maxEntries);
      }

      store.save(state);
    },
  };

  return store;
}
