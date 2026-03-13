import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import yaml from 'js-yaml'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw infra - Show infrastructure matrix across ecosystems
 */
export async function infra(root, args) {
  const registry = loadRegistry(root)
  const ecosystemFilter = getArgValue(args, '--ecosystem')
  const showHelp = args.includes('--help') || args.includes('-h')

  if (showHelp) {
    printInfraHelp()
    return
  }

  // Load cron registry for cron counts
  const cronRegistryPath = resolve(root, 'crons/registry.yaml')
  let cronData = null
  if (existsSync(cronRegistryPath)) {
    cronData = yaml.load(readFileSync(cronRegistryPath, 'utf-8'))
  }

  // Load template counts per ecosystem
  const templateCounts = getTemplateCounts(root, registry)

  console.log()
  console.log('  Master Weaver Infrastructure Matrix')
  console.log('  ' + '='.repeat(70))
  console.log()

  if (ecosystemFilter) {
    printDetailedView(registry, cronData, templateCounts, ecosystemFilter)
  } else {
    printMatrixView(registry, cronData, templateCounts)
  }
}

/**
 * Print the matrix table: ecosystem rows x infrastructure columns.
 */
function printMatrixView(registry, cronData, templateCounts) {
  const ecosystemIds = Object.keys(registry.ecosystems)

  // Column widths
  const ecoW = 12
  const reposW = 7
  const appsW = 7
  const pkgsW = 7
  const cronsW = 12
  const agentsW = 8
  const stackW = 8
  const deployW = 10

  // Header
  console.log(
    '    ' +
    'Ecosystem'.padEnd(ecoW) +
    'Repos'.padEnd(reposW) +
    'Apps'.padEnd(appsW) +
    'Pkgs'.padEnd(pkgsW) +
    'Crons'.padEnd(cronsW) +
    'Agents'.padEnd(agentsW) +
    'Stack'.padEnd(stackW) +
    'Deploy'.padEnd(deployW)
  )
  console.log(
    '    ' +
    '-'.repeat(ecoW - 1) + ' ' +
    '-'.repeat(reposW - 1) + ' ' +
    '-'.repeat(appsW - 1) + ' ' +
    '-'.repeat(pkgsW - 1) + ' ' +
    '-'.repeat(cronsW - 1) + ' ' +
    '-'.repeat(agentsW - 1) + ' ' +
    '-'.repeat(stackW - 1) + ' ' +
    '-'.repeat(deployW - 1)
  )

  let totalRepos = 0
  let totalApps = 0
  let totalPkgs = 0
  let totalCronsActive = 0
  let totalCronsPlanned = 0

  for (const ecoId of ecosystemIds) {
    const eco = registry.ecosystems[ecoId]
    const repoEntries = Object.entries(eco.repos)
    const repoCount = repoEntries.length
    totalRepos += repoCount

    // Count apps across repos
    let appCount = 0
    let pkgCount = 0
    const stackSet = new Set()
    let hasClaude = false
    let hasDocker = false

    for (const [, repoConfig] of repoEntries) {
      if (repoConfig.apps) appCount += repoConfig.apps.length
      if (repoConfig.packages) pkgCount += repoConfig.packages.length
      if (repoConfig.stack) repoConfig.stack.forEach(s => stackSet.add(s))
      if (repoConfig.hasClaude) hasClaude = true
    }
    totalApps += appCount
    totalPkgs += pkgCount

    // Cron counts (universal + ecosystem-specific)
    const universalCount = cronData ? (cronData.universal || []).length : 0
    const ecoCrons = cronData && cronData.ecosystems ? (cronData.ecosystems[ecoId] || []) : []
    const ecoCronList = Array.isArray(ecoCrons) ? ecoCrons : []
    const cronActive = (cronData ? (cronData.universal || []).filter(c => c.status === 'active').length : 0) +
      ecoCronList.filter(c => c.status === 'active').length
    const cronTotal = universalCount + ecoCronList.length
    totalCronsActive += ecoCronList.filter(c => c.status === 'active').length
    totalCronsPlanned += ecoCronList.filter(c => c.status === 'planned').length

    // Agent count from templates
    const agentCount = templateCounts[ecoId]?.agents || 0

    // Deploy info
    const deployTargets = []
    for (const [, repoConfig] of repoEntries) {
      if (repoConfig.stack?.some(s => s.startsWith('next'))) deployTargets.push('railway')
      if (repoConfig.stack?.some(s => s === 'express5' || s === 'express')) deployTargets.push('railway')
    }
    const deployLabel = [...new Set(deployTargets)].join(',') || 'n/a'

    const cronLabel = `${cronActive}/${cronTotal}`
    const stackLabel = String(stackSet.size)

    console.log(
      '    ' +
      ecoId.padEnd(ecoW) +
      String(repoCount).padEnd(reposW) +
      String(appCount || '-').padEnd(appsW) +
      String(pkgCount || '-').padEnd(pkgsW) +
      cronLabel.padEnd(cronsW) +
      String(agentCount || '-').padEnd(agentsW) +
      stackLabel.padEnd(stackW) +
      deployLabel.padEnd(deployW)
    )
  }

  // Universal cron totals
  const uActive = cronData ? (cronData.universal || []).filter(c => c.status === 'active').length : 0
  const uTotal = cronData ? (cronData.universal || []).length : 0

  console.log(
    '    ' +
    '-'.repeat(ecoW - 1) + ' ' +
    '-'.repeat(reposW - 1) + ' ' +
    '-'.repeat(appsW - 1) + ' ' +
    '-'.repeat(pkgsW - 1) + ' ' +
    '-'.repeat(cronsW - 1) + ' ' +
    '-'.repeat(agentsW - 1) + ' ' +
    '-'.repeat(stackW - 1) + ' ' +
    '-'.repeat(deployW - 1)
  )

  console.log()
  console.log(`  Totals: ${totalRepos} repos, ${totalApps} apps, ${totalPkgs} local packages`)
  console.log(`  Universal crons: ${uActive}/${uTotal} active (apply to all ecosystems)`)
  console.log(`  Ecosystem crons: ${totalCronsActive} active, ${totalCronsPlanned} planned`)
  console.log(`  Shared packages: ${Object.keys(registry.sharedPackages).length} @mw/* packages`)
  console.log()
}

