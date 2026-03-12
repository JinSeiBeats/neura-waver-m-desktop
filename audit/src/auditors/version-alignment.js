import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * version-alignment auditor
 * Detects version skew for key dependencies across the ecosystem.
 * Runs once collecting data from ALL repos, then reports misalignments.
 */

// Key deps to track alignment for
const TRACKED_DEPS = [
  'next', 'react', 'react-dom', 'tailwindcss', 'drizzle-orm',
  'typescript', 'eslint', 'next-auth', 'zod', 'bullmq',
  '@react-email/components', '@react-email/render', 'jose',
  'next-intl', 'zustand', 'lucide-react', 'turbo',
]

export const versionAlignment = {
  id: 'version-alignment',
  name: 'Version Alignment',
  category: 'dependencies',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference' && existsSync(join(repo.diskPath, 'package.json'))
  },

  async run(repo, registry) {
    const findings = []

    // Collect versions from this repo and all its workspace packages
    const versions = collectVersions(repo.diskPath)

    // Collect versions from all other ecosystem repos for comparison
    const otherRepos = registry.repos.filter(r =>
      r.exists &&
      r.type !== 'reference' &&
      r.name !== repo.name &&
      existsSync(join(r.diskPath, 'package.json'))
    )

    const ecosystemVersions = new Map() // dep -> Map<version, repo[]>
    for (const dep of TRACKED_DEPS) {
      ecosystemVersions.set(dep, new Map())
    }

    // Add current repo's versions
    for (const [dep, version] of versions) {
      if (!ecosystemVersions.has(dep)) continue
      const depMap = ecosystemVersions.get(dep)
      if (!depMap.has(version)) depMap.set(version, [])
      depMap.get(version).push(repo.name)
    }

    // Add other repos' versions
    for (const other of otherRepos) {
      const otherVersions = collectVersions(other.diskPath)
      for (const [dep, version] of otherVersions) {
        if (!ecosystemVersions.has(dep)) continue
        const depMap = ecosystemVersions.get(dep)
        if (!depMap.has(version)) depMap.set(version, [])
        depMap.get(version).push(other.name)
      }
    }

    // Report misalignments where this repo differs from the majority
    for (const [dep, versionMap] of ecosystemVersions) {
      if (versionMap.size <= 1) continue // All aligned or no one uses it

      const thisRepoVersion = versions.get(dep)
      if (!thisRepoVersion) continue // This repo doesn't use this dep

      // Find the most common version
      let maxCount = 0
      let majorityVersion = null
      for (const [version, repos] of versionMap) {
        if (repos.length > maxCount) {
          maxCount = repos.length
          majorityVersion = version
        }
      }

      if (thisRepoVersion !== majorityVersion && majorityVersion) {
        const majorityRepos = versionMap.get(majorityVersion)
        const isMajorDiff = getMajor(thisRepoVersion) !== getMajor(majorityVersion)

        findings.push({
          id: `ALIGN-${dep.toUpperCase().replace(/[^A-Z]/g, '')}`,
          auditor: 'version-alignment',
          severity: isMajorDiff ? 'high' : 'medium',
          title: `${dep} version skew: ${thisRepoVersion} vs ${majorityVersion}`,
          detail: `This repo uses ${dep}@${thisRepoVersion}, but ${majorityRepos.length} other repos use ${majorityVersion} (${majorityRepos.slice(0, 3).join(', ')}${majorityRepos.length > 3 ? '...' : ''})`,
          file: 'package.json',
          suggestedFix: `Align ${dep} to ${majorityVersion}`,
        })
      }
    }

    return findings
  },
}

/**
 * Collect dependency versions from a repo root and its workspace packages.
 * Returns Map<depName, cleanedVersion>
 */
function collectVersions(repoPath) {
  const versions = new Map()

  // Root package.json
  collectFromPkgJson(join(repoPath, 'package.json'), versions)

  // Workspace packages
  const wsPath = join(repoPath, 'pnpm-workspace.yaml')
  if (existsSync(wsPath)) {
    const wsContent = readFileSync(wsPath, 'utf-8')
    const patterns = extractPatterns(wsContent)

    for (const pattern of patterns) {
      if (pattern.endsWith('/*')) {
        const parentDir = join(repoPath, pattern.replace('/*', ''))
        if (existsSync(parentDir)) {
          try {
            for (const entry of readdirSync(parentDir, { withFileTypes: true })) {
              if (entry.isDirectory()) {
                collectFromPkgJson(join(parentDir, entry.name, 'package.json'), versions)
              }
            }
          } catch {}
        }
      }
    }
  }

  return versions
}

function collectFromPkgJson(pkgPath, versions) {
  if (!existsSync(pkgPath)) return
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
    for (const [dep, version] of Object.entries(allDeps)) {
      if (!TRACKED_DEPS.includes(dep)) continue
      if (version?.startsWith('workspace:')) continue
      const cleaned = version.replace(/^[\^~>=<]+/, '')
      // Keep the highest version if multiple packages specify different versions
      if (!versions.has(dep) || compareVersions(cleaned, versions.get(dep)) > 0) {
        versions.set(dep, cleaned)
      }
    }
  } catch {}
}

function extractPatterns(wsContent) {
  const patterns = []
  for (const line of wsContent.split('\n')) {
    const match = line.match(/^\s*-\s*["']?([^"'\s]+)["']?\s*$/)
    if (match) patterns.push(match[1])
  }
  return patterns
}

function getMajor(version) {
  return parseInt(version.split('.')[0], 10) || 0
}

function compareVersions(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0)
    if (diff !== 0) return diff
  }
  return 0
}
