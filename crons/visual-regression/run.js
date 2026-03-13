#!/usr/bin/env node

/**
 * CLI entry point for the visual-regression cron.
 *
 * Usage:
 *   node crons/visual-regression/run.js [--save] [--dry-run] [--json] [--repo <name>]
 *
 * Environment:
 *   DEVTOOLS_URL  - devtools-manager base URL (default: http://localhost:3050)
 */

import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCron } from '../shared/cron-module.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');
const args = process.argv.slice(2);
const flags = {
  save: args.includes('--save'),
  dryRun: args.includes('--dry-run'),
  json: args.includes('--json'),
  repo: getArgValue(args, '--repo'),
};

/**
 * Extract a flag value from the argument list.
 *
 * @param {string[]} args - CLI arguments
 * @param {string} flag   - Flag name (e.g., '--repo')
 * @returns {string|null}
 */
function getArgValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
}

runCron(root, 'visual-regression', flags)
  .then(result => {
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exit(1);
  })
  .catch(err => { console.error(err.message); process.exit(1); });
