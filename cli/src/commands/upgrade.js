import { readFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw upgrade - Bump @mw/* versions across consuming repos
 */
export async function upgrade(root, args) {
  const registry = loadRegistry(root)
  const dryRun = args.includes('--dry-run')
  const filterPkg = getArgValue(args, '--package')
  const targetVersion = getArgValue(args, '--version')

  console.log()
  console.log('  Master Weaver - Package Upgrade')
  console.log('  ' + '='.repeat(50))
  if (dryRun) console.log('  (dry-run mode - no files will be written)')
  console.log()

  // Build a map of master package versions from packages/ directory
  const masterVersions = loadMasterVersions(root, registry)

  if (filterPkg && !masterVersions.has(filterPkg)) {
    console.error(`  Package "${filterPkg}" not found in master packages.`)
    console.error(`  Available: ${[...masterVersions.keys()].join(', ')}`)
    process.exit(1)
  }

  // Collect all changes across repos
  const results = []

  for (const repo of registry.repos) {
    if (!repo.exists) continue
    if (repo.ecosystem === 'reference') continue

    // Collect all package.json paths in the repo (root + apps/* + packages/*)
    const pkgJsonPaths = findPackageJsons(repo.diskPath)

    for (const pkgJsonPath of pkgJsonPaths) {
      const changes = analyzePackageJson(pkgJsonPath, masterVersions, filterPkg, targetVersion)

      for (const change of changes) {
        results.push({
          repo: repo.name,
          file: pkgJsonPath,
          ...change,
        })
      }

      // Apply changes if not dry-run
      if (!dryRun && changes.length > 0) {
        applyChanges(pkgJsonPath, changes)
      }
    }
  }

  // Print summary table
  if (results.length === 0) {
    console.log('  No @mw/* dependencies found in consuming repos.')
    console.log()
    return
  }

  // Column widths
  const repoWidth = Math.max(6, ...results.map(r => r.repo.length))
  const pkgWidth = Math.max(9, ...results.map(r => r.package.length))
  const oldWidth = Math.max(11, ...results.map(r => r.oldVersion.length))
  const newWidth = Math.max(11, ...results.map(r => r.newVersion.length))
  const statusWidth = Math.max(6, ...results.map(r => r.status.length))

  const header = [
    '  ',
    'Repo'.padEnd(repoWidth),
    ' | ',
    'Package'.padEnd(pkgWidth),
    ' | ',
    'Old Version'.padEnd(oldWidth),
    ' | ',
    'New Version'.padEnd(newWidth),
    ' | ',
    'Status'.padEnd(statusWidth),
  ].join('')

  console.log(header)
  console.log('  ' + '-'.repeat(header.length - 2))

  for (const r of results) {
    console.log([
      '  ',
      r.repo.padEnd(repoWidth),
      ' | ',
      r.package.padEnd(pkgWidth),
      ' | ',
      r.oldVersion.padEnd(oldWidth),
      ' | ',
      r.newVersion.padEnd(newWidth),
      ' | ',
      r.status.padEnd(statusWidth),
    ].join(''))
  }

  console.log()

  // Summary counts
  const upgraded = results.filter(r => r.status === 'upgraded').length
  const fileRef = results.filter(r => r.status === 'file-ref').length
  const current = results.filter(r => r.status === 'current').length

  console.log(`  Summary: ${upgraded} upgraded, ${fileRef} file refs, ${current} already current`)
  if (dryRun && upgraded > 0) {
    console.log('  Run without --dry-run to apply changes.')
  }
  console.log()
}

/**
 * Load version numbers from all @mw/* packages in master-weaver-master/packages/
 */
function loadMasterVersions(root, registry) {
  const versions = new Map()
  const packagesDir = join(root, 'packages')

  if (!existsSync(packagesDir)) return versions

  for (const [pkgName] of Object.entries(registry.sharedPackages)) {
    const dirName = pkgName.replace('@mw/', '')
    const pkgJsonPath = join(packagesDir, dirName, 'package.json')

    if (existsSync(pkgJsonPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'))
        versions.set(pkgName, pkg.version || '1.0.0')
      } catch {
        // skip unreadable
      }
    }
  }

  return versions
}

/**
 * Find all package.json files in a repo (root, apps/*, packages/*)
 */
function findPackageJsons(repoPath) {
  const paths = []

  const rootPkg = join(repoPath, 'package.json')
  if (existsSync(rootPkg)) paths.push(rootPkg)

  for (const subdir of ['apps', 'packages']) {
    const dir = join(repoPath, subdir)
    if (!existsSync(dir)) continue
    try {
      for (const entry of readdirSync(dir)) {
        const pkgPath = join(dir, entry, 'package.json')
        if (existsSync(pkgPath)) paths.push(pkgPath)
      }
    } catch {
      // skip unreadable directories
    }
  }

  return paths
}

/**
 * Analyze a package.json for @mw/* dependencies and compute changes
 */
function analyzePackageJson(pkgJsonPath, masterVersions, filterPkg, targetVersion) {
  const changes = []

  let pkg
  try {
    pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'))
  } catch {
    return changes
  }

  const depTypes = ['dependencies', 'devDependencies', 'peerDependencies']

  for (const depType of depTypes) {
    const deps = pkg[depType]
    if (!deps) continue

    for (const [name, currentValue] of Object.entries(deps)) {
      if (!name.startsWith('@mw/')) continue
      if (filterPkg && name !== filterPkg) continue
      if (!masterVersions.has(name)) continue

      const masterVersion = masterVersions.get(name)
      const newVersion = targetVersion || masterVersion

      if (currentValue.startsWith('file:')) {
        changes.push({
          package: name,
          depType,
          oldVersion: currentValue,
          newVersion: `^${newVersion}`,
          status: 'file-ref',
        })
      } else {
        // Strip range prefixes for comparison
        const bare = currentValue.replace(/^[\^~>=<]*/, '')
        if (bare === newVersion) {
          changes.push({
            package: name,
            depType,
            oldVersion: currentValue,
            newVersion: currentValue,
            status: 'current',
          })
        } else {
          // Preserve range prefix style
          const prefix = currentValue.match(/^([\^~>=<]*)/)?.[1] || '^'
          changes.push({
            package: name,
            depType,
            oldVersion: currentValue,
            newVersion: `${prefix}${newVersion}`,
            status: 'upgraded',
          })
        }
      }
    }
  }

  return changes
}

/**
 * Apply version changes to a package.json file
 */
function applyChanges(pkgJsonPath, changes) {
  const upgradeable = changes.filter(c => c.status === 'upgraded')
  if (upgradeable.length === 0) return

  try {
    const raw = readFileSync(pkgJsonPath, 'utf-8')
    const pkg = JSON.parse(raw)

    for (const change of upgradeable) {
      if (pkg[change.depType] && pkg[change.depType][change.package]) {
        pkg[change.depType][change.package] = change.newVersion
      }
    }

    // Detect indent from original file
    const indent = raw.match(/^(\s+)"/m)?.[1] || '  '
    writeFileSync(pkgJsonPath, JSON.stringify(pkg, null, indent) + '\n', 'utf-8')
  } catch {
    // skip write errors
  }
}

