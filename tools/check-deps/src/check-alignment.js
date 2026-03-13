import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'

const TRACKED_DEPS = [
  'next', 'react', 'react-dom', 'tailwindcss', 'drizzle-orm',
  'typescript', 'eslint', 'next-auth', 'zod', 'bullmq',
  '@react-email/components', '@react-email/render', 'jose',
  'next-intl', 'zustand', 'lucide-react', 'turbo',
]

export async function checkAlignment(repos, registry, opts) {
  header('Version Alignment Check')

  // Collect all versions across ecosystem
  const depVersions = new Map() // dep -> Map<cleanedVersion, repoNames[]>

  for (const dep of TRACKED_DEPS) {
    depVersions.set(dep, new Map())
  }

  for (const repo of repos) {
    const versions = collectVersions(repo.diskPath)
    for (const [dep, version] of versions) {
      if (!depVersions.has(dep)) continue
      const vMap = depVersions.get(dep)
      if (!vMap.has(version)) vMap.set(version, [])
      vMap.get(version).push(repo.name)
    }
  }

  const misalignments = []

  for (const [dep, vMap] of depVersions) {
    if (vMap.size <= 1) continue // All aligned

    // Find majority version
    let maxCount = 0
    let majorityVersion = null
    for (const [version, repoNames] of vMap) {
      if (repoNames.length > maxCount) {
        maxCount = repoNames.length
        majorityVersion = version
      }
    }

    const deviants = []
    for (const [version, repoNames] of vMap) {
      if (version !== majorityVersion) {
        deviants.push({ version, repos: repoNames })
      }
    }

    if (deviants.length > 0) {
      misalignments.push({
        dep,
        majorityVersion,
        majorityCount: maxCount,
        deviants,
      })
    }
  }

  if (misalignments.length === 0) {
    console.log(`  ${c.green}✓ All tracked dependencies are aligned across the ecosystem.${c.reset}`)
  } else {
    console.log(`  ${c.yellow}Found ${misalignments.length} misaligned dependencies:${c.reset}\n`)

    for (const m of misalignments) {
      console.log(`  ${c.bold}${m.dep}${c.reset} ${c.dim}(majority: ${m.majorityVersion} in ${m.majorityCount} repos)${c.reset}`)
      for (const d of m.deviants) {
        const isMajorDiff = getMajor(d.version) !== getMajor(m.majorityVersion)
        const color = isMajorDiff ? c.red : c.yellow
        console.log(`    ${color}${d.version}${c.reset} ← ${d.repos.join(', ')}`)
      }
    }

    const totalDeviants = misalignments.reduce((sum, m) => sum + m.deviants.length, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${misalignments.length} deps with ${totalDeviants} version deviations`)
  }

  if (opts.json) jsonOutput(misalignments)
  return misalignments
}

function collectVersions(repoPath) {
  const versions = new Map()
  collectFromPkgJson(join(repoPath, 'package.json'), versions)

  // Workspace packages
  const wsPath = join(repoPath, 'pnpm-workspace.yaml')
  if (existsSync(wsPath)) {
    const wsContent = readFileSync(wsPath, 'utf-8')
    for (const line of wsContent.split('\n')) {
      const match = line.match(/^\s*-\s*["']?([^"'\s]+)["']?\s*$/)
      if (!match) continue
      const pattern = match[1]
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
      if (!versions.has(dep) || compareVersions(cleaned, versions.get(dep)) > 0) {
        versions.set(dep, cleaned)
      }
    }
  } catch {}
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
