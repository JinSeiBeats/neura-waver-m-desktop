#!/usr/bin/env node

/**
 * CLI entry point for the ecosystem-scorecard cron.
 *
 * Usage:
 *   node crons/ecosystem-scorecard/run.js [--save] [--dry-run] [--json]
 *
 * This cron aggregates state from all other cron modules and optionally
 * invokes Claude CLI for an AI-synthesized health report.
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

runCron(root, 'ecosystem-scorecard', flags)
  .then(result => {
    if (flags.json) console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exit(1);
  })
  .catch(err => { console.error(err.message); process.exit(1); });
