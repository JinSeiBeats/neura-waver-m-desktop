/**
 * @module backup-verification
 * @description Finds SQLite *.db files across ecosystem repos, creates timestamped backups,
 * runs PRAGMA integrity_check via sqlite3 CLI, and cleans backups older than 7 days.
 * Tier: shell (runs sqlite3 CLI and file operations)
 */

import { execSync } from 'node:child_process';
import {
  existsSync, mkdirSync, copyFileSync, readdirSync,
  statSync, unlinkSync,
} from 'node:fs';
import { join, basename } from 'node:path';

const TIMEOUT_MS = 30_000;
const BACKUP_RETENTION_DAYS = 7;
const RETENTION_MS = BACKUP_RETENTION_DAYS * 24 * 60 * 60 * 1000;

/**
 * Check if sqlite3 CLI is available.
 * @returns {boolean}
 */
function hasSqlite3() {
  try {
    execSync('sqlite3 --version', { stdio: 'pipe', timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Find all .db files under a repo's data/ directory.
 *
 * @param {string} repoPath - Absolute path to the repo
 * @returns {string[]} Absolute paths to .db files
 */
function findDatabases(repoPath) {
  const dataDir = join(repoPath, 'data');
  if (!existsSync(dataDir)) return [];

  /** @type {string[]} */
  const results = [];

  try {
    const entries = readdirSync(dataDir, { recursive: true, withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (!entry.name.endsWith('.db')) continue;

      // entry.parentPath available in Node 20+, fallback to entry.path
      const parent = entry.parentPath || entry.path || dataDir;
      results.push(join(parent, entry.name));
    }
  } catch {
    // data/ directory unreadable
  }

  return results;
}

/**
 * Run PRAGMA integrity_check on a database file.
 *
 * @param {string} dbPath - Absolute path to the .db file
 * @returns {{ ok: boolean, output: string }}
 */
function integrityCheck(dbPath) {
  try {
    const output = execSync(`sqlite3 "${dbPath}" "PRAGMA integrity_check"`, {
      timeout: TIMEOUT_MS,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const trimmed = output.trim();
    return { ok: trimmed === 'ok', output: trimmed };
  } catch (err) {
    return { ok: false, output: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Clean backup files older than the retention period.
 *
 * @param {string} backupDir - Absolute path to the backup directory
 * @returns {number} Number of files removed
 */
function cleanOldBackups(backupDir) {
  if (!existsSync(backupDir)) return 0;

  const now = Date.now();
  let removed = 0;

  try {
    const files = readdirSync(backupDir);
    for (const file of files) {
      if (!file.endsWith('.db')) continue;
      const filePath = join(backupDir, file);
      try {
        const stats = statSync(filePath);
        if (now - stats.mtimeMs > RETENTION_MS) {
          unlinkSync(filePath);
          removed++;
        }
      } catch {
        // Skip unreadable files
      }
    }
  } catch {
    // Backup dir unreadable
  }

  return removed;
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'backup-verification',
  schedule: '0 2 * * *',
  tier: 'shell',

  async run(ctx) {
    const { repos, log } = ctx;
    const sqlite3Available = hasSqlite3();

    if (!sqlite3Available) {
      log('sqlite3 CLI not found -- will copy files but skip integrity checks');
    }

    /** @type {Array<{repo: string, db: string, backed: boolean, integrity: string|null, cleaned: number}>} */
    const findings = [];
    let totalDbs = 0;
    let totalFailed = 0;

    for (const repo of repos) {
      const databases = findDatabases(repo.diskPath);
      if (databases.length === 0) continue;

      const backupDir = join(repo.diskPath, 'data', 'backups');
      mkdirSync(backupDir, { recursive: true });

      // Clean old backups first
      const cleaned = cleanOldBackups(backupDir);

      for (const dbPath of databases) {
        totalDbs++;
        const dbName = basename(dbPath, '.db');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const backupPath = join(backupDir, `${dbName}-${timestamp}.db`);

        // Copy the database
        let backed = false;
        try {
          copyFileSync(dbPath, backupPath);
          backed = true;
        } catch (err) {
          log(`Failed to backup ${dbPath}: ${err instanceof Error ? err.message : String(err)}`);
        }

        // Integrity check
        let integrity = null;
        if (sqlite3Available && backed) {
          const check = integrityCheck(backupPath);
          integrity = check.ok ? 'ok' : check.output;
          if (!check.ok) totalFailed++;
        }

        findings.push({
          repo: repo.name,
          db: dbName,
          backed,
          integrity,
          cleaned,
        });

        log(`${repo.name}/${dbName}: backup=${backed}, integrity=${integrity || 'skipped'}`);
      }
    }

    const severity = totalFailed > 0 ? 'critical' : totalDbs === 0 ? 'ok' : 'ok';
    const summary = `${totalDbs} databases found, ${totalFailed} failed integrity checks`;

    return {
      success: totalFailed === 0,
      summary,
      severity,
      data: {
        totalDatabases: totalDbs,
        failedIntegrity: totalFailed,
        sqlite3Available,
      },
      findings: findings.map(f => ({
        severity: f.integrity && f.integrity !== 'ok' ? 'critical' : 'ok',
        message: `[${f.repo}] ${f.db}: backup=${f.backed}, integrity=${f.integrity || 'skipped'}`,
      })),
    };
  },
};
