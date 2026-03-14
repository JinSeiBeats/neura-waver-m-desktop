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
import { crons } from './commands/crons.js'
import { infra } from './commands/infra.js'
import { scanner } from './commands/scanner.js'
import { access } from './commands/access.js'
import { submodules } from './commands/submodules.js'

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
  crons,
  infra,
  scanner,
  access,
  submodules,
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
    crons [options]     Show cron registry across ecosystems
    infra [options]     Show infrastructure matrix across ecosystems
    scanner [cmd]       Claude Code update scanner (run, status, history, adopt, skip)
    access [cmd]        GitHub access control (check, setup, sync)
    submodules [cmd]    Sync submodule references to latest remote commits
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

  Crons subcommands:
    run <name>          Run a single cron (--save, --dry-run, --json, --repo)
    run-all             Run all active crons (--tier <tier>, --save)
    history <name>      Show run history for a cron
    hooks               Show configured hook rules

  Crons options:
    --ecosystem <name>  Filter to a specific ecosystem
    --status            Show only active vs planned counts
    --runner <type>     Filter by runner (node-cron, github-actions, external)
    --tier <type>       Filter by tier (shell, heuristic, browser, ai-assisted)

  Infra options:
    --ecosystem <name>  Show detailed view for a single ecosystem

  Scanner subcommands:
    run [--save] [--dry-run] [--json]  Scan for Claude Code updates
    status                             Show current version state
    history                            Show update history
    adopt <version>                    Mark a version as adopted
    skip <version>                     Mark a version as skipped

  Access subcommands:
    check                              Show access compliance matrix
    setup [--confirm]                  Apply branch protection (dry-run by default)
    sync [--fix]                       Check for and fix access tier drift

  Submodules subcommands:
    status                             Show sync state of all submodules
    sync <name>                        Update one submodule to remote HEAD
    sync-all                           Update all submodules to remote HEAD

  Submodules options:
    --dry-run                          Preview updates without applying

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
    mw crons
    mw crons --ecosystem finder
    mw crons --status
    mw crons run code-health --save
    mw crons run-all --tier shell
    mw crons history code-health
    mw crons hooks
    mw infra
    mw infra --ecosystem finder
    mw scanner run --save
    mw scanner status
    mw scanner adopt 1.0.28
    mw access check
    mw access setup
    mw access setup --confirm
    mw access sync
    mw submodules
    mw submodules sync finance
    mw submodules sync-all --dry-run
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
    if (process.env.DEBUG) console.error(err.stack)
    process.exit(1)
  }
}

main()