/**
 * Print a detailed single-ecosystem view.
 */
function printDetailedView(registry, cronData, templateCounts, ecoId) {
  const eco = registry.ecosystems[ecoId]

  if (!eco) {
    console.error(`  Unknown ecosystem: "${ecoId}"`)
    console.error(`  Available: ${Object.keys(registry.ecosystems).join(', ')}`)
    process.exit(1)
  }

  console.log(`  Ecosystem: ${ecoId.toUpperCase()}`)
  console.log(`  Description: ${eco.description}`)
  console.log()

  // Repos section
  console.log('  REPOS')
  console.log('  ' + '-'.repeat(50))

  for (const [repoName, repoConfig] of Object.entries(eco.repos)) {
    const resolved = registry.repos.find(r => r.name === repoName)
    const existsLabel = resolved?.exists ? 'OK' : 'MISSING'

    console.log(`    [${existsLabel}] ${repoName}`)
    console.log(`         Type: ${repoConfig.type} | PM: ${repoConfig.packageManager || 'n/a'}`)

    if (repoConfig.stack?.length) {
      console.log(`         Stack: ${repoConfig.stack.join(', ')}`)
    }
    if (repoConfig.apps?.length) {
      console.log(`         Apps: ${repoConfig.apps.join(', ')}`)
    }
    if (repoConfig.packages?.length) {
      console.log(`         Packages: ${repoConfig.packages.join(', ')}`)
    }
    if (repoConfig.customFeatures?.length) {
      console.log(`         Features: ${repoConfig.customFeatures.join(', ')}`)
    }

    const features = []
    if (repoConfig.hasOpenmailer) features.push('openmailer')
    if (repoConfig.hasOpenaccounting) features.push('accounting')
    if (repoConfig.hasClaude) features.push('claude')
    if (repoConfig.templateFor) features.push(`starter:${repoConfig.templateFor}`)
    if (features.length) {
      console.log(`         Integrations: ${features.join(', ')}`)
    }
    console.log()
  }

  // Shared packages consumed by this ecosystem
  const consumedPkgs = Object.entries(registry.sharedPackages)
    .filter(([, info]) => info.consumers.includes(ecoId))
    .map(([pkg, info]) => ({ name: pkg, tier: info.tier }))

  if (consumedPkgs.length) {
    console.log('  SHARED PACKAGES (@mw/*)')
    console.log('  ' + '-'.repeat(50))

    const byTier = { 1: [], 2: [], 3: [] }
    for (const pkg of consumedPkgs) {
      if (!byTier[pkg.tier]) byTier[pkg.tier] = []
      byTier[pkg.tier].push(pkg.name)
    }

    for (const [tier, pkgs] of Object.entries(byTier)) {
      if (pkgs.length === 0) continue
      console.log(`    Tier ${tier}: ${pkgs.join(', ')}`)
    }
    console.log()
  }

  // Crons section
  console.log('  CRONS')
  console.log('  ' + '-'.repeat(50))

  const universalCrons = cronData ? (cronData.universal || []) : []
  const ecoCrons = cronData && cronData.ecosystems ? (cronData.ecosystems[ecoId] || []) : []
  const ecoCronList = Array.isArray(ecoCrons) ? ecoCrons : []

  if (universalCrons.length) {
    const uActive = universalCrons.filter(c => c.status === 'active').length
    console.log(`    Universal: ${uActive}/${universalCrons.length} active`)
    for (const cron of universalCrons) {
      const label = cron.status === 'active' ? 'ACTIVE' : 'planned'
      console.log(`      [${label.padEnd(7)}] ${cron.name.padEnd(22)} ${cron.schedule}`)
    }
  }

  console.log()

  if (ecoCronList.length === 0) {
    console.log('    Ecosystem-specific: none defined')
  } else {
    const eActive = ecoCronList.filter(c => c.status === 'active').length
    console.log(`    Ecosystem-specific: ${eActive}/${ecoCronList.length} active`)
    for (const cron of ecoCronList) {
      const label = cron.status === 'active' ? 'ACTIVE' : 'planned'
      console.log(`      [${label.padEnd(7)}] ${cron.name.padEnd(22)} ${cron.schedule}`)
      console.log(`               ${cron.description}`)
    }
  }

  console.log()

  // Template counts
  const tpl = templateCounts[ecoId]
  if (tpl) {
    console.log('  CLAUDE TEMPLATES')
    console.log('  ' + '-'.repeat(50))
    console.log(`    Hooks: ${tpl.hooks}  Rules: ${tpl.rules}  Skills: ${tpl.skills}  Agents: ${tpl.agents}`)
    console.log()
  }
}

