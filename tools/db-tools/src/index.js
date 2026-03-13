#!/usr/bin/env node

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRegistry } from '../../../cli/src/registry.js'
import { parseArgs, filterRepos, c } from '../../_shared/utils.js'
import { migrateStatus } from './migrate-status.js'
import { schemaCompare } from './schema-compare.js'
import { backup } from './backup.js'
import { validate } from './validate.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../../..')

const HELP = `
  @mw/db-tools - Cross-ecosystem database utilities

  Usage: mw tools db [subcommand] [options]

  Subcommands:
    status      Show migration status for all apps (default)
    compare     Compare schemas across apps in a monorepo
    backup      Backup SQLite databases
    validate    Validate drizzle configs and schemas

  Options:
    --repo <name>   Filter to repos matching name
    --json          Output as JSON
    --verbose, -v   Show all details
    --apply         Actually write changes (backup subcommand)
`

async function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.rest.includes('--help') || args.rest.includes('-h')) {
    console.log(HELP)
    process.exit(0)
  }

  const registry = loadRegistry(ROOT)
  const repos = filterRepos(registry.repos, args.repo)

  if (repos.length === 0) {
    console.log(`  ${c.yellow}No repos found${args.repo ? ` matching "${args.repo}"` : ''}.${c.reset}`)
    process.exit(0)
  }

  const sub = args.subcommand || 'status'

  switch (sub) {
    case 'status':
      await migrateStatus(repos, args)
      break
    case 'compare':
      await schemaCompare(repos, args)
      break
    case 'backup':
      await backup(repos, args)
      break
    case 'validate':
      await validate(repos, args)
      break
    default:
      console.error(`  Unknown subcommand: ${sub}`)
      console.log(HELP)
      process.exit(1)
  }
}

main().catch(err => {
  console.error(`  ${c.red}Error: ${err.message}${c.reset}`)
  process.exit(1)
})
