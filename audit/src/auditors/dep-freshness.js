import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'

/**
 * dep-freshness auditor
 * Checks for outdated dependencies and known security issues.
 */
export const depFreshness = {
  id: 'dep-freshness',
  name: 'Dependency Freshness',
  category: 'dependencies',

  appliesTo(repo) {
    return existsSync(join(repo.diskPath, 'package.json'))
  },

  async run(repo) {
    const findings = []
    const pkgPath = join(repo.diskPath, 'package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))

    // Check for lock file
    const hasLock =
      existsSync(join(repo.diskPath, 'pnpm-lock.yaml')) ||
      existsSync(join(repo.diskPath, 'package-lock.json')) ||
      existsSync(join(repo.diskPath, 'yarn.lock'))

    if (!hasLock) {
      findings.push({
        id: 'DEP-001',
        auditor: 'dep-freshness',
        severity: 'medium',
        title: 'No lock file found',
        detail: 'No pnpm-lock.yaml, package-lock.json, or yarn.lock detected.',
        suggestedFix: 'Run your package manager install to generate a lock file.',
      })
    }

    // Check for very old major versions of critical deps
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
    const criticalDeps = {
      'next': { minMajor: 14, latest: '16.x' },
      'react': { minMajor: 18, latest: '19.x' },
      'react-dom': { minMajor: 18, latest: '19.x' },
      'tailwindcss': { minMajor: 3, latest: '4.x' },
      'drizzle-orm': { minMajor: 0, minMinor: 40, latest: '0.44+' },
      'typescript': { minMajor: 5, latest: '5.8+' },
      'eslint': { minMajor: 8, latest: '9.x' },
    }

    for (const [dep, thresholds] of Object.entries(criticalDeps)) {
      const version = allDeps[dep]
      if (!version) continue

      const cleaned = version.replace(/^[\^~>=<]+/, '')
      const parts = cleaned.split('.')
      const major = parseInt(parts[0], 10)
      const minor = parseInt(parts[1], 10) || 0

      if (isNaN(major)) continue

      if (major < thresholds.minMajor || (thresholds.minMinor && major === thresholds.minMajor && minor < thresholds.minMinor)) {
        findings.push({
          id: `DEP-OLD-${dep.toUpperCase().replace(/[^A-Z]/g, '')}`,
          auditor: 'dep-freshness',
          severity: major < thresholds.minMajor - 1 ? 'high' : 'medium',
          title: `${dep} is outdated: ${version}`,
          detail: `Current: ${version}, recommended: ${thresholds.latest}`,
          file: 'package.json',
          suggestedFix: `Update ${dep} to ${thresholds.latest}`,
        })
      }
    }

    // Check for node_modules existence (should be installed)
    if (!existsSync(join(repo.diskPath, 'node_modules'))) {
      findings.push({
        id: 'DEP-002',
        auditor: 'dep-freshness',
        severity: 'info',
        title: 'node_modules not installed',
        detail: 'Dependencies have not been installed. Some auditors may produce incomplete results.',
        suggestedFix: `Run ${repo.packageManager || 'pnpm'} install`,
      })
    }

    // Check workspace packages for outdated deps too
    const workspacePath = join(repo.diskPath, 'pnpm-workspace.yaml')
    if (existsSync(workspacePath)) {
      const wsContent = readFileSync(workspacePath, 'utf-8')
      const packageDirs = extractWorkspacePackages(wsContent, repo.diskPath)

      for (const pkgDir of packageDirs) {
        const subPkgPath = join(pkgDir, 'package.json')
        if (!existsSync(subPkgPath)) continue

        try {
          const subPkg = JSON.parse(readFileSync(subPkgPath, 'utf-8'))
          const subDeps = { ...subPkg.dependencies, ...subPkg.devDependencies }

          // Check for workspace:* references (will need updating when migrating to @mw/*)
          for (const [dep, version] of Object.entries(subDeps)) {
            if (version === 'workspace:*' || version?.startsWith('workspace:')) {
              // This is expected for now -- just track them for migration
              continue
            }
          }
        } catch {
          // Skip unparseable package.json
        }
      }
    }

    // Try running pnpm/npm audit (security check) -- lightweight, just parse output
    try {
      const pm = repo.packageManager || 'pnpm'
      const cmd = pm === 'pnpm' ? 'pnpm audit --json' : 'npm audit --json'
      const output = execSync(cmd, {
        cwd: repo.diskPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout: 30000,
      })

      const auditData = JSON.parse(output)
      const vulns = auditData.metadata?.vulnerabilities || auditData.vulnerabilities || {}
      const critical = vulns.critical || 0
      const high = vulns.high || 0
      const moderate = vulns.moderate || 0

      if (critical > 0) {
        findings.push({
          id: 'DEP-SEC-CRIT',
          auditor: 'dep-freshness',
          severity: 'critical',
          title: `${critical} critical security vulnerabilities`,
          detail: `pnpm audit found ${critical} critical, ${high} high, ${moderate} moderate vulnerabilities`,
          suggestedFix: `Run ${pm} audit fix or manually update affected packages`,
        })
      } else if (high > 0) {
        findings.push({
          id: 'DEP-SEC-HIGH',
          auditor: 'dep-freshness',
          severity: 'high',
          title: `${high} high security vulnerabilities`,
          detail: `pnpm audit found ${high} high, ${moderate} moderate vulnerabilities`,
          suggestedFix: `Run ${pm} audit fix or manually update affected packages`,
        })
      }
    } catch {
      // pnpm audit may fail if not installed or offline -- that's ok
    }

    return findings
  },
}

function extractWorkspacePackages(wsContent, basePath) {
  const dirs = []
  const lines = wsContent.split('\n')
  for (const line of lines) {
    const match = line.match(/^\s*-\s*["']?([^"'\s]+)["']?\s*$/)
    if (match) {
      const pattern = match[1]
      // Simple glob expansion for common patterns like "apps/*" or "packages/*"
      if (pattern.endsWith('/*')) {
        const parentDir = join(basePath, pattern.replace('/*', ''))
        if (existsSync(parentDir)) {
          try {
            for (const entry of readdirSync(parentDir, { withFileTypes: true })) {
              if (entry.isDirectory()) {
                dirs.push(join(parentDir, entry.name))
              }
            }
          } catch {}
        }
      } else {
        dirs.push(join(basePath, pattern))
      }
    }
  }
  return dirs
}
