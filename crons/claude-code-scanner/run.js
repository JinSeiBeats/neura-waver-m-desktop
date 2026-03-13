#!/usr/bin/env node

import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appendFileSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');

const args = process.argv.slice(2);
const flags = {
  save: args.includes('--save'),
  report: args.includes('--report'),
  updateBranch: args.includes('--update-branch'),
  dryRun: args.includes('--dry-run'),
  json: args.includes('--json'),
};

async function main() {
  const { scanClaudeCodeUpdates } = await import('./scanner.js');

  const result = await scanClaudeCodeUpdates({
    root,
    save: flags.save,
    dryRun: flags.dryRun,
  });

  if (flags.report) {
    const { generateMarkdownSummary } = await import('./report-generator.js');
    const markdown = generateMarkdownSummary(result);
    console.log(markdown);
  }

  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
  }

  if (flags.updateBranch && result.isOutdated) {
    const { ensureTestBranch, updateTestBranch } = await import('./branch-manager.js');

    if (flags.dryRun) {
      console.log(`[dry-run] Would create/ensure branch claude-code-latest`);
      console.log(`[dry-run] Would update branch to v${result.latestVersion}`);
    } else {
      const branchResult = ensureTestBranch(root);
      if (branchResult.created) {
        console.log(`Created branch: ${branchResult.branch}`);
      } else {
        console.log(`Branch already exists: ${branchResult.branch}`);
      }

      const updateResult = updateTestBranch(root, result.latestVersion);
      if (updateResult.updated) {
        console.log(`Updated branch to v${updateResult.version}`);
      }
    }
  }

  // Set GitHub Actions outputs when running in CI
  if (process.env.GITHUB_OUTPUT) {
    const today = new Date().toISOString().slice(0, 10);
    const lines = [
      `has_updates=${result.isOutdated ? 'true' : 'false'}`,
      `latest_version=${result.latestVersion}`,
      `report_path=audit/reports/claude-code-updates/${today}.yaml`,
    ];

    for (const line of lines) {
      appendFileSync(process.env.GITHUB_OUTPUT, line + '\n', 'utf-8');
    }
  }
}

main().catch((err) => {
  console.error('Claude Code scanner failed:', err.message || err);
  process.exit(1);
});
