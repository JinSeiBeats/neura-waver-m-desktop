import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import yaml from 'js-yaml'
import { getArgValue } from '../lib/args.js'

/**
 * mw crons - Show cron registry + run/manage crons
 */
export async function crons(root, args) {
  const registryPath = resolve(root, 'crons/registry.yaml')

  if (!existsSync(registryPath)) {
    console.error('Error: crons/registry.yaml not found.')
    console.error('Expected at:', registryPath)
    process.exit(1)
  }

  // Subcommand routing
  const subcommand = args[0]
  if (subcommand === 'run') return handleRun(root, args.slice(1))
  if (subcommand === 'run-all') return handleRunAll(root, args.slice(1))
  if (subcommand === 'history') return handleHistory(root, args.slice(1))
  if (subcommand === 'hooks') return handleHooks(root, args.slice(1))

  const raw = yaml.load(readFileSync(registryPath, 'utf-8'))
  if (!raw || typeof raw !== 'object') {
    console.error('Error: crons/registry.yaml is empty or malformed.')
    process.exit(1)
  }
  const ecosystemFilter = getArgValue(args, '--ecosystem')
  const statusOnly = args.includes('--status')
  const runnerFilter = getArgValue(args, '--runner')
  const showHelp = args.includes('--help') || args.includes('-h')

  if (showHelp) {
    printCronsHelp()
    return
  }

  const universalCrons = raw.universal || []
  const ecosystemCrons = raw.ecosystems || {}

  if (statusOnly) {
    printStatusSummary(universalCrons, ecosystemCrons, ecosystemFilter)
    return
  }

  console.log()
  console.log('  Master Weaver Cron Registry')
  console.log('  ' + '='.repeat(60))
  console.log(`  Last updated: ${raw.lastUpdated || 'unknown'}`)
  console.log()

  // Universal crons (shown unless filtering to a specific ecosystem that excludes them)
  if (!ecosystemFilter || ecosystemFilter === 'universal') {
    printSection('UNIVERSAL (all ecosystems)', universalCrons, runnerFilter)
  } else {
    // When filtering by ecosystem, still show universal crons since they apply
    printSection(`UNIVERSAL (included in ${ecosystemFilter})`, universalCrons, runnerFilter)
  }

  // Per-ecosystem crons
  if (ecosystemFilter && ecosystemFilter !== 'universal') {
    // Show only the filtered ecosystem
    const ecoCrons = ecosystemCrons[ecosystemFilter]
    if (!ecoCrons) {
      console.log(`  No ecosystem-specific crons found for "${ecosystemFilter}".`)
      console.log(`  Available ecosystems: ${Object.keys(ecosystemCrons).join(', ')}`)
    } else if (Array.isArray(ecoCrons) && ecoCrons.length === 0) {
      console.log(`  ${ecosystemFilter.toUpperCase()} - No ecosystem-specific crons defined`)
    } else {
      printSection(`${ecosystemFilter.toUpperCase()} (ecosystem-specific)`, ecoCrons, runnerFilter)
    }
  } else if (!ecosystemFilter) {
    // Show all ecosystems
    for (const [ecoId, ecoCrons] of Object.entries(ecosystemCrons)) {
      if (Array.isArray(ecoCrons) && ecoCrons.length === 0) {
        console.log(`  ${ecoId.toUpperCase()} - No ecosystem-specific crons defined`)
        console.log()
        continue
      }
      printSection(ecoId.toUpperCase(), ecoCrons, runnerFilter)
    }
  }

  // Summary footer
  const allCrons = collectAllCrons(universalCrons, ecosystemCrons, ecosystemFilter)
  const filtered = runnerFilter
    ? allCrons.filter(c => c.runner === runnerFilter)
    : allCrons
  const active = filtered.filter(c => c.status === 'active').length
  const planned = filtered.filter(c => c.status === 'planned').length

  console.log('  ' + '-'.repeat(60))
  console.log(`  Total: ${filtered.length} crons (${active} active, ${planned} planned)`)
  console.log()
}

/**
 * Print a section of crons as a table.
 */