/**
 * Count template files per ecosystem from the templates/ directory.
 */
function getTemplateCounts(root, registry) {
  const counts = {}
  const templateTypes = ['claude-hooks', 'claude-rules', 'claude-skills', 'claude-agents']
  const shortNames = ['hooks', 'rules', 'skills', 'agents']

  for (const ecoId of Object.keys(registry.ecosystems)) {
    counts[ecoId] = { hooks: 0, rules: 0, skills: 0, agents: 0 }

    for (let i = 0; i < templateTypes.length; i++) {
      const dir = resolve(root, 'templates', templateTypes[i], ecoId)
      if (existsSync(dir)) {
        try {
          const files = readdirSync(dir)
          counts[ecoId][shortNames[i]] = files.filter(f => !f.startsWith('.')).length
        } catch {
          // ignore
        }
      }
    }
  }

  return counts
}

function printInfraHelp() {
  console.log(`
  mw infra - Show infrastructure matrix across ecosystems

  Usage: mw infra [options]

  Options:
    --ecosystem <name>  Show detailed view for a single ecosystem
    --help, -h          Show this help message

  Columns (matrix view):
    Repos     Number of repos in the ecosystem
    Apps      Number of apps across all repos
    Pkgs      Number of local packages (not @mw/*)
    Crons     Active/total cron count (universal + ecosystem-specific)
    Agents    Number of Claude agent definitions
    Stack     Number of distinct stack technologies
    Deploy    Deployment target(s)

  Examples:
    mw infra                      Show infrastructure matrix for all ecosystems
    mw infra --ecosystem finder   Show detailed breakdown for finder
    mw infra --ecosystem odyn     Show detailed breakdown for odyn
`)
}
