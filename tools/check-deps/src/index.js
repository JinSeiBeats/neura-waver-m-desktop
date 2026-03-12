#!/usr/bin/env node

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRegistry } from '../../../cli/src/registry.js'
import { parseArgs, filterRepos, header, c } from '../../_shared/utils.js'
import { checkOutdated } from './check-outdated.js'
import { checkAlignment } from './check-alignment.js'
import { checkWorkspace } from './check-workspace.js'
import { fixDeps } from './fix.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../../..')

const HELP = `
  @mw/check-deps - Cross-ecosystem dependency checking

  Usage: mw tools check-deps [subcommand] [options]

  Subcommands:
    check       Check for outdated deps across all repos (default)
    align       Check version alignment across ecosystem
    workspace   Validate workspace:* refs and undeclared imports
    fix         Fix version misalignments (requires --apply)

  Options:
    --repo <name>   Filter to repos matching name
    --json          Output as JSON
    --verbose, -v   Show all details
    --apply         Actually write changes (fix subcommand)
    --dry-run       Preview changes without writing (default for fix)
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
      await checkOutdated(repos, args)
      break
    case 'align':
      await checkAlignment(repos, registry, args)
      break
    case 'workspace':
      await checkWorkspace(repos, args)
      break
    case 'fix':
      await fixDeps(repos, registry, args)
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
