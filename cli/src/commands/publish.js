import { readFileSync, existsSync } from 'node:fs'
import { join, resolve, basename } from 'node:path'
import { execSync } from 'node:child_process'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw publish - Publish changed @mw/* packages to registry
 *
 * Used by CI (GitHub Actions) after merge to main.
 * Detects which packages changed and publishes only those.
 */
export async function publish(root, args) {
  const dryRun = args.includes('--dry-run')
  const all = args.includes('--all')
  const packageFilter = getArgValue(args, '--package')

  console.log()
  console.log('  Publishing @mw/* packages')
  console.log('  ' + '='.repeat(50))

  if (dryRun) console.log('  (dry-run mode — no packages will be published)')
  console.log()

  // Find which packages changed
  const packagesDir = resolve(root, 'packages')
  const changed = all
    ? getAllPackages(packagesDir)
    : getChangedPackages(root, packagesDir)

  if (packageFilter) {
    const filtered = changed.filter(p => p.name === packageFilter || p.dir === packageFilter)
    if (filtered.length === 0) {
      console.log(`  No matching package: ${packageFilter}`)
      console.log()
      return
    }
    changed.length = 0
    changed.push(...filtered)
  }

  if (changed.length === 0) {
    console.log('  No changed packages to publish.')
    console.log()
    return
  }

  console.log(`  Found ${changed.length} package(s) to publish:`)
  for (const pkg of changed) {
    console.log(`    - ${pkg.name}@${pkg.version}`)
  }
  console.log()

  // Check if already published at this version
  const toPublish = []
  for (const pkg of changed) {
    const alreadyPublished = isVersionPublished(pkg.name, pkg.version)
    if (alreadyPublished) {
      console.log(`  [skip] ${pkg.name}@${pkg.version} — already published`)
    } else {
      toPublish.push(pkg)
    }
  }

  if (toPublish.length === 0) {
    console.log()
    console.log('  All packages already published at current versions.')
    console.log()
    return
  }

  console.log()
  console.log(`  Publishing ${toPublish.length} package(s)...`)
  console.log()

  let published = 0
  let failed = 0

  for (const pkg of toPublish) {
    try {
      if (dryRun) {
        console.log(`  [dry-run] Would publish ${pkg.name}@${pkg.version}`)
      } else {
        execSync('pnpm publish --no-git-checks --access restricted', {
          cwd: pkg.path,
          stdio: ['pipe', 'pipe', 'pipe'],
          env: { ...process.env },
        })
        console.log(`  [published] ${pkg.name}@${pkg.version}`)
      }
      published++
    } catch (err) {
      const stderr = err.stderr?.toString() || err.message
      console.error(`  [failed] ${pkg.name}@${pkg.version}: ${stderr.split('\n')[0]}`)
      failed++
    }
  }

  console.log()
  console.log(`  Results: ${published} published, ${failed} failed, ${changed.length - toPublish.length} skipped`)
  console.log()
}

function getAllPackages(packagesDir) {
  const packages = []
  if (!existsSync(packagesDir)) return packages

  const dirs = execSync('ls', { cwd: packagesDir, encoding: 'utf-8' }).trim().split('\n')
  for (const dir of dirs) {
    const pkgPath = join(packagesDir, dir, 'package.json')
    if (!existsSync(pkgPath)) continue
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
    if (pkg.private) continue
    packages.push({
      name: pkg.name,
      version: pkg.version,
      dir,
      path: join(packagesDir, dir),
    })
  }
  return packages
}

function getChangedPackages(root, packagesDir) {
  const packages = []

  // Get files changed in the last commit
  let changedFiles
  try {
    changedFiles = execSync('git diff --name-only HEAD~1 HEAD', {
      cwd: root,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim().split('\n')
  } catch {
    // If there's no previous commit, treat all packages as changed
    return getAllPackages(packagesDir)
  }

  // Find unique package directories that changed
  const changedDirs = new Set()
  for (const file of changedFiles) {
    const match = file.match(/^packages\/([^/]+)\//)
    if (match) changedDirs.add(match[1])
  }

  for (const dir of changedDirs) {
    const pkgPath = join(packagesDir, dir, 'package.json')
    if (!existsSync(pkgPath)) continue
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
    if (pkg.private) continue
    packages.push({
      name: pkg.name,
      version: pkg.version,
      dir,
      path: join(packagesDir, dir),
    })
  }

  return packages
}

function isVersionPublished(name, version) {
  try {
    execSync(`npm view ${name}@${version} version`, {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    return true
  } catch {
    return false
  }
}
