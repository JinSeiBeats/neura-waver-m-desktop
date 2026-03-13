import { existsSync, mkdirSync, copyFileSync, readFileSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw setup — Set up Claude Code local configs for a repo.
 *
 *   mw setup <ecosystem|repo> [options]
 *     --repo <name>     Target a specific repo (otherwise all repos in ecosystem)
 *     --dry-run         Preview what would be copied
 *     --force           Overwrite existing files
 */
export async function setup(root, args) {
  const target = args.find(a => !a.startsWith('--'))
  const repoFilter = getArgValue(args, '--repo')
  const dryRun = args.includes('--dry-run')
  const force = args.includes('--force')

  if (!target) {
    console.log()
    console.log('  mw setup — Set up Claude Code local configs')
    console.log()
    console.log('  Usage: mw setup <ecosystem> [options]')
    console.log()
    const availableSeeds = discoverSeeds(root)
    console.log(`  Ecosystems:  ${availableSeeds.join(', ')}`)
    console.log()
    console.log('  Options:')
    console.log('    --repo <name>   Target a specific repo')
    console.log('    --dry-run       Preview what would be copied')
    console.log('    --force         Overwrite existing files')
    console.log()
    console.log('  Examples:')
    console.log('    mw setup finder                    # Set up all finder repos')
    console.log('    mw setup odyn --repo master-weaver-ODYN')
    console.log('    mw setup base --repo master-weaver-dashboard')
    console.log('    mw setup finder --dry-run')
    console.log()
    return
  }

  // Resolve seed directory (dynamically discover available seeds)
  const validSeeds = discoverSeeds(root)
  const seedName = validSeeds.includes(target) ? target : 'base'
  const seedDir = resolve(root, 'templates', 'claude-config', 'seeds', seedName)

  if (!existsSync(seedDir)) {
    console.error(`  Error: Seed directory not found: ${seedDir}`)
    console.error(`  Available seeds: ${validSeeds.join(', ')}`)
    process.exit(1)
  }

  // Find target repos
  const registry = loadRegistry(root)
  let repos = registry.repos.filter(r => r.exists && r.type !== 'reference')

  if (repoFilter) {
    repos = repos.filter(r =>
      r.name === repoFilter ||
      r.name === `master-weaver-${repoFilter}`
    )
  } else if (target !== 'base') {
    // Filter to ecosystem
    repos = repos.filter(r => r.ecosystem === target)
  }

  if (repos.length === 0) {
    console.error(`  No repos found for "${target}"${repoFilter ? ` (filter: ${repoFilter})` : ''}`)
    process.exit(1)
  }

  // Files to copy from seed
  const seedFiles = ['settings.local.json', 'mcp.json']

  console.log()
  console.log('  Master Weaver Setup')
  console.log('  ' + '='.repeat(50))
  console.log()
  console.log(`  Seed:     ${seedName}`)
  console.log(`  Repos:    ${repos.map(r => r.name).join(', ')}`)
  console.log(`  Mode:     ${dryRun ? 'DRY RUN' : force ? 'FORCE' : 'normal (skip existing)'}`)
  console.log()

  let totalCopied = 0
  let totalSkipped = 0

  for (const repo of repos) {
    console.log(`  ${repo.name}`)
    console.log('  ' + '-'.repeat(50))

    const claudeDir = join(repo.diskPath, '.claude')

    for (const file of seedFiles) {
      const src = join(seedDir, file)
      const dest = join(claudeDir, file)

      if (!existsSync(src)) {
        console.log(`    SKIP: ${file} (not in seed)`)
        totalSkipped++
        continue
      }

      if (existsSync(dest) && !force) {
        console.log(`    EXISTS: .claude/${file} (use --force to overwrite)`)
        totalSkipped++
        continue
      }

      if (dryRun) {
        console.log(`    WOULD COPY: .claude/${file}`)
        totalCopied++
        continue
      }

      // Ensure .claude/ exists
      if (!existsSync(claudeDir)) {
        mkdirSync(claudeDir, { recursive: true })
      }

      copyFileSync(src, dest)
      console.log(`    COPIED: .claude/${file}`)
      totalCopied++
    }

    // Also init .claude-sync.json if missing
    const syncConfigPath = join(repo.diskPath, '.claude-sync.json')
    const syncExampleDir = resolve(root, 'templates', 'claude-config', 'sync-examples')
    const syncExample = join(syncExampleDir, `${seedName}.claude-sync.json`)

    if (!existsSync(syncConfigPath) && existsSync(syncExample)) {
      if (dryRun) {
        console.log('    WOULD COPY: .claude-sync.json')
        totalCopied++
      } else if (force || !existsSync(syncConfigPath)) {
        copyFileSync(syncExample, syncConfigPath)
        console.log('    COPIED: .claude-sync.json')
        totalCopied++
      }
    } else if (existsSync(syncConfigPath)) {
      console.log('    EXISTS: .claude-sync.json')
      totalSkipped++
    }

    console.log()
  }

  console.log('  ' + '='.repeat(50))
  console.log(`  ${dryRun ? 'Would copy' : 'Copied'}: ${totalCopied} files`)
  if (totalSkipped > 0) console.log(`  Skipped: ${totalSkipped} files`)
  console.log()

  if (!dryRun && totalCopied > 0) {
    console.log('  Next steps:')
    console.log('    1. Edit .claude-sync.json to match your actual URLs/ports/paths')
    console.log('    2. Run: mw sync --dry-run --repo <name>')
    console.log('    3. Run: mw sync --repo <name>')
    console.log()
  }
}

/**
 * Discover available seed directories from templates/claude-config/seeds/.
 * Returns sorted list of seed names (directory names).
 */
function discoverSeeds(root) {
  const seedsRoot = resolve(root, 'templates', 'claude-config', 'seeds')
  try {
    return readdirSync(seedsRoot, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name)
      .sort()
  } catch {
    return ['base']
  }
}
