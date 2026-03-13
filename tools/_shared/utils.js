import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

// ANSI colors
export const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
}

/**
 * Get the master-weaver-master root directory.
 */
export function getMasterRoot(importMetaUrl) {
  const __dirname = dirname(fileURLToPath(importMetaUrl))
  return resolve(__dirname, '../..')
}

/**
 * Parse CLI args for common flags.
 * Returns { repo, dryRun, apply, json, verbose, subcommand, rest }
 */
export function parseArgs(args) {
  const result = {
    repo: null,
    dryRun: false,
    apply: false,
    json: false,
    verbose: false,
    subcommand: null,
    rest: [],
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--repo' && i + 1 < args.length) {
      result.repo = args[++i]
    } else if (arg === '--dry-run') {
      result.dryRun = true
    } else if (arg === '--apply') {
      result.apply = true
    } else if (arg === '--json') {
      result.json = true
    } else if (arg === '--verbose' || arg === '-v') {
      result.verbose = true
    } else if (!arg.startsWith('--') && !result.subcommand) {
      result.subcommand = arg
    } else {
      result.rest.push(arg)
    }
  }

  return result
}

/**
 * Filter repos from registry by name substring match.
 */
export function filterRepos(repos, repoFilter) {
  if (!repoFilter) return repos.filter(r => r.exists && r.ecosystem !== 'reference')
  return repos.filter(r =>
    r.exists &&
    r.ecosystem !== 'reference' &&
    (r.name.includes(repoFilter) || r.ecosystem === repoFilter)
  )
}

/**
 * Print a section header.
 */
export function header(text) {
  console.log(`\n  ${c.bold}${text}${c.reset}`)
  console.log(`  ${'─'.repeat(60)}`)
}

/**
 * Print a severity-colored label.
 */
export function severityColor(severity) {
  switch (severity) {
    case 'critical': return c.red + c.bold
    case 'high': return c.red
    case 'medium': return c.yellow
    case 'low': return c.blue
    case 'info': return c.gray
    default: return c.reset
  }
}

/**
 * Print a summary table of counts.
 */
export function printSummary(label, counts) {
  console.log(`\n  ${c.bold}${label}${c.reset}`)
  for (const [key, value] of Object.entries(counts)) {
    const color = value > 0 ? c.yellow : c.green
    console.log(`    ${key}: ${color}${value}${c.reset}`)
  }
}

/**
 * Safe JSON output for --json mode.
 */
export function jsonOutput(data) {
  console.log(JSON.stringify(data, null, 2))
}
