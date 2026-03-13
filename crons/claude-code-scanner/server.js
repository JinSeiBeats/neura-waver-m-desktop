#!/usr/bin/env node

/**
 * @fileoverview Lightweight Express-like HTTP server for the Claude Code scanner.
 * Runs a daily cron schedule and exposes a health endpoint + manual trigger.
 *
 * Uses only Node.js built-ins (http module) to avoid requiring Express in the
 * scanner container.
 */

import { createServer } from 'node:http';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanClaudeCodeUpdates } from './scanner.js';
import { generateMarkdownSummary } from './report-generator.js';
import { loadState } from './version-tracker.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');
const PORT = parseInt(process.env.PORT || '3060', 10);
const SCAN_SCHEDULE = process.env.SCAN_SCHEDULE || '0 7 * * *';

let lastScanResult = null;
let isScanning = false;
const startedAt = new Date().toISOString();

/**
 * Run a scan and store the result.
 */
async function runScan() {
  if (isScanning) {
    console.log('[server] Scan already in progress, skipping.');
    return;
  }

  isScanning = true;
  console.log(`[server] Starting scan at ${new Date().toISOString()}`);

  try {
    lastScanResult = await scanClaudeCodeUpdates({ root: ROOT, save: true });
    console.log(`[server] Scan complete. Latest: v${lastScanResult.latestVersion}`);
  } catch (err) {
    console.error(`[server] Scan failed: ${err.message}`);
  } finally {
    isScanning = false;
  }
}

/**
 * Simple cron parser — checks if current time matches the schedule.
 * Only supports "M H D Mo DoW" format (no ranges/steps beyond simple values).
 */
function matchesCron(schedule) {
  const parts = schedule.split(/\s+/);
  if (parts.length !== 5) return false;

  const now = new Date();
  const fields = [
    now.getMinutes(),
    now.getHours(),
    now.getDate(),
    now.getMonth() + 1,
    now.getDay(),
  ];

  return parts.every((part, i) => {
    if (part === '*') return true;
    return parseInt(part, 10) === fields[i];
  });
}

// Check schedule every minute
setInterval(() => {
  if (matchesCron(SCAN_SCHEDULE)) {
    runScan();
  }
}, 60_000);

// HTTP server
const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === '/health') {
    const state = loadState(ROOT);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      uptime: process.uptime(),
      startedAt,
      lastScanned: state.lastScanned,
      isScanning,
      schedule: SCAN_SCHEDULE,
    }));
    return;
  }

  if (url.pathname === '/scan' && req.method === 'POST') {
    if (isScanning) {
      res.writeHead(409, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Scan already in progress' }));
      return;
    }

    // Run scan async, respond immediately
    runScan();
    res.writeHead(202, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Scan started' }));
    return;
  }

  if (url.pathname === '/status') {
    const state = loadState(ROOT);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      installedVersion: state.installedVersion,
      latestKnownVersion: state.latestKnownVersion,
      lastScanned: state.lastScanned,
      testBranchStatus: state.testBranchStatus,
      historyCount: state.history.length,
    }));
    return;
  }

  if (url.pathname === '/report' && lastScanResult) {
    res.writeHead(200, { 'Content-Type': 'text/markdown' });
    res.end(generateMarkdownSummary(lastScanResult));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found', routes: ['/health', '/scan (POST)', '/status', '/report'] }));
});

server.listen(PORT, () => {
  console.log(`[server] Claude Code scanner listening on port ${PORT}`);
  console.log(`[server] Schedule: ${SCAN_SCHEDULE}`);
  console.log(`[server] Root: ${ROOT}`);
});

// Graceful shutdown
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`[server] Received ${signal}, shutting down...`);
    server.close(() => process.exit(0));
  });
}
