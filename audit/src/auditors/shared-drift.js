import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

/**
 * shared-drift auditor
 * Compares known-shared files between repos using file hashes,
 * checks shared package versions, and compares key config files.
 */

// Files that SHOULD be identical (or very similar) across repos
const SHARED_CONFIG_FILES = [
  'tsconfig.json',
  '.prettierrc',
  '.prettierrc.json',
  '.editorconfig',
]

// Key shared packages that should be version-aligned
const SHARED_PACKAGES = [
  '@mw/shared-lib', '@mw/config', '@mw/auth-nextauth',
  '@mw/ui-base', '@mw/ui-admin', '@mw/ui-seo', '@mw/ui-auth',
  '@mw/ui-consent', '@mw/ui-tracking', '@mw/ui-shared',
  '@mw/product-config', '@mw/tsconfig',
]

export const sharedDrift = {
  id: 'shared-drift',
  name: 'Shared Code Drift',
  category: 'consistency',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference'
  },

  async run(repo, registry) {
    const findings = []
    const p = repo.diskPath

    // Get other ecosystem repos for comparison
    const otherRepos = registry.repos.filter(r =>
      r.exists &&
      r.type !== 'reference' &&
      r.name !== repo.name
    )

    // 1. Compare shared config files across repos
    for (const configFile of SHARED_CONFIG_FILES) {
      const thisPath = join(p, configFile)
      if (!existsSync(thisPath)) continue

      const thisHash = hashFile(thisPath)
      if (!thisHash) continue

      const divergedFrom = []
      const matchedWith = []

      for (const other of otherRepos) {
        const otherPath = join(other.diskPath, configFile)
        if (!existsSync(otherPath)) continue

        const otherHash = hashFile(otherPath)
        if (!otherHash) continue

        if (otherHash === thisHash) {
          matchedWith.push(other.name)
        } else {
          divergedFrom.push(other.name)
        }
      }

      // Only report if there are repos to compare with AND this repo diverges from the majority
      const totalCompared = divergedFrom.length + matchedWith.length
      if (totalCompared > 0 && divergedFrom.length > 0 && divergedFrom.length >= matchedWith.length) {
        findings.push({
          id: `DRIFT-CFG-${configFile.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 10)}`,
          auditor: 'shared-drift',
          severity: 'medium',
          title: `${configFile} diverges from ${divergedFrom.length} repo(s)`,
          detail: `This repo's ${configFile} differs from: ${divergedFrom.slice(0, 5).join(', ')}${divergedFrom.length > 5 ? '...' : ''}. Matches with: ${matchedWith.length > 0 ? matchedWith.join(', ') : 'none'}.`,
          file: configFile,
          suggestedFix: `Review ${configFile} differences and align where appropriate.`,
        })
      }
    }

    // 2. Check shared @mw/* package versions across repos
    const thisPkgVersions = collectSharedPackageVersions(p)

    for (const other of otherRepos) {
      const otherVersions = collectSharedPackageVersions(other.diskPath)

      for (const [pkg, thisVersion] of thisPkgVersions) {
        const otherVersion = otherVersions.get(pkg)
        if (!otherVersion) continue
        if (thisVersion === otherVersion) continue

        // Skip workspace:* references
        if (thisVersion.startsWith('workspace:') || otherVersion.startsWith('workspace:')) continue

        findings.push({
          id: `DRIFT-PKG-${pkg.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 10)}-${other.name.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 6)}`,
          auditor: 'shared-drift',
          severity: 'high',
          title: `${pkg} version mismatch: ${thisVersion} vs ${otherVersion} (${other.name})`,
          detail: `This repo uses ${pkg}@${thisVersion} but ${other.name} uses ${otherVersion}.`,
          file: 'package.json',
          suggestedFix: `Align ${pkg} version across repos.`,
        })
      }
    }

    // 3. Compare ESLint configs (structural comparison)
    const eslintConfigs = ['eslint.config.js', 'eslint.config.mjs', '.eslintrc.json', '.eslintrc.js']
    for (const eslintFile of eslintConfigs) {
      const thisPath = join(p, eslintFile)
      if (!existsSync(thisPath)) continue

      const thisHash = hashFile(thisPath)
      if (!thisHash) continue

      const diverged = []
      for (const other of otherRepos) {
        const otherPath = join(other.diskPath, eslintFile)
        if (!existsSync(otherPath)) continue

        const otherHash = hashFile(otherPath)
        if (otherHash && otherHash !== thisHash) {
          diverged.push(other.name)
        }
      }

      if (diverged.length > 0) {
        findings.push({
          id: `DRIFT-ESLINT-${eslintFile.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
          auditor: 'shared-drift',
          severity: 'low',
          title: `${eslintFile} differs from ${diverged.length} repo(s)`,
          detail: `ESLint config diverges from: ${diverged.slice(0, 5).join(', ')}${diverged.length > 5 ? '...' : ''}`,
          file: eslintFile,
          suggestedFix: 'Consider using a shared ESLint config package (@mw/eslint-config).',
        })
      }

      break // Only check the first ESLint config found
    }

    return findings
  },
}

/**
 * Hash a file's content with SHA-256.
 */
function hashFile(filePath) {
  try {
    const content = readFileSync(filePath, 'utf-8')
    // Normalize line endings for cross-platform comparison
    const normalized = content.replace(/\r\n/g, '\n').trim()
    return createHash('sha256').update(normalized).digest('hex')
  } catch {
    return null
  }
}

/**
 * Collect versions of shared @mw/* packages from package.json.
 */
function collectSharedPackageVersions(repoPath) {
  const versions = new Map()
  const pkgPath = join(repoPath, 'package.json')

  if (!existsSync(pkgPath)) return versions

  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }

    for (const pkgName of SHARED_PACKAGES) {
      if (allDeps[pkgName]) {
        versions.set(pkgName, allDeps[pkgName])
      }
    }
  } catch {}

  return versions
}
