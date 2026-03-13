import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * auth-config auditor
 * Validates auth setup: Logto env vars, createAuth factory usage,
 * security event logging, CSP safety, and security headers.
 */

export const authConfig = {
  id: 'auth-config',
  name: 'Auth Configuration',
  category: 'security',

  appliesTo(repo) {
    if (!repo.exists || repo.type === 'reference' || repo.type === 'archived') return false

    // Check if repo uses Logto or next-auth
    const stack = getStack(repo)
    if (stack.includes('logto')) return true

    // Check package.json for auth deps
    const pkgPath = join(repo.diskPath, 'package.json')
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
        if (allDeps['next-auth'] || allDeps['@logto/next'] || allDeps['@auth/core']) return true
      } catch {}
    }

    // Check monorepo apps for auth deps
    const appsDir = join(repo.diskPath, 'apps')
    if (existsSync(appsDir)) {
      try {
        const { readdirSync } = require('node:fs')
        for (const app of readdirSync(appsDir, { withFileTypes: true })) {
          if (!app.isDirectory()) continue
          const appPkg = join(appsDir, app.name, 'package.json')
          if (existsSync(appPkg)) {
            const pkg = JSON.parse(readFileSync(appPkg, 'utf-8'))
            const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
            if (allDeps['next-auth'] || allDeps['@logto/next'] || allDeps['@auth/core']) return true
          }
        }
      } catch {}
    }

    return false
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // 1. Check .env.example for Logto env vars
    checkEnvExample(p, findings)

    // 2. Check createAuth factory usage
    checkAuthFactory(p, findings)

    // 3. Check security event logging
    checkSecurityEventLogging(p, findings)

    // 4. Check CSP for unsafe-eval in production
    checkCspSafety(p, findings)

    // 5. Check security headers completeness
    checkSecurityHeaders(p, findings)

    return findings
  },
}

function getStack(repo) {
  // Get stack from direct repo config or parent ecosystem
  if (repo.stack) return repo.stack
  return []
}

/**
 * Check 1: .env.example should document Logto env vars
 */
function checkEnvExample(repoPath, findings) {
  const envExamples = [
    join(repoPath, '.env.example'),
    join(repoPath, '.env.local.example'),
  ]

  // Also check apps/ subdirectories
  const appsDir = join(repoPath, 'apps')
  if (existsSync(appsDir)) {
    try {
      const { readdirSync } = require('node:fs')
      for (const app of readdirSync(appsDir, { withFileTypes: true })) {
        if (!app.isDirectory()) continue
        envExamples.push(join(appsDir, app.name, '.env.example'))
        envExamples.push(join(appsDir, app.name, '.env.local.example'))
      }
    } catch {}
  }

  const existing = envExamples.filter(f => existsSync(f))

  if (existing.length === 0) {
    findings.push({
      id: 'AUTH-NO-ENV-EXAMPLE',
      auditor: 'auth-config',
      severity: 'medium',
      title: 'No .env.example file found',
      detail: 'Auth repos should have .env.example documenting required environment variables (LOGTO_ISSUER, LOGTO_CLIENT_ID, LOGTO_CLIENT_SECRET, AUTH_SECRET).',
      suggestedFix: 'Create .env.example with placeholder values for all auth env vars.',
    })
    return
  }

  const requiredVars = ['LOGTO_ISSUER', 'LOGTO_CLIENT_ID', 'LOGTO_CLIENT_SECRET']
  for (const envFile of existing) {
    try {
      const content = readFileSync(envFile, 'utf-8')
      const missing = requiredVars.filter(v => !content.includes(v))
      if (missing.length > 0) {
        const relPath = envFile.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
        findings.push({
          id: 'AUTH-ENV-VARS-MISSING',
          auditor: 'auth-config',
          severity: 'medium',
          title: `Missing Logto env vars in ${relPath}`,
          detail: `Missing: ${missing.join(', ')}. Juniors need these documented to set up auth.`,
          file: relPath,
          suggestedFix: `Add ${missing.join(', ')} to ${relPath} with placeholder values.`,
        })
      }
    } catch {}
  }
}

/**
 * Check 2: createAuth factory should be used (not raw NextAuth)
 */
function checkAuthFactory(repoPath, findings) {
  const authFiles = findFiles(repoPath, /auth\.(ts|js|tsx|jsx)$/i, 3)
  const configFiles = findFiles(repoPath, /\[\.\.\.nextauth\]|next-auth/i, 3)
  const allFiles = [...authFiles, ...configFiles]

  if (allFiles.length === 0) return

  let usesFactory = false
  let usesRawNextAuth = false

  for (const file of allFiles) {
    try {
      const content = readFileSync(file, 'utf-8')
      if (content.includes('createAuth') || content.includes('@mw/auth-nextauth')) {
        usesFactory = true
      }
      if (content.includes('NextAuth(') && !content.includes('createAuth')) {
        usesRawNextAuth = true
      }
    } catch {}
  }

  if (usesRawNextAuth && !usesFactory) {
    findings.push({
      id: 'AUTH-NO-FACTORY',
      auditor: 'auth-config',
      severity: 'medium',
      title: 'Using raw NextAuth instead of createAuth factory',
      detail: 'This repo calls NextAuth() directly instead of using createAuth() from @mw/auth-nextauth. The factory provides standardized Logto integration, MFA detection, security event logging, and admin auth.',
      suggestedFix: 'Replace NextAuth() with createAuth() from @mw/auth-nextauth.',
    })
  }
}

