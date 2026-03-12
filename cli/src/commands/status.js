import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'
import { loadRegistry, getRepoPackageJson, hasClaudeConfig } from '../registry.js'

/**
 * mw status - Show ecosystem overview
 */
export async function status(root, args) {
  const registry = loadRegistry(root)
  const verbose = args.includes('--verbose') || args.includes('-v')

  console.log()
  console.log('  Master Weaver Ecosystem Status')
  console.log('  ' + '='.repeat(50))
  console.log()

  // Group repos by ecosystem
  const ecosystems = new Map()
  const references = []

  for (const repo of registry.repos) {
    if (repo.ecosystem === 'reference') {
      references.push(repo)
    } else {
      if (!ecosystems.has(repo.ecosystem)) {
        ecosystems.set(repo.ecosystem, {
          description: repo.ecosystemDescription,
          repos: [],
        })
      }
      ecosystems.get(repo.ecosystem).repos.push(repo)
    }
  }

  // Summary stats
  const total = registry.repos.length
  const found = registry.repos.filter(r => r.exists).length
  const withClaude = registry.repos.filter(r => r.exists && hasClaudeConfig(r)).length
  const withOpenmailer = registry.repos.filter(r => r.hasOpenmailer).length

  console.log(`  Repos: ${found}/${total} found on disk`)
  console.log(`  Claude Code: ${withClaude} repos with .claude/ configs`)
  console.log(`  OpenMailer: ${withOpenmailer} repos with openmailer packages`)
  console.log(`  Shared packages planned: ${Object.keys(registry.sharedPackages).length}`)
  console.log()

  // Per-ecosystem table
  for (const [ecosystemId, ecosystem] of ecosystems) {
    console.log(`  ${ecosystemId.toUpperCase()} - ${ecosystem.description}`)
    console.log('  ' + '-'.repeat(50))

    for (const repo of ecosystem.repos) {
      const icon = repo.exists ? 'OK' : 'MISSING'
      const type = repo.type.padEnd(10)
      const features = []

      if (repo.hasOpenmailer) features.push('openmailer')
      if (repo.hasOpenaccounting) features.push('accounting')
      if (repo.hasClaude) features.push('claude')
      if (repo.templateFor) features.push(`starter:${repo.templateFor}`)
      if (repo.customFeatures) features.push(...repo.customFeatures)

      console.log(`    [${icon}] ${repo.name}`)
      console.log(`         Type: ${repo.type} | PM: ${repo.packageManager || 'n/a'}`)

      if (features.length) {
        console.log(`         Features: ${features.join(', ')}`)
      }

      if (repo.apps) {
        console.log(`         Apps: ${repo.apps.join(', ')}`)
      }

      if (repo.packages) {
        console.log(`         Packages: ${repo.packages.join(', ')}`)
      }

      // Git info if verbose and exists
      if (verbose && repo.exists) {
        const gitInfo = getGitInfo(repo.diskPath)
        if (gitInfo) {
          console.log(`         Branch: ${gitInfo.branch} | Last commit: ${gitInfo.lastCommit}`)
        }

        const pkg = getRepoPackageJson(repo)
        if (pkg) {
          const deps = Object.keys(pkg.dependencies || {}).length
          const devDeps = Object.keys(pkg.devDependencies || {}).length
          console.log(`         Dependencies: ${deps} prod, ${devDeps} dev`)
        }
      }

      console.log()
    }
  }

  // Reference repos
  if (references.length) {
    console.log('  REFERENCE REPOS')
    console.log('  ' + '-'.repeat(50))

    for (const repo of references) {
      const icon = repo.exists ? 'OK' : 'MISSING'
      console.log(`    [${icon}] ${repo.name}`)
      console.log(`         ${repo.ecosystemDescription}`)
      if (repo.stack?.length) {
        console.log(`         Stack: ${repo.stack.join(', ')}`)
      }
      console.log()
    }
  }

  // Shared packages status
  console.log('  SHARED PACKAGES (@mw/*)')
  console.log('  ' + '-'.repeat(50))

  for (const [pkg, info] of Object.entries(registry.sharedPackages)) {
    const pkgDir = join(root, 'packages', pkg.replace('@mw/', ''))
    const hasPkgJson = existsSync(join(pkgDir, 'package.json'))
    const hasSrc = existsSync(join(pkgDir, 'src'))
    const hasFiles = existsSync(join(pkgDir, 'base.json')) || existsSync(join(pkgDir, 'index.ts'))
    let status = 'planned'
    if (hasPkgJson && (hasSrc || hasFiles)) status = 'ready'
    else if (hasPkgJson) status = 'scaffold'

    const tierLabel = `T${info.tier}`
    const consumers = info.consumers.join(', ')
    console.log(`    [${status.padEnd(8)}] ${pkg.padEnd(25)} ${tierLabel} | consumers: ${consumers}`)
  }

  console.log()
}

function getGitInfo(repoPath) {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', {
      cwd: repoPath,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim()

    const lastCommit = execSync('git log -1 --format="%cr"', {
      cwd: repoPath,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim()

    return { branch, lastCommit }
  } catch {
    return null
  }
}
