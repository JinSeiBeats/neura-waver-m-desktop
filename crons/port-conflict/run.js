#!/usr/bin/env node

/**
 * CLI entry point for the port-conflict cron.
 *
 * Usage:
 *   node crons/port-conflict/run.js [--save] [--dry-run] [--json]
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
};

runCron(root, 'port-conflict', flags)
  .then(result => {
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exit(1);
  })
  .catch(err => { console.error(err.message); process.exit(1); });