/**
 * Check 3: logSecurityEvent callback should be passed to createAuth
 */
function checkSecurityEventLogging(repoPath, findings) {
  const authFiles = findFiles(repoPath, /auth\.(ts|js|tsx|jsx)$/i, 3)

  for (const file of authFiles) {
    try {
      const content = readFileSync(file, 'utf-8')
      if (content.includes('createAuth') && !content.includes('logSecurityEvent')) {
        const relPath = file.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
        findings.push({
          id: 'AUTH-NO-EVENT-LOGGING',
          auditor: 'auth-config',
          severity: 'low',
          title: `createAuth() called without logSecurityEvent in ${relPath}`,
          detail: 'The logSecurityEvent callback is not passed to createAuth(). Auth events (login, failure, MFA) will not be persisted.',
          file: relPath,
          suggestedFix: 'Add a logSecurityEvent callback to createAuth() that persists events to the database.',
        })
      }
    } catch {}
  }
}

/**
 * Check 4: CSP should not have unsafe-eval in production
 */
function checkCspSafety(repoPath, findings) {
  const configFiles = [
    ...findFiles(repoPath, /next\.config\.(ts|js|mjs)$/i, 2),
    ...findFiles(repoPath, /middleware\.(ts|js)$/i, 2),
  ]

  for (const file of configFiles) {
    try {
      const content = readFileSync(file, 'utf-8')

      // Check for unsafe-eval that is NOT wrapped in a dev-only conditional
      if (content.includes("'unsafe-eval'") || content.includes('"unsafe-eval"')) {
        // Check if it's properly gated behind NODE_ENV === 'development'
        const hasDevGuard = content.includes('NODE_ENV') && content.includes('development')

        // Heuristic: if unsafe-eval appears but the dev guard is missing or
        // unsafe-eval is outside the conditional expression
        if (!hasDevGuard) {
          const relPath = file.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
          findings.push({
            id: 'AUTH-CSP-UNSAFE-EVAL',
            auditor: 'auth-config',
            severity: 'high',
            title: `unsafe-eval in CSP without dev-only guard in ${relPath}`,
            detail: 'Content-Security-Policy includes unsafe-eval without being gated behind NODE_ENV === "development". This allows eval() in production, enabling XSS exploitation.',
            file: relPath,
            suggestedFix: 'Wrap unsafe-eval in a ternary: `${process.env.NODE_ENV === "development" ? " \'unsafe-eval\'" : ""}`',
          })
        }
      }
    } catch {}
  }
}

/**
 * Check 5: Security headers completeness
 */
function checkSecurityHeaders(repoPath, findings) {
  const configFiles = findFiles(repoPath, /next\.config\.(ts|js|mjs)$/i, 2)

  if (configFiles.length === 0) return

  const requiredHeaders = [
    { name: 'X-Frame-Options', severity: 'medium' },
    { name: 'X-Content-Type-Options', severity: 'medium' },
    { name: 'Strict-Transport-Security', severity: 'medium' },
    { name: 'Content-Security-Policy', severity: 'high' },
  ]

  for (const file of configFiles) {
    try {
      const content = readFileSync(file, 'utf-8')

      // Only check files that have a headers() function
      if (!content.includes('headers') || !content.includes('source')) continue

      const missing = requiredHeaders.filter(h => !content.includes(h.name))
      if (missing.length > 0) {
        const relPath = file.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
        findings.push({
          id: 'AUTH-HEADERS-MISSING',
          auditor: 'auth-config',
          severity: missing.some(h => h.severity === 'high') ? 'high' : 'medium',
          title: `Missing security headers in ${relPath}`,
          detail: `Missing: ${missing.map(h => h.name).join(', ')}. See templates/claude-rules/base/security-headers.md for the standard.`,
          file: relPath,
          suggestedFix: `Add missing security headers to the headers() function in ${relPath}.`,
        })
      }
    } catch {}
  }

  // Check if any next.config exists without headers at all
  for (const file of configFiles) {
    try {
      const content = readFileSync(file, 'utf-8')
      if (!content.includes('headers')) {
        const relPath = file.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
        findings.push({
          id: 'AUTH-NO-HEADERS',
          auditor: 'auth-config',
          severity: 'high',
          title: `No security headers configured in ${relPath}`,
          detail: 'next.config does not define a headers() function. No security headers (CSP, HSTS, X-Frame-Options, etc.) are being sent.',
          file: relPath,
          suggestedFix: 'Add a headers() function returning all required security headers. See templates/claude-rules/base/security-headers.md.',
        })
      }
    } catch {}
  }
}

/**
 * Find files matching a regex pattern, recursively up to maxDepth.
 */
function findFiles(dir, pattern, maxDepth, currentDepth = 0) {
  if (currentDepth > maxDepth) return []
  const { readdirSync } = require('node:fs')
  const files = []
  const skipDirs = new Set(['node_modules', '.git', '.next', 'dist', 'build', '.turbo'])

  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return files
  }

  for (const entry of entries) {
    if (skipDirs.has(entry.name)) continue
    const fullPath = join(dir, entry.name)

    if (entry.isDirectory()) {
      files.push(...findFiles(fullPath, pattern, maxDepth, currentDepth + 1))
    } else if (entry.isFile() && pattern.test(entry.name)) {
      files.push(fullPath)
    }
  }

  return files
}
