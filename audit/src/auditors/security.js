import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

/**
 * security auditor
 * Checks for exposed secrets, hardcoded credentials, vulnerable patterns,
 * CORS configuration, and auth config presence.
 */

const SECRET_PATTERNS = [
  { regex: /(?:api[_-]?key|apikey)\s*[:=]\s*["'][a-zA-Z0-9_\-]{16,}["']/gi, label: 'API key' },
  { regex: /(?:secret|token)\s*[:=]\s*["'][a-zA-Z0-9_\-]{16,}["']/gi, label: 'Secret/Token' },
  { regex: /(?:password|passwd|pwd)\s*[:=]\s*["'][^"']{4,}["']/gi, label: 'Password' },
  { regex: /(?:AKIA|ASIA)[A-Z0-9]{16}/g, label: 'AWS Access Key' },
  { regex: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/g, label: 'Private key' },
  { regex: /ghp_[a-zA-Z0-9]{36}/g, label: 'GitHub PAT' },
  { regex: /sk-[a-zA-Z0-9]{32,}/g, label: 'OpenAI/Stripe secret key' },
]

const VULNERABLE_PATTERNS = [
  { regex: /\beval\s*\(/g, label: 'eval() usage', severity: 'high' },
  { regex: /\.innerHTML\s*=/g, label: 'innerHTML assignment (XSS risk)', severity: 'medium' },
  { regex: /dangerouslySetInnerHTML/g, label: 'dangerouslySetInnerHTML (XSS risk)', severity: 'medium' },
  { regex: /\$\{.*\}.*(?:SELECT|INSERT|UPDATE|DELETE|DROP)\b/gi, label: 'SQL string interpolation', severity: 'high' },
  { regex: /(?:SELECT|INSERT|UPDATE|DELETE)\s+.*\+\s*(?:req\.|params\.|query\.)/gi, label: 'SQL concatenation with user input', severity: 'high' },
]

const SOURCE_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs',
])

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

const ENV_FILE_PATTERNS = ['.env', '.env.local', '.env.production', '.env.staging']

export const security = {
  id: 'security',
  name: 'Security',
  category: 'security',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference'
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // 1. Check for .env files that might be tracked
    for (const envFile of ENV_FILE_PATTERNS) {
      if (existsSync(join(p, envFile))) {
        const gitignorePath = join(p, '.gitignore')
        let isIgnored = false
        if (existsSync(gitignorePath)) {
          const gitignore = readFileSync(gitignorePath, 'utf-8')
          isIgnored = gitignore.includes(envFile) || gitignore.includes('.env')
        }

        if (!isIgnored) {
          findings.push({
            id: `SEC-ENV-${envFile.replace(/[^A-Z]/gi, '').toUpperCase()}`,
            auditor: 'security',
            severity: 'critical',
            title: `${envFile} may not be git-ignored`,
            detail: `Found ${envFile} at repo root but .gitignore does not appear to cover it. Secrets may be committed.`,
            file: envFile,
            suggestedFix: `Add "${envFile}" (or ".env*") to .gitignore and remove from git history if committed.`,
          })
        }
      }
    }

    // 2. Scan source files for hardcoded secrets and vulnerable patterns
    const sourceFiles = collectSourceFiles(p, 4)

    for (const filePath of sourceFiles) {
      let content
      try {
        content = readFileSync(filePath, 'utf-8')
      } catch {
        continue
      }

      const relPath = filePath.replace(p, '').replace(/\\/g, '/').replace(/^\//, '')

      // Skip test files for secret scanning (they may have fake keys)
      const isTestFile = /\.(test|spec|mock|fixture)\./i.test(relPath) ||
        relPath.includes('__tests__') || relPath.includes('__mocks__')

      // Secret scanning (skip test files)
      if (!isTestFile) {
        for (const pattern of SECRET_PATTERNS) {
          const matches = content.match(pattern.regex)
          if (matches) {
            // Filter out common false positives
            const filtered = matches.filter(m =>
              !m.includes('process.env') &&
              !m.includes('env.') &&
              !m.includes('placeholder') &&
              !m.includes('your-') &&
              !m.includes('xxx') &&
              !m.includes('CHANGE_ME')
            )
            if (filtered.length > 0) {
              findings.push({
                id: `SEC-SECRET-${pattern.label.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 10)}`,
                auditor: 'security',
                severity: 'critical',
                title: `Possible hardcoded ${pattern.label} in ${relPath}`,
                detail: `Found ${filtered.length} potential ${pattern.label} value(s) in source code.`,
                file: relPath,
                suggestedFix: `Move secrets to environment variables. Use process.env or a secrets manager.`,
              })
            }
          }
        }
      }

      // Vulnerable patterns (scan all files including tests for awareness)
      if (!isTestFile) {
        for (const pattern of VULNERABLE_PATTERNS) {
          const matches = content.match(pattern.regex)
          if (matches) {
            findings.push({
              id: `SEC-VULN-${pattern.label.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 12)}`,
              auditor: 'security',
              severity: pattern.severity,
              title: `${pattern.label} found in ${relPath}`,
              detail: `${matches.length} occurrence(s) of ${pattern.label}. This may introduce security vulnerabilities.`,
              file: relPath,
              suggestedFix: `Review and replace with safer alternatives (sanitized input, parameterized queries, textContent, etc.).`,
            })
          }
        }
      }
    }

    // 3. Check CORS configuration
    const corsFiles = sourceFiles.filter(f => {
      const rel = f.replace(p, '').replace(/\\/g, '/')
      return rel.includes('cors') || rel.includes('middleware') || rel.includes('server')
    })
    for (const filePath of corsFiles) {
      try {
        const content = readFileSync(filePath, 'utf-8')
        if (content.includes("origin: '*'") || content.includes('origin: "*"') || content.includes('Access-Control-Allow-Origin: *')) {
          const relPath = filePath.replace(p, '').replace(/\\/g, '/').replace(/^\//, '')
          findings.push({
            id: 'SEC-CORS-WILDCARD',
            auditor: 'security',
            severity: 'high',
            title: `Wildcard CORS origin in ${relPath}`,
            detail: 'CORS is configured with origin "*" which allows any domain to make requests.',
            file: relPath,
            suggestedFix: 'Restrict CORS origin to specific allowed domains.',
          })
        }
      } catch {}
    }

    // 4. Check auth config files exist (for projects that likely need auth)
    const hasApi = existsSync(join(p, 'api')) || existsSync(join(p, 'src', 'app', 'api'))
    const hasNextAuth = existsSync(join(p, 'src', 'app', 'api', 'auth'))
    const pkgPath = join(p, 'package.json')

    if (hasApi && existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
        const hasAuthDep = allDeps['next-auth'] || allDeps['@logto/next'] ||
          allDeps['@logto/browser'] || allDeps['jose'] || allDeps['jsonwebtoken']

        if (!hasAuthDep && !hasNextAuth) {
          findings.push({
            id: 'SEC-AUTH-MISSING',
            auditor: 'security',
            severity: 'medium',
            title: 'API routes found but no auth library detected',
            detail: 'This repo has API routes but no authentication dependency (next-auth, @logto/*, jose, etc.).',
            file: 'package.json',
            suggestedFix: 'Add authentication to protect API routes.',
          })
        }
      } catch {}
    }

    return findings
  },
}

/**
 * Recursively collect source files up to maxDepth.
 */
function collectSourceFiles(dir, maxDepth, currentDepth = 0) {
  if (currentDepth > maxDepth) return []
  const files = []

  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return files
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue

    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath, maxDepth, currentDepth + 1))
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
      // Skip very large files (>500KB)
      try {
        const stat = statSync(fullPath)
        if (stat.size < 500_000) {
          files.push(fullPath)
        }
      } catch {}
    }
  }

  return files
}
