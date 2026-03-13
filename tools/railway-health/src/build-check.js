import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverServices } from './discover-services.js'

// Common error patterns in build output
const ERROR_PATTERNS = [
  { pattern: /Type error:/i, severity: 'high', label: 'TypeScript error' },
  { pattern: /Module not found/i, severity: 'high', label: 'Missing module' },
  { pattern: /Cannot find module/i, severity: 'high', label: 'Missing module' },
  { pattern: /FATAL ERROR/i, severity: 'critical', label: 'Fatal error' },
  { pattern: /out of memory/i, severity: 'critical', label: 'OOM' },
  { pattern: /ERR_PNPM_/i, severity: 'high', label: 'pnpm error' },
  { pattern: /error TS\d+/i, severity: 'high', label: 'TypeScript error' },
  { pattern: /Build failed/i, severity: 'high', label: 'Build failure' },
  { pattern: /Warning:/i, severity: 'low', label: 'Warning' },
  { pattern: /deprecated/i, severity: 'low', label: 'Deprecation' },
]

/**
 * Check build configurations and detect potential issues.
 */
export async function buildCheck(repos, opts) {
  header('Build Configuration Check')

  const results = []

  for (const repo of repos) {
    const services = discoverServices(repo)
    if (services.length === 0) continue

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${services.length} services)${c.reset}`)

    for (const service of services) {
      const issues = []
      const servicePath = service.path
        ? join(repo.diskPath, service.path)
        : repo.diskPath

      // Check Dockerfile issues
      const dockerfilePath = join(servicePath, 'Dockerfile')
      if (existsSync(dockerfilePath)) {
        const content = readFileSync(dockerfilePath, 'utf-8')
        checkDockerfile(content, issues)
      }

      // Check for .dockerignore
      if (existsSync(dockerfilePath) && !existsSync(join(servicePath, '.dockerignore'))) {
        issues.push({
          severity: 'medium',
          label: 'Missing .dockerignore',
          detail: 'Dockerfile exists but no .dockerignore. Build context may include unnecessary files.',
        })
      }

      // Check railway.toml for common issues
      const railwayToml = join(servicePath, 'railway.toml')
      if (existsSync(railwayToml)) {
        const content = readFileSync(railwayToml, 'utf-8')
        if (!content.includes('healthcheckPath')) {
          issues.push({
            severity: 'medium',
            label: 'No healthcheck',
            detail: 'railway.toml has no healthcheckPath. Railway cannot verify deployment health.',
          })
        }
      }

      // Check build scripts in package.json
      const pkgPath = join(servicePath, 'package.json')
      if (existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
          if (!pkg.scripts?.build) {
            issues.push({
              severity: 'low',
              label: 'No build script',
              detail: 'package.json has no "build" script.',
            })
          }
        } catch {}
      }

      // Print results
      if (issues.length === 0) {
        console.log(`    ${c.green}✓${c.reset} ${service.name}: build config OK`)
      } else {
        for (const issue of issues) {
          const color = issue.severity === 'high' || issue.severity === 'critical' ? c.red : c.yellow
          console.log(`    ${color}${issue.severity === 'low' ? '⚠' : '✗'}${c.reset} ${service.name}: ${issue.label}`)
          if (opts.verbose) console.log(`      ${c.dim}${issue.detail}${c.reset}`)
        }
      }

      results.push({
        repo: repo.name,
        service: service.name,
        issueCount: issues.length,
        issues,
      })
    }
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No deployable services found.${c.reset}`)
  } else {
    const totalIssues = results.reduce((sum, r) => sum + r.issueCount, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${totalIssues} build issues across ${results.length} services`)
  }

  if (opts.json) jsonOutput(results)
  return results
}

function checkDockerfile(content, issues) {
  const lines = content.split('\n')

  // Check for :latest tag
  for (const line of lines) {
    if (/^FROM\s+\S+:latest/i.test(line)) {
      issues.push({
        severity: 'medium',
        label: 'Uses :latest tag',
        detail: `"${line.trim()}" — Pin to a specific version for reproducible builds.`,
      })
    }
  }

  // Check for COPY .env
  if (content.includes('COPY .env') || content.includes('COPY *.env')) {
    issues.push({
      severity: 'high',
      label: 'Copies .env into image',
      detail: 'COPY .env found in Dockerfile. Secrets should be injected via env vars, not baked into images.',
    })
  }

  // Check for multi-stage build (recommended)
  const fromCount = lines.filter(l => /^FROM\s/i.test(l)).length
  if (fromCount < 2 && content.length > 500) {
    issues.push({
      severity: 'low',
      label: 'No multi-stage build',
      detail: 'Consider using multi-stage builds to reduce image size.',
    })
  }
}
