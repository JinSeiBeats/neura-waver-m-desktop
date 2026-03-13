/**
 * @module resource-guardian
 * @description Monitors disk usage and Docker resources. Auto-prunes when disk < 20% free.
 * Tier: shell (runs system commands)
 */
import { execSync } from 'node:child_process';

const TIMEOUT_MS = 30_000;

/** Execute a command, returning stdout or null on failure. */
function tryExec(cmd) {
  try {
    return execSync(cmd, { timeout: TIMEOUT_MS, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
  } catch {
    return null;
  }
}

/** Get disk usage. Tries PowerShell (Windows), falls back to df (Linux/Mac). */
function getDiskUsage() {
  const ps = tryExec('powershell -NoProfile -Command "Get-PSDrive C | Select-Object Used,Free | ConvertTo-Json"');
  if (ps) {
    try {
      const data = JSON.parse(ps.trim());
      const usedBytes = data.Used;
      const freeBytes = data.Free;
      const totalBytes = usedBytes + freeBytes;
      return {
        totalGB: +(totalBytes / 1e9).toFixed(1),
        usedGB: +(usedBytes / 1e9).toFixed(1),
        freeGB: +(freeBytes / 1e9).toFixed(1),
        usedPercent: Math.round((usedBytes / totalBytes) * 100),
      };
    } catch { /* fall through */ }
  }

  const df = tryExec('df -B1 / 2>/dev/null | tail -1');
  if (df) {
    try {
      const parts = df.trim().split(/\s+/);
      const total = parseInt(parts[1], 10);
      const used = parseInt(parts[2], 10);
      const free = parseInt(parts[3], 10);
      return {
        totalGB: +(total / 1e9).toFixed(1),
        usedGB: +(used / 1e9).toFixed(1),
        freeGB: +(free / 1e9).toFixed(1),
        usedPercent: Math.round((used / total) * 100),
      };
    } catch { /* fall through */ }
  }

  return null;
}

/** Get Docker resource usage if available. */
function getDockerUsage() {
  const raw = tryExec('docker system df --format "{{json .}}"');
  if (!raw) return { available: false };

  try {
    const lines = raw.trim().split('\n').filter(Boolean);
    const parsed = lines.map(l => JSON.parse(l));

    const find = (type) => parsed.find(p => p.Type === type) || {};
    return {
      available: true,
      images: { total: find('Images').TotalCount, size: find('Images').Size, reclaimable: find('Images').Reclaimable },
      containers: { total: find('Containers').TotalCount, size: find('Containers').Size, reclaimable: find('Containers').Reclaimable },
      volumes: { total: find('Build Cache').TotalCount || find('Volumes')?.TotalCount, size: find('Volumes')?.Size },
    };
  } catch {
    return { available: true, parseError: true };
  }
}

/** Auto-prune Docker images older than 72h. */
function autoPrune(dryRun) {
  if (dryRun) {
    return { pruned: false, output: '[dry-run] Would run: docker image prune -f --filter "until=72h"' };
  }
  const result = tryExec('docker image prune -f --filter "until=72h"');
  return { pruned: result !== null, output: result?.trim() || 'prune failed' };
}

/** @type {import('../shared/cron-module.js').CronModule} */
export default {
  name: 'resource-guardian',
  schedule: '*/30 * * * *',
  tier: 'shell',
  requires: [],

  async run(ctx) {
    const { log, flags } = ctx;

    // Disk check
    const disk = getDiskUsage();
    if (disk) {
      log(`Disk: ${disk.usedGB}/${disk.totalGB} GB (${disk.usedPercent}% used, ${disk.freeGB} GB free)`);
    } else {
      log('Disk: unable to determine usage');
    }

    // Docker check
    const docker = getDockerUsage();
    if (docker.available) {
      log(`Docker: ${docker.images?.total || '?'} images, ${docker.containers?.total || '?'} containers`);
    } else {
      log('Docker: not available');
    }

    // Auto-prune if disk < 20% free and Docker is available
    let pruneResult = null;
    const freePercent = disk ? (100 - disk.usedPercent) : 100;
    if (freePercent < 20 && docker.available) {
      log('Disk below 20% free — triggering Docker prune');
      pruneResult = autoPrune(flags.dryRun);
    }

    const severity = freePercent < 10 ? 'critical' : freePercent < 20 ? 'warning' : 'ok';
    const summary = disk
      ? `Disk ${disk.usedPercent}% used (${disk.freeGB} GB free), Docker ${docker.available ? 'available' : 'unavailable'}`
      : 'Unable to determine disk usage';

    return {
      success: severity !== 'critical',
      summary,
      severity,
      data: {
        disk,
        docker,
        prune: pruneResult,
      },
    };
  },
};
