#!/usr/bin/env node

/**
 * CLI entry point for the bundle-tracker cron.
 *
 * Usage:
 *   node crons/bundle-tracker/run.js [--save] [--dry-run] [--json] [--repo <name>]
 */

import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCron } from '../shared/cron-module.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');
const args = process.argv.slice(2);

/** @param {string[]} a @param {string} flag @returns {string|null} */
function getArgValue(a, flag) {
  const idx = a.indexOf(flag);
  return idx !== -1 && idx + 1 < a.length ? a[idx + 1] : null;
}

const flags = {
  save: args.includes('--save'),
  dryRun: args.includes('--dry-run'),
  json: args.includes('--json'),
  repo: getArgValue(args, '--repo'),
};

runCron(root, 'bundle-tracker', flags)
  .then((result) => {
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exit(1);
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
