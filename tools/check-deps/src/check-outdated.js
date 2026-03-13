import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'
import { header, c, jsonOutput } from '../../_shared/utils.js'

const CRITICAL_DEPS = {
  'next': { minMajor: 14, latest: '16.x' },
  'react': { minMajor: 18, latest: '19.x' },
  'react-dom': { minMajor: 18, latest: '19.x' },
  'tailwindcss': { minMajor: 3, latest: '4.x' },
  'drizzle-orm': { minMajor: 0, minMinor: 40, latest: '0.44+' },
  'typescript': { minMajor: 5, latest: '5.8+' },
  'eslint': { minMajor: 8, latest: '9.x' },
}

export async function checkOutdated(repos, opts) {
  const results = []

  header('Dependency Freshness Check')

  for (const repo of repos) {
    const pkgPath = join(repo.diskPath, 'package.json')
    if (!existsSync(pkgPath)) continue

    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
    const issues = []

    // Check critical deps
    for (const [dep, thresholds] of Object.entries(CRITICAL_DEPS)) {
      const version = allDeps[dep]
      if (!version) continue

      const cleaned = version.replace(/^[\^~>=<]+/, '')
      const parts = cleaned.split('.')
      const major = parseInt(parts[0], 10)
      const minor = parseInt(parts[1], 10) || 0

      if (isNaN(major)) continue

      const outdated = major < thresholds.minMajor ||
        (thresholds.minMinor && major === thresholds.minMajor && minor < thresholds.minMinor)

      if (outdated) {
        issues.push({
          dep,
          current: version,
          recommended: thresholds.latest,
          severity: major < thresholds.minMajor - 1 ? 'high' : 'medium',
        })
      }
    }

    // Check lock file
    const hasLock =
      existsSync(join(repo.diskPath, 'pnpm-lock.yaml')) ||
      existsSync(join(repo.diskPath, 'package-lock.json')) ||
      existsSync(join(repo.diskPath, 'yarn.lock'))

    // Try pnpm outdated for detailed info
    let outdatedPkgs = []
    if (opts.verbose) {
      try {
        const output = execSync('pnpm outdated --json', {
          cwd: repo.diskPath,
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'pipe'],
          timeout: 30000,
        })
        outdatedPkgs = Object.entries(JSON.parse(output) || {})
      } catch {
        // pnpm outdated exits non-zero when packages are outdated
      }
    }

    results.push({
      repo: repo.name,
      ecosystem: repo.ecosystem,
      hasLock,
      issues,
      outdatedCount: outdatedPkgs.length,
    })

    // Print
    const icon = issues.length === 0 ? `${c.green}✓${c.reset}` : `${c.yellow}!${c.reset}`
    console.log(`  ${icon} ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    if (!hasLock) {
      console.log(`    ${c.yellow}⚠ No lock file${c.reset}`)
    }

    for (const issue of issues) {
      const color = issue.severity === 'high' ? c.red : c.yellow
      console.log(`    ${color}${issue.dep}: ${issue.current} → ${issue.recommended}${c.reset}`)
    }

    if (issues.length === 0) {
      console.log(`    ${c.dim}All critical deps up to date${c.reset}`)
    }
  }

  // Summary
  const totalIssues = results.reduce((sum, r) => sum + r.issues.length, 0)
  const reposWithIssues = results.filter(r => r.issues.length > 0).length
  console.log(`\n  ${c.bold}Summary:${c.reset} ${totalIssues} outdated deps across ${reposWithIssues}/${results.length} repos`)

  if (opts.json) jsonOutput(results)
  return results
}
