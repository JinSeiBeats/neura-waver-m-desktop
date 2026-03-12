import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * structure auditor
 * Checks monorepo conventions, file structure, and configuration compliance.
 */
export const structure = {
  id: 'structure',
  name: 'Structure Compliance',
  category: 'structure',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference'
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // 1. Check for pnpm-workspace.yaml in monorepos
    if (repo.type === 'monorepo') {
      if (!existsSync(join(p, 'pnpm-workspace.yaml'))) {
        findings.push({
          id: 'STRUCT-001',
          auditor: 'structure',
          severity: 'high',
          title: 'Missing pnpm-workspace.yaml',
          detail: 'Monorepo declared but no pnpm-workspace.yaml found.',
          suggestedFix: 'Add pnpm-workspace.yaml with packages and apps globs.',
        })
      }

      if (!existsSync(join(p, 'turbo.json'))) {
        findings.push({
          id: 'STRUCT-002',
          auditor: 'structure',
          severity: 'medium',
          title: 'Missing turbo.json',
          detail: 'Monorepo should have turbo.json for build orchestration.',
          suggestedFix: 'Add turbo.json with build/lint/test task definitions.',
        })
      }
    }

    // 2. Check for .gitignore
    if (!existsSync(join(p, '.gitignore'))) {
      findings.push({
        id: 'STRUCT-003',
        auditor: 'structure',
        severity: 'medium',
        title: 'Missing .gitignore',
        detail: 'No .gitignore found. Risk of committing node_modules, .env, etc.',
        suggestedFix: 'Add .gitignore with node_modules/, .env, dist/, .turbo/',
      })
    } else {
      // Check .gitignore covers critical patterns
      const gitignore = readFileSync(join(p, '.gitignore'), 'utf-8')
      const requiredPatterns = ['node_modules', '.env']
      for (const pattern of requiredPatterns) {
        if (!gitignore.includes(pattern)) {
          findings.push({
            id: `STRUCT-GI-${pattern.toUpperCase().replace(/[^A-Z]/g, '')}`,
            auditor: 'structure',
            severity: 'high',
            title: `.gitignore missing "${pattern}" pattern`,
            detail: `The .gitignore does not contain "${pattern}". This could lead to accidental exposure.`,
            file: '.gitignore',
            suggestedFix: `Add "${pattern}" to .gitignore`,
          })
        }
      }
    }

    // 3. Check package.json conventions
    const pkgPath = join(p, 'package.json')
    if (existsSync(pkgPath)) {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))

      // packageManager field
      if (!pkg.packageManager) {
        findings.push({
          id: 'STRUCT-004',
          auditor: 'structure',
          severity: 'low',
          title: 'Missing packageManager field in package.json',
          detail: 'Specifying "packageManager" ensures consistent package manager versions via corepack.',
          file: 'package.json',
          suggestedFix: 'Add "packageManager": "pnpm@10.6.2" to package.json',
        })
      }

      // private field for root
      if (repo.type === 'monorepo' && !pkg.private) {
        findings.push({
          id: 'STRUCT-005',
          auditor: 'structure',
          severity: 'medium',
          title: 'Root package.json not marked private',
          detail: 'Monorepo root should have "private": true to prevent accidental publishing.',
          file: 'package.json',
          suggestedFix: 'Add "private": true to root package.json',
        })
      }
    }

    // 4. Check for .env file committed (shouldn't exist in repo)
    if (existsSync(join(p, '.env'))) {
      findings.push({
        id: 'STRUCT-006',
        auditor: 'structure',
        severity: 'critical',
        title: '.env file exists in repo directory',
        detail: '.env file found at repo root. Verify it is in .gitignore and not committed.',
        file: '.env',
        suggestedFix: 'Ensure .env is in .gitignore. If committed, remove from git history.',
      })
    }

    // 5. Check for expected directories in monorepos
    if (repo.type === 'monorepo') {
      const expectedDirs = ['apps', 'packages']
      for (const dir of expectedDirs) {
        if (!existsSync(join(p, dir))) {
          findings.push({
            id: `STRUCT-DIR-${dir.toUpperCase()}`,
            auditor: 'structure',
            severity: 'info',
            title: `Missing "${dir}/" directory`,
            detail: `Convention: monorepos should have an "${dir}/" directory.`,
            suggestedFix: `Create "${dir}/" directory or update pnpm-workspace.yaml globs.`,
          })
        }
      }
    }

    // 6. Check for Dockerfile if Docker-deployed
    const hasDocker = existsSync(join(p, 'Dockerfile')) ||
      existsSync(join(p, 'docker-compose.yml')) ||
      existsSync(join(p, 'docker-compose.dev.yml'))

    if (hasDocker) {
      if (!existsSync(join(p, '.dockerignore'))) {
        findings.push({
          id: 'STRUCT-007',
          auditor: 'structure',
          severity: 'medium',
          title: 'Docker files found but no .dockerignore',
          detail: 'Missing .dockerignore may cause large build contexts (node_modules, .git, etc.).',
          suggestedFix: 'Add .dockerignore with node_modules/, .git/, .env, etc.',
        })
      }
    }

    // 7. Check workspace packages have package.json
    if (repo.type === 'monorepo' && repo.packages) {
      for (const pkgName of repo.packages) {
        const pkgDir = join(p, 'packages', pkgName)
        if (existsSync(pkgDir) && !existsSync(join(pkgDir, 'package.json'))) {
          findings.push({
            id: `STRUCT-PKG-${pkgName.toUpperCase().replace(/[^A-Z]/g, '')}`,
            auditor: 'structure',
            severity: 'medium',
            title: `Package "${pkgName}" missing package.json`,
            detail: `packages/${pkgName}/ exists but has no package.json.`,
            file: `packages/${pkgName}/`,
            suggestedFix: `Add package.json to packages/${pkgName}/`,
          })
        }
      }
    }

    return findings
  },
}
