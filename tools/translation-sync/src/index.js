#!/usr/bin/env node

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRegistry } from '../../../cli/src/registry.js'
import { parseArgs, filterRepos, c } from '../../_shared/utils.js'
import { checkTranslations } from './check.js'
import { crossCheck } from './cross-check.js'
import { syncTranslations } from './sync.js'
import { fixTranslations } from './fix.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../../..')

const HELP = `
  @mw/translation-sync - Cross-ecosystem i18n synchronization

  Usage: mw tools translation [subcommand] [options]

  Subcommands:
    check        Check translation completeness per repo (default)
    cross-check  Compare translations across apps in a monorepo
    sync         Sync shared sections between apps (requires --apply)
    fix          Add missing keys with empty values (requires --apply)

  Options:
    --repo <name>   Filter to repos matching name
    --json          Output as JSON
    --verbose, -v   Show all details (list every missing key)
    --apply         Actually write changes (sync/fix subcommands)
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

  const sub = args.subcommand || 'check'

  switch (sub) {
    case 'check':
      await checkTranslations(repos, args)
      break
    case 'cross-check':
      await crossCheck(repos, args)
      break
    case 'sync':
      await syncTranslations(repos, args)
      break
    case 'fix':
      await fixTranslations(repos, args)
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