function printSection(title, cronList, runnerFilter) {
  if (!Array.isArray(cronList) || cronList.length === 0) return

  const filtered = runnerFilter
    ? cronList.filter(c => c.runner === runnerFilter)
    : cronList

  if (filtered.length === 0) return

  console.log(`  ${title}`)
  console.log('  ' + '-'.repeat(60))

  // Table header
  const nameW = 22
  const schedW = 18
  const runnerW = 16
  const statusW = 8

  console.log(
    '    ' +
    'Name'.padEnd(nameW) +
    'Schedule'.padEnd(schedW) +
    'Runner'.padEnd(runnerW) +
    'Status'.padEnd(statusW)
  )
  console.log(
    '    ' +
    '-'.repeat(nameW - 1) + ' ' +
    '-'.repeat(schedW - 1) + ' ' +
    '-'.repeat(runnerW - 1) + ' ' +
    '-'.repeat(statusW - 1)
  )

  for (const cron of filtered) {
    const statusLabel = cron.status === 'active' ? 'ACTIVE' : 'planned'
    console.log(
      '    ' +
      (cron.name || '').padEnd(nameW) +
      (cron.schedule || '').padEnd(schedW) +
      (cron.runner || '').padEnd(runnerW) +
      statusLabel.padEnd(statusW)
    )
    console.log(`    ${''.padEnd(nameW)}${cron.description || ''}`)
  }

  console.log()
}

/**
 * Print a compact status summary (active vs planned counts per ecosystem).
 */
function printStatusSummary(universalCrons, ecosystemCrons, ecosystemFilter) {
  console.log()
  console.log('  Cron Status Summary')
  console.log('  ' + '='.repeat(50))
  console.log()

  const ecoW = 14
  const activeW = 10
  const plannedW = 10
  const totalW = 10

  console.log(
    '    ' +
    'Ecosystem'.padEnd(ecoW) +
    'Active'.padEnd(activeW) +
    'Planned'.padEnd(plannedW) +
    'Total'.padEnd(totalW)
  )
  console.log(
    '    ' +
    '-'.repeat(ecoW - 1) + ' ' +
    '-'.repeat(activeW - 1) + ' ' +
    '-'.repeat(plannedW - 1) + ' ' +
    '-'.repeat(totalW - 1)
  )

  let grandActive = 0
  let grandPlanned = 0
  let grandTotal = 0

  // Universal row
  if (!ecosystemFilter || ecosystemFilter === 'universal') {
    const uActive = universalCrons.filter(c => c.status === 'active').length
    const uPlanned = universalCrons.filter(c => c.status === 'planned').length
    const uTotal = universalCrons.length
    grandActive += uActive
    grandPlanned += uPlanned
    grandTotal += uTotal
    console.log(
      '    ' +
      'universal'.padEnd(ecoW) +
      String(uActive).padEnd(activeW) +
      String(uPlanned).padEnd(plannedW) +
      String(uTotal).padEnd(totalW)
    )
  }

  // Per-ecosystem rows
  const ecoEntries = ecosystemFilter && ecosystemFilter !== 'universal'
    ? [[ecosystemFilter, ecosystemCrons[ecosystemFilter] || []]]
    : Object.entries(ecosystemCrons)

  for (const [ecoId, ecoCrons] of ecoEntries) {
    const list = Array.isArray(ecoCrons) ? ecoCrons : []
    const eActive = list.filter(c => c.status === 'active').length
    const ePlanned = list.filter(c => c.status === 'planned').length
    const eTotal = list.length
    grandActive += eActive
    grandPlanned += ePlanned
    grandTotal += eTotal
    console.log(
      '    ' +
      ecoId.padEnd(ecoW) +
      String(eActive).padEnd(activeW) +
      String(ePlanned).padEnd(plannedW) +
      String(eTotal).padEnd(totalW)
    )
  }

  console.log(
    '    ' +
    '-'.repeat(ecoW - 1) + ' ' +
    '-'.repeat(activeW - 1) + ' ' +
    '-'.repeat(plannedW - 1) + ' ' +
    '-'.repeat(totalW - 1)
  )
  console.log(
    '    ' +
    'TOTAL'.padEnd(ecoW) +
    String(grandActive).padEnd(activeW) +
    String(grandPlanned).padEnd(plannedW) +
    String(grandTotal).padEnd(totalW)
  )
  console.log()
}

/**
 * Collect all crons into a flat array, optionally filtered by ecosystem.
 */
function collectAllCrons(universalCrons, ecosystemCrons, ecosystemFilter) {
  const result = []

  if (!ecosystemFilter || ecosystemFilter === 'universal') {
    result.push(...universalCrons)
  } else {
    // When filtering by ecosystem, universal crons still count
    result.push(...universalCrons)
  }

  if (ecosystemFilter && ecosystemFilter !== 'universal') {
    const list = ecosystemCrons[ecosystemFilter]
    if (Array.isArray(list)) result.push(...list)
  } else if (!ecosystemFilter) {
    for (const ecoCrons of Object.values(ecosystemCrons)) {
      if (Array.isArray(ecoCrons)) result.push(...ecoCrons)
    }
  }

  return result
}

/**
 * mw crons run <name> [--save] [--dry-run] [--json] [--repo <name>]
 */
