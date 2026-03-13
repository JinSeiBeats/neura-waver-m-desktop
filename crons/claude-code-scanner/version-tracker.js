/**
 * @module version-tracker
 * @description Persistent state management for the Claude Code update scanner.
 * State is stored as YAML in audit/reports/claude-code-updates/version-state.yaml.
 *
 * All functions accept a `root` parameter (absolute path to the master-weaver-master repo)
 * so the module remains pure and testable without implicit cwd assumptions.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';

/** @type {string} Relative path from repo root to state file */
const STATE_DIR = 'audit/reports/claude-code-updates';
const STATE_FILE = 'version-state.yaml';

/**
 * @typedef {'pending' | 'tested' | 'merged' | 'rejected'} TestBranchStatus
 */

/**
 * @typedef {'new' | 'testing' | 'adopted' | 'skipped'} VersionStatus
 */

/**
 * @typedef {Object} HistoryEntry
 * @property {string} version   - Semver version string
 * @property {string} firstSeen - ISO date (YYYY-MM-DD) when version was first detected
 * @property {VersionStatus} status - Current status of this version
 */

/**
 * @typedef {Object} ScannerState
 * @property {string | null}          lastScanned         - ISO timestamp of last scan
 * @property {string}                 installedVersion    - Currently installed Claude Code version
 * @property {string | null}          latestKnownVersion  - Latest version found upstream
 * @property {string | null}          lastReportedVersion - Version included in last generated report
 * @property {string | null}          testBranchVersion   - Version deployed to test branch
 * @property {TestBranchStatus|null}  testBranchStatus    - Status of the test branch
 * @property {HistoryEntry[]}         history             - Ordered list of version encounters
 */

/**
 * Returns a fresh default state object.
 * @returns {ScannerState}
 */
function defaultState() {
  return {
    lastScanned: null,
    installedVersion: 'unknown',
    latestKnownVersion: null,
    lastReportedVersion: null,
    testBranchVersion: null,
    testBranchStatus: null,
    history: [],
  };
}

/**
 * Resolve the absolute path to the state directory.
 * @param {string} root - Absolute path to repo root
 * @returns {string}
 */
function stateDir(root) {
  return join(root, STATE_DIR);
}

/**
 * Resolve the absolute path to the state file.
 * @param {string} root - Absolute path to repo root
 * @returns {string}
 */
function statePath(root) {
  return join(root, STATE_DIR, STATE_FILE);
}

/**
 * Load scanner state from disk.
 * If the file does not exist, returns a fresh default state and ensures the
 * parent directory is created so subsequent writes succeed.
 *
 * @param {string} root - Absolute path to repo root
 * @returns {ScannerState}
 */
export function loadState(root) {
  const dir = stateDir(root);
  const file = statePath(root);

  // Ensure directory exists for future writes even on first load
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  if (!existsSync(file)) {
    return defaultState();
  }

  const raw = readFileSync(file, 'utf-8');
  const parsed = yaml.load(raw);

  if (!parsed || typeof parsed !== 'object') {
    return defaultState();
  }

  // Merge with defaults so any newly added fields are present
  return { ...defaultState(), ...parsed };
}

/**
 * Persist scanner state to disk.
 * Automatically sets `lastScanned` to the current ISO timestamp before writing.
 *
 * @param {string} root  - Absolute path to repo root
 * @param {ScannerState} state - State object to persist
 */
export function saveState(root, state) {
  const dir = stateDir(root);
  const file = statePath(root);

  mkdirSync(dir, { recursive: true });

  state.lastScanned = new Date().toISOString();

  const content = yaml.dump(state, {
    lineWidth: 120,
    noRefs: true,
    sortKeys: false,
  });

  writeFileSync(file, content, 'utf-8');
}

/**
 * Determine whether a new version exists that has not yet been reported.
 *
 * Returns `true` when:
 * - `lastReportedVersion` is null (never reported before), or
 * - `latestVersion` differs from `lastReportedVersion`
 *
 * @param {ScannerState} state         - Current scanner state
 * @param {string}       latestVersion - Upstream latest version string
 * @returns {boolean}
 */
export function hasNewVersions(state, latestVersion) {
  if (state.lastReportedVersion === null || state.lastReportedVersion === undefined) {
    return true;
  }
  return state.lastReportedVersion !== latestVersion;
}

/**
 * Update (or create) a version entry in the state history and persist to disk.
 *
 * If the version already exists in history, its status is updated in place.
 * Otherwise a new entry is appended with today's date as `firstSeen`.
 *
 * @param {string}        root    - Absolute path to repo root
 * @param {string}        version - Semver version string
 * @param {VersionStatus} status  - New status for this version
 */
export function markVersion(root, version, status) {
  const state = loadState(root);
  const existing = state.history.find((h) => h.version === version);

  if (existing) {
    existing.status = status;
  } else {
    state.history.push({
      version,
      firstSeen: new Date().toISOString().split('T')[0],
      status,
    });
  }

  saveState(root, state);
}
