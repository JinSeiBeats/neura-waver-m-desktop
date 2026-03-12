#!/usr/bin/env node

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { status } from './commands/status.js'
import { audit } from './commands/audit.js'
import { problems } from './commands/problems.js'
import { sync } from './commands/sync.js'
import { setup } from './commands/setup.js'
import { upgrade } from './commands/upgrade.js'
import { diff } from './commands/diff.js'
import { publish } from './commands/publish.js'
import { tools } from './commands/tools.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../..')

const [,, command, ...args] = process.argv

const commands = {
  status,
  audit,
  problems,
  sync,
  setup,
  upgrade,
  diff,
  publish,
  tools,
  help: () => printHelp(),
}

function printHelp() {
  console.log(`
  mw - Master Weaver Ecosystem CLI

  Usage: mw <command> [options]

  Commands:
    status              Show ecosystem overview (repos, health, features)
    audit [options]     Run auditors across ecosystem repos
    problems [options]  List/manage tracked problems
    sync [target]       Sync Claude Code config templates to repos
    setup <ecosystem>   Set up Claude Code local configs for a repo
    upgrade [options]   Bump @mw/* versions across consuming repos
    diff [options]      Show shared code divergence (master vs repo)
    publish [options]   Publish changed @mw/* packages to registry
    tools <tool>        Run operational tools (check-deps, db, railway, translation)
    help                Show this help message

  Audit options:
    --repo <name>       Audit a single repo (e.g. --repo finder)
    --type <auditor>    Run a single auditor (e.g. --type dep-freshness)
    --format <fmt>      Output format: table (default), json, markdown
    --save              Save findings to audit/problems/ as YAML

  Problems options:
    --repo <name>       Filter by ecosystem
    --severity <level>  Filter by severity (critical, high, medium, low)

  Sync targets:
    hooks, skills, rules, agents, config, settings, all (default: all)

  Sync options:
    --repo <name>       Sync to a single repo
    --dry-run           Preview changes without writing
    --diff              Show diffs between current and rendered
    --force             Overwrite files even if locally modified
    --init <repo>       Initialize .claude-sync.json for a repo

  Setup options:
    --repo <name>       Target a specific repo
    --dry-run           Preview what would be copied
    --force             Overwrite existing files

  Upgrade options:
    --package <name>    Filter to single package (e.g. @mw/openmailer-core)
    --version <ver>     Target version (e.g. 1.1.0), default: read from master
    --dry-run           Preview changes without writing

  Diff options:
    --repo <name>       Filter to repos matching name
    --verbose, -v       Show all files including identical ones

  Examples:
    mw status
    mw audit
    mw audit --repo finder --type dep-freshness
    mw problems --severity high
    mw sync --dry-run
    mw sync hooks --repo finder
    mw sync --init master-weaver-finder
    mw sync --repo finder --diff
    mw setup finder
    mw setup odyn --repo master-weaver-ODYN
    mw upgrade --dry-run
    mw upgrade --package @mw/shared-lib --version 1.1.0
    mw diff
    mw diff --repo finder -v
    mw publish --dry-run
    mw publish --all
    mw publish --package @mw/shared-lib
    mw tools check-deps
    mw tools db status --repo finder
    mw tools railway check
    mw tools translation check --verbose
`)
}

async function main() {
  if (!command || command === 'help' || command === '--help') {
    printHelp()
    process.exit(0)
  }

  const handler = commands[command]
  if (!handler) {
    console.error(`Unknown command: ${command}`)
    console.error(`Run "mw help" for available commands.`)
    process.exit(1)
  }

  try {
    await handler(ROOT, args)
  } catch (err) {
    console.error(`Error: ${err.message}`)
    process.exit(1)
  }
}

main()
