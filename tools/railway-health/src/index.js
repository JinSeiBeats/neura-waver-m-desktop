#!/usr/bin/env node

import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRegistry } from '../../../cli/src/registry.js'
import { parseArgs, filterRepos, c } from '../../_shared/utils.js'
import { healthCheck } from './health-check.js'
import { deployStatus } from './deploy-status.js'
import { buildCheck } from './build-check.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../../..')

const HELP = `
  @mw/railway-health - Ecosystem deployment monitoring

  Usage: mw tools railway [subcommand] [options]

  Subcommands:
    check       Health check all deployed services (default)
    deploys     Show recent deployment status
    builds      Check build logs for errors

  Options:
    --repo <name>   Filter to repos matching name
    --json          Output as JSON
    --verbose, -v   Show all details

  Environment:
    RAILWAY_API_TOKEN   Required for deploys/builds subcommands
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
      await healthCheck(repos, args)
      break
    case 'deploys':
      await deployStatus(repos, args)
      break
    case 'builds':
      await buildCheck(repos, args)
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