async function handleRun(root, args) {
  const cronName = args.find(a => !a.startsWith('--'))
  if (!cronName) {
    console.error('Usage: mw crons run <cron-name> [--save] [--dry-run] [--json]')
    process.exit(1)
  }

  const { runCron } = await import('../../../crons/shared/cron-module.js')
  const flags = {
    save: args.includes('--save'),
    dryRun: args.includes('--dry-run'),
    json: args.includes('--json'),
    repo: getArgValue(args, '--repo'),
  }

  const result = await runCron(root, cronName, flags)
  if (flags.json) console.log(JSON.stringify(result, null, 2))
  if (!result.success) process.exit(1)
}

/**
 * mw crons run-all [--tier <tier>] [--save] [--dry-run]
 */
async function handleRunAll(root, args) {
  const { runAllCrons } = await import('../../../crons/shared/cron-module.js')
  const flags = {
    save: args.includes('--save'),
    dryRun: args.includes('--dry-run'),
    json: args.includes('--json'),
  }
  const tier = getArgValue(args, '--tier')
  const filter = getArgValue(args, '--filter')

  console.log()
  console.log(`  Running ${tier ? tier + '-tier' : 'all'} crons...`)
  console.log()

  const results = await runAllCrons(root, { tier, filter }, flags)

  console.log()
  console.log('  Results:')
  console.log('  ' + '-'.repeat(50))
  for (const [name, result] of results) {
    const icon = result.success ? '[ok]' : '[FAIL]'
    console.log(`    ${icon} ${name}: ${result.summary}`)
  }
  console.log()
}

/**
 * mw crons history <name>
 */
async function handleHistory(root, args) {
  const cronName = args.find(a => !a.startsWith('--'))
  if (!cronName) {
    console.error('Usage: mw crons history <cron-name>')
    process.exit(1)
  }

  const { createStateStore } = await import('../../../crons/shared/state-store.js')
  const store = createStateStore(root, cronName)
  const state = store.load()
  const history = store.getHistory(20)

  console.log()
  console.log(`  Cron History: ${cronName}`)
  console.log('  ' + '='.repeat(50))
  console.log(`  Last run: ${state.lastRun || 'never'}`)
  console.log(`  History entries: ${history.length}`)
  console.log()

  if (history.length === 0) {
    console.log('  No history found. Run the cron first: mw crons run ' + cronName)
    return
  }

  for (const entry of history.reverse()) {
    const icon = entry.success ? '[ok]' : '[FAIL]'
    const dur = entry.duration ? ` (${entry.duration}ms)` : ''
    console.log(`    ${entry.timestamp} ${icon} ${entry.severity || 'ok'}${dur}`)
    if (entry.summary) console.log(`      ${entry.summary}`)
  }
  console.log()
}

/**
 * mw crons hooks [test <name>]
 */
async function handleHooks(root, args) {
  const hooksPath = resolve(root, 'crons/hooks.yaml')
  if (!existsSync(hooksPath)) {
    console.error('No hooks.yaml found at:', hooksPath)
    process.exit(1)
  }

  const hooks = yaml.load(readFileSync(hooksPath, 'utf-8'))

  console.log()
  console.log('  Cron Hooks')
  console.log('  ' + '='.repeat(50))
  console.log()

  for (const hook of hooks.hooks || []) {
    console.log(`  ${hook.name}`)
    console.log(`    Cron: ${hook.cron}`)
    console.log(`    Condition: ${hook.condition}`)
    console.log(`    Actions: ${(hook.actions || []).map(a => a.type).join(', ')}`)
    console.log()
  }
}

function printCronsHelp() {
  console.log(`
  mw crons - Show cron registry + run/manage crons

  Usage: mw crons [subcommand] [options]

  Subcommands:
    (none)              Show cron registry (default)
    run <name>          Run a single cron immediately
    run-all             Run all active crons with implementations
    history <name>      Show run history for a cron
    hooks               Show configured hook rules

  Options:
    --ecosystem <name>  Filter to a specific ecosystem (e.g. finder, odyn)
    --status            Show only active vs planned counts per ecosystem
    --runner <type>     Filter by runner type (node-cron, github-actions, external)
    --tier <tier>       Filter by tier (shell, heuristic, browser, ai-assisted)
    --save              Save cron results and reports to disk
    --dry-run           Preview without side effects
    --json              Output results as JSON
    --repo <name>       Run cron against a specific repo only
    --help, -h          Show this help message

  Examples:
    mw crons                              Show all crons across all ecosystems
    mw crons --status                     Show active/planned counts
    mw crons run code-health --save       Run code-health cron and save report
    mw crons run-all --tier shell         Run all shell-tier crons
    mw crons run secret-scanner --dry-run Preview secret scanner
    mw crons history code-health          Show code-health run history
    mw crons hooks                        Show configured hook rules
`)
}
