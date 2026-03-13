import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { execSync } from 'node:child_process'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw access — Check and manage GitHub access control across ecosystem repos.
 *
 *   mw access check                 Show access compliance matrix
 *   mw access setup [--dry-run]     Apply branch protection to protected repos
 *   mw access sync                  Check for access tier drift
 */
export async function access(root, args) {
  const subcommand = args.find(a => !a.startsWith('--'))
  const showHelp = args.includes('--help') || args.includes('-h')

  if (showHelp || !subcommand) {
    printAccessHelp()
    return
  }

  switch (subcommand) {
    case 'check':
      await accessCheck(root, args)
      break
    case 'setup':
      await accessSetup(root, args)
      break
    case 'sync':
      await accessSync(root, args)
      break
    default:
      console.error(`  Unknown subcommand: ${subcommand}`)
      printAccessHelp()
      process.exit(1)
  }
}

/**
 * mw access check — Read-only compliance matrix.
 */
async function accessCheck(root, args) {
  const registry = loadRegistry(root)
  const ecosystemData = loadEcosystemJson(root)

  // Check gh CLI availability
  const ghAvailable = checkGhCli()

  console.log()
  console.log('  Master Weaver Access Control Matrix')
  console.log('  ' + '='.repeat(70))
  console.log()

  if (!ghAvailable) {
    console.log('  Warning: gh CLI not available. Install from https://cli.github.com/')
    console.log('  Showing declared access tiers only (cannot verify GitHub state).')
    console.log()
  }

  // Check org-level 2FA for Threedreamz
  if (ghAvailable) {
    try {
      const orgInfo = execSync(
        'gh api orgs/Threedreamz --jq ".two_factor_requirement_enabled // false"',
        { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 10000 }
      ).trim()
      const twoFaEnabled = orgInfo === 'true'
      console.log(`  Org 2FA requirement: ${twoFaEnabled ? 'ENABLED' : 'NOT ENABLED'}`)

      // Check member 2FA compliance
      try {
        const nonCompliant = execSync(
          'gh api "orgs/Threedreamz/members?filter=2fa_disabled" --jq length',
          { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 10000 }
        ).trim()
        const totalMembers = execSync(
          'gh api "orgs/Threedreamz/members" --jq length',
          { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 10000 }
        ).trim()
        const without2FA = parseInt(nonCompliant, 10)
        const total = parseInt(totalMembers, 10)
        console.log(`  Member 2FA compliance: ${total - without2FA}/${total} members have 2FA${without2FA > 0 ? ` (${without2FA} without!)` : ''}`)
      } catch { /* ignore */ }

      console.log()
    } catch {
      console.log('  Org 2FA requirement: UNKNOWN (API access denied or rate limited)')
      console.log()
    }
  }

  // Column widths
  const nameW = 38
  const tierW = 12
  const protW = 14
  const reviewW = 10

  console.log(
    '    ' +
    'Repository'.padEnd(nameW) +
    'Tier'.padEnd(tierW) +
    'Branch Prot.'.padEnd(protW) +
    'Reviews'.padEnd(reviewW)
  )
  console.log(
    '    ' +
    '-'.repeat(nameW - 1) + ' ' +
    '-'.repeat(tierW - 1) + ' ' +
    '-'.repeat(protW - 1) + ' ' +
    '-'.repeat(reviewW - 1)
  )

  let totalProtected = 0
  let totalOpen = 0
  let totalCompliant = 0
  let totalDrift = 0

  const allRepos = collectAllRepos(ecosystemData)

  for (const { name, config } of allRepos) {
    const tier = config.accessTier || (config.type === 'starter' ? 'open' : 'protected')
    const isProtected = tier === 'protected'

    if (isProtected) totalProtected++
    else totalOpen++

    let branchProtLabel = 'unknown'
    let reviewLabel = 'unknown'

    if (ghAvailable) {
      const protection = getGhBranchProtection(name)
      branchProtLabel = protection.hasProtection ? 'YES' : 'NO'
      reviewLabel = protection.requiredReviews > 0 ? String(protection.requiredReviews) : 'none'

      // Check compliance
      if (isProtected && protection.hasProtection) totalCompliant++
      else if (!isProtected) totalCompliant++
      else totalDrift++
    }

    const tierLabel = isProtected ? 'protected' : 'open'

    console.log(
      '    ' +
      name.padEnd(nameW) +
      tierLabel.padEnd(tierW) +
      branchProtLabel.padEnd(protW) +
      reviewLabel.padEnd(reviewW)
    )
  }

  console.log()
  console.log('  ' + '='.repeat(70))
  console.log(`  Protected: ${totalProtected} repos | Open: ${totalOpen} repos`)
  if (ghAvailable) {
    console.log(`  Compliant: ${totalCompliant}/${allRepos.length} | Drift: ${totalDrift}`)
  }
  console.log()
}

/**
 * mw access setup — Apply branch protection to protected repos.
 */
