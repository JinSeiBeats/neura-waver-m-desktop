import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw diff - Show shared code divergence between master packages and consuming repos
 */
export async function diff(root, args) {
  const registry = loadRegistry(root)
  const verbose = args.includes('--verbose') || args.includes('-v')
  const filterRepo = getArgValue(args, '--repo')

  console.log()
  console.log('  Master Weaver - Shared Code Divergence')
  console.log('  ' + '='.repeat(50))
  console.log()

  const packagesDir = join(root, 'packages')
  if (!existsSync(packagesDir)) {
    console.error('  packages/ directory not found in master-weaver-master.')
    process.exit(1)
  }

  let totalIdentical = 0
  let totalDiverged = 0
  let totalMasterOnly = 0
  let totalRepoOnly = 0

  // For each shared package in the registry
  for (const [pkgName, pkgInfo] of Object.entries(registry.sharedPackages)) {
    const dirName = pkgName.replace('@mw/', '')
    const masterPkgDir = join(packagesDir, dirName)

    if (!existsSync(masterPkgDir)) continue

    // Find consuming repos that might still have a local copy
    const consumingRepos = registry.repos.filter(repo => {
      if (!repo.exists) return false
      if (repo.ecosystem === 'reference') return false
      if (filterRepo && !repo.name.toLowerCase().includes(filterRepo.toLowerCase())) return false

      // Check if the repo's ecosystem is a consumer
      return pkgInfo.consumers.includes(repo.ecosystem)
    })

    for (const repo of consumingRepos) {
      // Look for the package in common monorepo locations
      const candidatePaths = [
        join(repo.diskPath, 'packages', dirName),
        join(repo.diskPath, 'packages', pkgName.replace('/', '-')),
        join(repo.diskPath, 'libs', dirName),
      ]

      const repoPkgDir = candidatePaths.find(p => existsSync(p))
      if (!repoPkgDir) continue

      // Collect all files from both sides
      const masterFiles = collectFiles(masterPkgDir, masterPkgDir)
      const repoFiles = collectFiles(repoPkgDir, repoPkgDir)

      const allPaths = new Set([...masterFiles.keys(), ...repoFiles.keys()])
      if (allPaths.size === 0) continue

      // Compute results for this package/repo pair
      const fileResults = []
      let identical = 0
      let diverged = 0
      let masterOnly = 0
      let repoOnly = 0

      for (const filePath of [...allPaths].sort()) {
        const masterHash = masterFiles.get(filePath) || null
        const repoHash = repoFiles.get(filePath) || null

        let status
        if (masterHash && repoHash) {
          if (masterHash === repoHash) {
            status = 'identical'
            identical++
          } else {
            status = 'diverged'
            diverged++
          }
        } else if (masterHash && !repoHash) {
          status = 'master-only'
          masterOnly++
        } else {
          status = 'repo-only'
          repoOnly++
        }

        fileResults.push({
          file: filePath,
          masterHash: masterHash ? masterHash.slice(0, 12) : '-',
          repoHash: repoHash ? repoHash.slice(0, 12) : '-',
          status,
        })
      }

      totalIdentical += identical
      totalDiverged += diverged
      totalMasterOnly += masterOnly
      totalRepoOnly += repoOnly

      // Print package/repo header
      console.log(`  ${pkgName} -> ${repo.name}`)
      console.log('  ' + '-'.repeat(50))
      console.log(`  Source: ${relative(root, repoPkgDir)}`)
      console.log(`  Files: ${identical} identical, ${diverged} diverged, ${masterOnly} master-only, ${repoOnly} repo-only`)

      if (verbose || diverged > 0 || masterOnly > 0 || repoOnly > 0) {
        console.log()

        // Column widths
        const fileWidth = Math.max(6, ...fileResults.map(r => r.file.length))
        const hashWidth = 12

        const header = [
          '    ',
          'File'.padEnd(fileWidth),
          ' | ',
          'Master'.padEnd(hashWidth),
          ' | ',
          'Repo'.padEnd(hashWidth),
          ' | ',
          'Status',
        ].join('')

        console.log(header)
        console.log('    ' + '-'.repeat(header.length - 4))

        for (const r of fileResults) {
          // In non-verbose mode, skip identical files
          if (!verbose && r.status === 'identical') continue

          const statusLabel = formatStatus(r.status)
          console.log([
            '    ',
            r.file.padEnd(fileWidth),
            ' | ',
            r.masterHash.padEnd(hashWidth),
            ' | ',
            r.repoHash.padEnd(hashWidth),
            ' | ',
            statusLabel,
          ].join(''))
        }
      }

      console.log()
    }
  }

  // Grand total
  console.log('  ' + '='.repeat(50))
  console.log('  TOTAL SUMMARY')
  console.log(`    Identical:   ${totalIdentical}`)
  console.log(`    Diverged:    ${totalDiverged}`)
  console.log(`    Master-only: ${totalMasterOnly}`)
  console.log(`    Repo-only:   ${totalRepoOnly}`)

  if (totalDiverged > 0) {
    console.log()
    console.log('  Diverged files need review - master copy may have fixes not in repo.')
  }
  if (totalRepoOnly > 0) {
    console.log('  Repo-only files may contain local customizations not yet upstreamed.')
  }

  console.log()
}

/**
 * Recursively collect files and their SHA-256 hashes from a directory.
 * Returns Map<relativePath, sha256hex>
 */
function collectFiles(dir, baseDir) {
  const result = new Map()

  if (!existsSync(dir)) return result

  try {
    const entries = readdirSync(dir)

    for (const entry of entries) {
      // Skip common non-source directories and files
      if (entry === 'node_modules' || entry === '.git' || entry === 'dist' || entry === '.turbo') continue

      const fullPath = join(dir, entry)
      const relPath = relative(baseDir, fullPath).replace(/\\/g, '/')

      try {
        const stat = statSync(fullPath)

        if (stat.isDirectory()) {
          const subFiles = collectFiles(fullPath, baseDir)
          for (const [k, v] of subFiles) {
            result.set(k, v)
          }
        } else if (stat.isFile()) {
          const content = readFileSync(fullPath)
          const hash = createHash('sha256').update(content).digest('hex')
          result.set(relPath, hash)
        }
      } catch {
        // skip unreadable entries
      }
    }
  } catch {
    // skip unreadable directories
  }

  return result
}

/**
 * Format a status string for display
 */
function formatStatus(status) {
  switch (status) {
    case 'identical':   return 'IDENTICAL'
    case 'diverged':    return 'DIVERGED'
    case 'master-only': return 'MASTER-ONLY'
    case 'repo-only':   return 'REPO-ONLY'
    default:            return status
  }
}

