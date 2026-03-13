import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'

const TRACKED_DEPS = [
  'next', 'react', 'react-dom', 'tailwindcss', 'drizzle-orm',
  'typescript', 'eslint', 'next-auth', 'zod', 'bullmq',
  '@react-email/components', '@react-email/render', 'jose',
  'next-intl', 'zustand', 'lucide-react', 'turbo',
]

export async function fixDeps(repos, registry, opts) {
  const willApply = opts.apply && !opts.dryRun
  header(willApply ? 'Fixing Dependency Alignment' : 'Fix Preview (dry-run)')

  if (!willApply) {
    console.log(`  ${c.dim}Pass --apply to write changes. Default is dry-run.${c.reset}\n`)
  }

  // Collect majority versions
  const depVersions = new Map()
  for (const dep of TRACKED_DEPS) depVersions.set(dep, new Map())

  for (const repo of repos) {
    const versions = collectAllVersions(repo.diskPath)
    for (const [dep, version] of versions) {
      if (!depVersions.has(dep)) continue
      const vMap = depVersions.get(dep)
      if (!vMap.has(version)) vMap.set(version, [])
      vMap.get(version).push(repo.name)
    }
  }

  // Determine majority version for each dep
  const majorityVersions = new Map()
  for (const [dep, vMap] of depVersions) {
    if (vMap.size === 0) continue
    let maxCount = 0
    let majority = null
    for (const [version, repoNames] of vMap) {
      if (repoNames.length > maxCount) {
        maxCount = repoNames.length
        majority = version
      }
    }
    if (majority) majorityVersions.set(dep, majority)
  }

  const changes = []

  for (const repo of repos) {
    const pkgFiles = findAllPackageJsons(repo.diskPath)

    for (const pkgPath of pkgFiles) {
      try {
        const raw = readFileSync(pkgPath, 'utf-8')
        const pkg = JSON.parse(raw)
        let modified = false

        for (const section of ['dependencies', 'devDependencies']) {
          if (!pkg[section]) continue
          for (const [dep, version] of Object.entries(pkg[section])) {
            if (!TRACKED_DEPS.includes(dep)) continue
            if (version?.startsWith('workspace:')) continue

            const cleaned = version.replace(/^[\^~>=<]+/, '')
            const majority = majorityVersions.get(dep)
            if (!majority || cleaned === majority) continue

            const prefix = version.match(/^[\^~>=<]+/)?.[0] || '^'
            const newVersion = `${prefix}${majority}`
            const relPath = pkgPath.replace(repo.diskPath, '').replace(/\\/g, '/')

            changes.push({
              repo: repo.name,
              file: relPath,
              dep,
              from: version,
              to: newVersion,
            })

            if (willApply) {
              pkg[section][dep] = newVersion
              modified = true
            }
          }
        }

        if (modified) {
          writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8')
        }
      } catch {}
    }
  }

  if (changes.length === 0) {
    console.log(`  ${c.green}✓ No alignment fixes needed.${c.reset}`)
  } else {
    for (const change of changes) {
      const action = willApply ? `${c.green}FIXED${c.reset}` : `${c.yellow}WOULD FIX${c.reset}`
      console.log(`  ${action} ${c.bold}${change.repo}${c.reset}${change.file}`)
      console.log(`    ${change.dep}: ${c.red}${change.from}${c.reset} → ${c.green}${change.to}${c.reset}`)
    }

    console.log(`\n  ${c.bold}Summary:${c.reset} ${changes.length} changes ${willApply ? 'applied' : 'pending'}`)
    if (!willApply) {
      console.log(`  ${c.dim}Run with --apply to write changes.${c.reset}`)
    }
  }

  if (opts.json) jsonOutput(changes)
  return changes
}

function findAllPackageJsons(repoPath) {
  const results = [join(repoPath, 'package.json')].filter(p => existsSync(p))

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
                const pkgPath = join(parentDir, entry.name, 'package.json')
                if (existsSync(pkgPath)) results.push(pkgPath)
              }
            }
          } catch {}
        }
      }
    }
  }

  return results
}

function collectAllVersions(repoPath) {
  const versions = new Map()
  for (const pkgPath of findAllPackageJsons(repoPath)) {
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
  return versions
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
