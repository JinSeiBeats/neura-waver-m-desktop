#!/usr/bin/env node

/**
 * CLI entry point for the resource-guardian cron.
 *
 * Usage:
 *   node crons/resource-guardian/run.js [--save] [--dry-run] [--json] [--repo <name>]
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

function getArgValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
}

runCron(root, 'resource-guardian', flags)
  .then(result => {
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exit(1);
  })
  .catch(err => { console.error(err.message); process.exit(1); });