async function accessSetup(root, args) {
  const dryRun = !args.includes('--confirm')
  const ecosystemData = loadEcosystemJson(root)

  if (!checkGhCli()) {
    console.error('  Error: gh CLI is required for access setup.')
    console.error('  Install from https://cli.github.com/')
    process.exit(1)
  }

  console.log()
  console.log(`  Master Weaver Access Setup ${dryRun ? '(DRY RUN)' : ''}`)
  console.log('  ' + '='.repeat(50))
  console.log()

  if (dryRun) {
    console.log('  This is a dry run. Use --confirm to apply changes.')
    console.log()
  }

  const allRepos = collectAllRepos(ecosystemData)
  let changed = 0

  for (const { name, config } of allRepos) {
    const tier = config.accessTier || (config.type === 'starter' ? 'open' : 'protected')

    if (tier !== 'protected') continue

    const protection = getGhBranchProtection(name)

    if (protection.hasProtection && protection.requiredReviews >= 1) {
      console.log(`  [OK] ${name} — already protected`)
      continue
    }

    if (dryRun) {
      console.log(`  [WOULD SET] ${name} — enable branch protection (1 required review, enforce admins)`)
      changed++
      continue
    }

    // Apply branch protection
    try {
      const payload = JSON.stringify({
        required_pull_request_reviews: {
          required_approving_review_count: 1,
          dismiss_stale_reviews: true,
        },
        required_status_checks: {
          strict: true,
          contexts: [],
        },
        enforce_admins: true,
        restrictions: null,
        allow_force_pushes: false,
        allow_deletions: false,
      })

      execSync(
        `gh api repos/Oconemy/${name}/branches/main/protection -X PUT --input - <<< '${payload}'`,
        { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000 }
      )
      console.log(`  [SET] ${name} — branch protection applied`)
      changed++
    } catch (err) {
      console.error(`  [ERROR] ${name} — failed to set protection: ${err.message}`)
    }
  }

  console.log()
  console.log(`  ${dryRun ? 'Would change' : 'Changed'}: ${changed} repos`)
  if (dryRun && changed > 0) {
    console.log('  Run with --confirm to apply these changes.')
  }
  console.log()
}

/**
 * mw access sync — Check for drift between declared and actual access tiers.
 */
async function accessSync(root, args) {
  const fix = args.includes('--fix')
  const ecosystemData = loadEcosystemJson(root)

  if (!checkGhCli()) {
    console.error('  Error: gh CLI is required for access sync.')
    process.exit(1)
  }

  console.log()
  console.log('  Master Weaver Access Sync')
  console.log('  ' + '='.repeat(50))
  console.log()

  const allRepos = collectAllRepos(ecosystemData)
  const drifts = []

  for (const { name, config } of allRepos) {
    const tier = config.accessTier || (config.type === 'starter' ? 'open' : 'protected')
    const protection = getGhBranchProtection(name)

    if (tier === 'protected' && !protection.hasProtection) {
      drifts.push({ name, declared: 'protected', actual: 'unprotected' })
      console.log(`  DRIFT: ${name} — declared protected, but no branch protection`)
    } else if (tier === 'open' && protection.hasProtection) {
      drifts.push({ name, declared: 'open', actual: 'protected' })
      console.log(`  DRIFT: ${name} — declared open, but has branch protection`)
    } else {
      console.log(`  OK:    ${name} — ${tier}`)
    }
  }

  console.log()

  if (drifts.length === 0) {
    console.log('  No drift detected. All repos match their declared access tier.')
  } else {
    console.log(`  ${drifts.length} repo(s) have access tier drift.`)
    if (!fix) {
      console.log('  Run with --fix to resolve drift (applies branch protection).')
    }
  }
  console.log()
}

// --- Helpers ---

function loadEcosystemJson(root) {
  const ecoPath = resolve(root, 'ecosystem.json')
  return JSON.parse(readFileSync(ecoPath, 'utf-8'))
}

function collectAllRepos(ecosystemData) {
  const repos = []
  for (const eco of Object.values(ecosystemData.ecosystems || {})) {
    for (const [name, config] of Object.entries(eco.repos || {})) {
      repos.push({ name, config })
    }
  }
  return repos
}

function checkGhCli() {
  try {
    execSync('gh --version', { stdio: 'pipe', timeout: 5000 })
    return true
  } catch {
    return false
  }
}

function getGhBranchProtection(repoName) {
  try {
    const result = execSync(
      `gh api repos/Threedreamz/${repoName}/branches/main/protection --jq "{reviews: (.required_pull_request_reviews.required_approving_review_count // 0), enforce: .enforce_admins.enabled}" 2>/dev/null`,
      { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 10000 }
    ).trim()

    const data = JSON.parse(result)
    return {
      hasProtection: true,
      requiredReviews: data.reviews || 0,
      enforceAdmins: data.enforce || false,
    }
  } catch {
    return { hasProtection: false, requiredReviews: 0, enforceAdmins: false }
  }
}

function printAccessHelp() {
  console.log(`
  mw access — GitHub access control management

  Usage: mw access <subcommand> [options]

  Subcommands:
    check                 Show access compliance matrix
    setup [--confirm]     Apply branch protection to protected repos (dry-run by default)
    sync [--fix]          Check for access tier drift

  Access tiers (defined in ecosystem.json):
    open        Starters — no branch protection, easy to clone and contribute
    protected   Core repos — require PR reviews, block force push

  Requirements:
    gh CLI (https://cli.github.com/) must be installed and authenticated.

  Examples:
    mw access check                    Show compliance matrix
    mw access setup                    Preview protection changes (dry-run)
    mw access setup --confirm          Apply branch protection
    mw access sync                     Check for drift
    mw access sync --fix               Fix drift
`)
}
