import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

/**
 * code-quality auditor
 * Checks ESLint config, TypeScript strict mode, test coverage ratio,
 * console.log usage in production code, and TODO/FIXME/HACK comments.
 */

const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'])
const TEST_PATTERNS = [/\.(test|spec)\./i, /__tests__/, /__mocks__/, /\.stories\./]

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

const ESLINT_CONFIG_FILES = [
  'eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs',
  '.eslintrc', '.eslintrc.js', '.eslintrc.json', '.eslintrc.cjs', '.eslintrc.yml',
]

const TSCONFIG_FILES = ['tsconfig.json', 'tsconfig.base.json']

export const codeQuality = {
  id: 'code-quality',
  name: 'Code Quality',
  category: 'quality',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference' && existsSync(join(repo.diskPath, 'package.json'))
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // 1. Check for ESLint config
    const hasEslint = ESLINT_CONFIG_FILES.some(f => existsSync(join(p, f)))
    // Also check package.json for eslintConfig field
    let hasEslintInPkg = false
    try {
      const pkg = JSON.parse(readFileSync(join(p, 'package.json'), 'utf-8'))
      hasEslintInPkg = !!pkg.eslintConfig
    } catch {}

    if (!hasEslint && !hasEslintInPkg) {
      findings.push({
        id: 'QUAL-001',
        auditor: 'code-quality',
        severity: 'medium',
        title: 'No ESLint configuration found',
        detail: 'No ESLint config file or eslintConfig field in package.json. Code style is not enforced.',
        suggestedFix: 'Add eslint.config.js (flat config) with appropriate rules.',
      })
    }

    // 2. Check TypeScript strict mode
    for (const tsFile of TSCONFIG_FILES) {
      const tsConfigPath = join(p, tsFile)
      if (!existsSync(tsConfigPath)) continue

      try {
        // Strip comments from JSON (simple approach for // comments)
        const raw = readFileSync(tsConfigPath, 'utf-8')
        const cleaned = raw.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
        const tsConfig = JSON.parse(cleaned)

        if (tsConfig.compilerOptions && tsConfig.compilerOptions.strict !== true) {
          findings.push({
            id: `QUAL-TS-STRICT-${tsFile.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
            auditor: 'code-quality',
            severity: 'medium',
            title: `TypeScript strict mode not enabled in ${tsFile}`,
            detail: `${tsFile} does not have "strict": true in compilerOptions.`,
            file: tsFile,
            suggestedFix: 'Set "strict": true in compilerOptions for better type safety.',
          })
        }
      } catch {
        // tsconfig may use extends or have trailing commas; skip if unparseable
      }
    }

    // 3. Count source files vs test files
    const counts = { source: 0, test: 0 }
    countFiles(p, counts, 4)

    if (counts.source > 5 && counts.test === 0) {
      findings.push({
        id: 'QUAL-002',
        auditor: 'code-quality',
        severity: 'medium',
        title: 'No test files found',
        detail: `Found ${counts.source} source files but 0 test files. No automated testing detected.`,
        suggestedFix: 'Add test files using Jest, Vitest, or your preferred test framework.',
      })
    } else if (counts.source > 10 && counts.test > 0) {
      const ratio = counts.test / counts.source
      if (ratio < 0.1) {
        findings.push({
          id: 'QUAL-003',
          auditor: 'code-quality',
          severity: 'low',
          title: `Low test-to-source ratio: ${counts.test}/${counts.source} (${Math.round(ratio * 100)}%)`,
          detail: `Only ${counts.test} test files for ${counts.source} source files. Consider adding more tests.`,
          suggestedFix: 'Aim for at least 20-30% test file coverage of source files.',
        })
      }
    }

    // 4. Check for console.log in production code & TODO/FIXME/HACK counts
    let consoleLogCount = 0
    let todoCount = 0
    let fixmeCount = 0
    let hackCount = 0
    const consoleLogFiles = []

    scanFiles(p, 4, (filePath, content, relPath) => {
      const isTest = TEST_PATTERNS.some(pat => pat.test(relPath))

      // console.log in non-test files
      if (!isTest) {
        const consoleLogs = (content.match(/console\.log\s*\(/g) || []).length
        if (consoleLogs > 0) {
          consoleLogCount += consoleLogs
          if (consoleLogFiles.length < 5) {
            consoleLogFiles.push(`${relPath} (${consoleLogs})`)
          }
        }
      }

      // TODO/FIXME/HACK in all files
      todoCount += (content.match(/\bTODO\b/gi) || []).length
      fixmeCount += (content.match(/\bFIXME\b/gi) || []).length
      hackCount += (content.match(/\bHACK\b/gi) || []).length
    })

    if (consoleLogCount > 0) {
      findings.push({
        id: 'QUAL-004',
        auditor: 'code-quality',
        severity: 'low',
        title: `${consoleLogCount} console.log statement(s) in production code`,
        detail: `Found console.log in: ${consoleLogFiles.join(', ')}${consoleLogFiles.length < consoleLogCount ? '...' : ''}`,
        suggestedFix: 'Remove console.log statements or replace with a proper logger.',
      })
    }

    const totalAnnotations = todoCount + fixmeCount + hackCount
    if (totalAnnotations > 0) {
      const parts = []
      if (todoCount > 0) parts.push(`${todoCount} TODO`)
      if (fixmeCount > 0) parts.push(`${fixmeCount} FIXME`)
      if (hackCount > 0) parts.push(`${hackCount} HACK`)

      findings.push({
        id: 'QUAL-005',
        auditor: 'code-quality',
        severity: hackCount > 0 ? 'medium' : 'low',
        title: `${totalAnnotations} code annotation(s): ${parts.join(', ')}`,
        detail: `Found ${parts.join(', ')} across the codebase. These indicate unfinished or fragile code.`,
        suggestedFix: 'Review and resolve TODO/FIXME/HACK comments, or create tracking issues.',
      })
    }

    return findings
  },
}

/**
 * Recursively count source and test files.
 */
function countFiles(dir, counts, maxDepth, depth = 0) {
  if (depth > maxDepth) return
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue
    const fullPath = join(dir, entry.name)

    if (entry.isDirectory()) {
      countFiles(fullPath, counts, maxDepth, depth + 1)
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
      const isTest = TEST_PATTERNS.some(pat => pat.test(entry.name)) ||
        fullPath.includes('__tests__') || fullPath.includes('__mocks__')
      if (isTest) {
        counts.test++
      } else {
        counts.source++
      }
    }
  }
}

/**
 * Recursively scan source files and invoke callback with content.
 */
function scanFiles(dir, maxDepth, callback, depth = 0) {
  if (depth > maxDepth) return
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue
    const fullPath = join(dir, entry.name)

    if (entry.isDirectory()) {
      scanFiles(fullPath, maxDepth, callback, depth + 1)
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
      try {
        const stat = statSync(fullPath)
        if (stat.size > 500_000) continue
        const content = readFileSync(fullPath, 'utf-8')
        const relPath = fullPath.replace(dir.split(/[\\/]/)[0] === dir ? dir : '', '').replace(/\\/g, '/').replace(/^\//, '')
        callback(fullPath, content, relPath)
      } catch {}
    }
  }
}
