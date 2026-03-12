import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

/**
 * db-health auditor
 * Checks Drizzle config, migration directories, schema files,
 * SQLite databases, and migration naming conventions.
 */

const DRIZZLE_CONFIG_FILES = [
  'drizzle.config.ts', 'drizzle.config.js', 'drizzle.config.mjs',
]

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

// Expected migration filename: NNNN_snake_case.sql or timestamp-based
const MIGRATION_NAME_REGEX = /^\d{4}[_-][\w-]+\.sql$/

export const dbHealth = {
  id: 'db-health',
  name: 'Database Health',
  category: 'database',

  appliesTo(repo) {
    if (!repo.exists || repo.type === 'reference') return false
    const p = repo.diskPath

    // Applies if repo has drizzle config, a drizzle/ directory, schema files, or db deps
    if (DRIZZLE_CONFIG_FILES.some(f => existsSync(join(p, f)))) return true
    if (existsSync(join(p, 'drizzle'))) return true
    if (existsSync(join(p, 'src', 'db'))) return true

    // Check package.json for db dependencies
    const pkgPath = join(p, 'package.json')
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
        if (allDeps['drizzle-orm'] || allDeps['drizzle-kit'] ||
            allDeps['better-sqlite3'] || allDeps['pg'] ||
            allDeps['mysql2'] || allDeps['@libsql/client'] ||
            allDeps['prisma'] || allDeps['@prisma/client']) {
          return true
        }
      } catch {}
    }

    return false
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // 1. Check for Drizzle config
    const drizzleConfig = DRIZZLE_CONFIG_FILES.find(f => existsSync(join(p, f)))
    if (!drizzleConfig) {
      // Check if drizzle-kit is a dependency
      const pkgPath = join(p, 'package.json')
      let hasDrizzleKit = false
      if (existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
          const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
          hasDrizzleKit = !!allDeps['drizzle-kit']
        } catch {}
      }

      if (hasDrizzleKit) {
        findings.push({
          id: 'DB-001',
          auditor: 'db-health',
          severity: 'medium',
          title: 'drizzle-kit installed but no drizzle.config found',
          detail: 'drizzle-kit is listed as a dependency but no drizzle.config.ts/js file exists.',
          suggestedFix: 'Create drizzle.config.ts with schema and migration output paths.',
        })
      }
    } else {
      // Parse config to find schema and migration paths
      try {
        const configContent = readFileSync(join(p, drizzleConfig), 'utf-8')

        // Try to extract schema path
        const schemaMatch = configContent.match(/schema\s*:\s*["']([^"']+)["']/)
        if (schemaMatch) {
          const schemaPath = join(p, schemaMatch[1])
          if (!existsSync(schemaPath)) {
            findings.push({
              id: 'DB-002',
              auditor: 'db-health',
              severity: 'medium',
              title: `Schema file not found: ${schemaMatch[1]}`,
              detail: `Drizzle config references schema at "${schemaMatch[1]}" but the file does not exist.`,
              file: drizzleConfig,
              suggestedFix: `Create the schema file at ${schemaMatch[1]}.`,
            })
          }
        }

        // Try to extract migration output path
        const outMatch = configContent.match(/out\s*:\s*["']([^"']+)["']/)
        if (outMatch) {
          const outPath = join(p, outMatch[1])
          if (!existsSync(outPath)) {
            findings.push({
              id: 'DB-003',
              auditor: 'db-health',
              severity: 'low',
              title: `Migration output directory not found: ${outMatch[1]}`,
              detail: `Drizzle config specifies output at "${outMatch[1]}" but the directory does not exist. No migrations have been generated yet.`,
              file: drizzleConfig,
              suggestedFix: `Run "drizzle-kit generate" to create initial migration.`,
            })
          }
        }
      } catch {}
    }

    // 2. Check migration directories
    const migrationDirs = findMigrationDirs(p)

    for (const migDir of migrationDirs) {
      const relDir = migDir.replace(p, '').replace(/\\/g, '/').replace(/^\//, '')

      let files
      try {
        files = readdirSync(migDir).filter(f => extname(f) === '.sql').sort()
      } catch {
        continue
      }

      if (files.length === 0) {
        findings.push({
          id: `DB-MIG-EMPTY-${relDir.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
          auditor: 'db-health',
          severity: 'medium',
          title: `Empty migration directory: ${relDir}/`,
          detail: 'Migration directory exists but contains no .sql files.',
          file: relDir,
          suggestedFix: 'Run drizzle-kit generate to create migrations from your schema.',
        })
        continue
      }

      // Check migration naming convention
      const badNames = files.filter(f => !MIGRATION_NAME_REGEX.test(f))
      if (badNames.length > 0) {
        findings.push({
          id: `DB-MIG-NAME-${relDir.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
          auditor: 'db-health',
          severity: 'low',
          title: `${badNames.length} migration(s) with non-standard names in ${relDir}/`,
          detail: `Expected pattern: NNNN_snake_case.sql. Non-standard: ${badNames.slice(0, 5).join(', ')}${badNames.length > 5 ? '...' : ''}`,
          file: relDir,
          suggestedFix: 'Use consistent migration naming (e.g. 0001_initial.sql, 0002_add_users.sql).',
        })
      }
    }

    // 3. Check for schema files in common locations
    const schemaLocations = [
      join(p, 'src', 'db', 'schema.ts'),
      join(p, 'src', 'db', 'schema.js'),
      join(p, 'src', 'db', 'schema', 'index.ts'),
      join(p, 'src', 'db', 'schema', 'index.js'),
      join(p, 'src', 'schema.ts'),
      join(p, 'src', 'schema.js'),
      join(p, 'db', 'schema.ts'),
      join(p, 'db', 'schema.js'),
    ]

    const hasSchema = schemaLocations.some(s => existsSync(s))
    // Also check if drizzle config pointed to a schema that exists
    const hasConfigSchema = drizzleConfig && (() => {
      try {
        const content = readFileSync(join(p, drizzleConfig), 'utf-8')
        const match = content.match(/schema\s*:\s*["']([^"']+)["']/)
        return match && existsSync(join(p, match[1]))
      } catch {
        return false
      }
    })()

    if (!hasSchema && !hasConfigSchema && migrationDirs.length > 0) {
      findings.push({
        id: 'DB-004',
        auditor: 'db-health',
        severity: 'medium',
        title: 'No schema file found',
        detail: 'Migration directory exists but no schema file found in common locations (src/db/schema.ts, etc.).',
        suggestedFix: 'Create a schema file at src/db/schema.ts with your table definitions.',
      })
    }

    // 4. Look for .db files (SQLite databases) -- should be git-ignored
    const dbFiles = findDbFiles(p, 2)
    if (dbFiles.length > 0) {
      const gitignorePath = join(p, '.gitignore')
      let ignoresDb = false
      if (existsSync(gitignorePath)) {
        const gitignore = readFileSync(gitignorePath, 'utf-8')
        ignoresDb = gitignore.includes('.db') || gitignore.includes('*.sqlite')
      }

      if (!ignoresDb) {
        findings.push({
          id: 'DB-005',
          auditor: 'db-health',
          severity: 'high',
          title: `${dbFiles.length} SQLite .db file(s) found and may not be git-ignored`,
          detail: `Found: ${dbFiles.slice(0, 5).map(f => f.replace(p, '').replace(/\\/g, '/')).join(', ')}. These may contain data and should not be committed.`,
          suggestedFix: 'Add "*.db" and "*.sqlite" to .gitignore.',
        })
      }
    }

    // 5. Check for db connection/index file
    const dbIndexLocations = [
      join(p, 'src', 'db', 'index.ts'),
      join(p, 'src', 'db', 'index.js'),
      join(p, 'src', 'db', 'connection.ts'),
      join(p, 'src', 'db', 'connection.js'),
      join(p, 'db', 'index.ts'),
      join(p, 'db', 'index.js'),
    ]

    const hasDbIndex = dbIndexLocations.some(s => existsSync(s))
    if (hasSchema && !hasDbIndex) {
      findings.push({
        id: 'DB-006',
        auditor: 'db-health',
        severity: 'low',
        title: 'Schema exists but no db connection file found',
        detail: 'Found schema file but no src/db/index.ts or connection file for initializing the database client.',
        suggestedFix: 'Create src/db/index.ts to export the database client instance.',
      })
    }

    return findings
  },
}

/**
 * Find migration-related directories.
 */
function findMigrationDirs(repoPath) {
  const dirs = []
  const candidates = [
    join(repoPath, 'drizzle'),
    join(repoPath, 'migrations'),
    join(repoPath, 'src', 'db', 'migrations'),
    join(repoPath, 'db', 'migrations'),
  ]

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      try {
        const stat = statSync(candidate)
        if (stat.isDirectory()) {
          dirs.push(candidate)
        }
      } catch {}
    }
  }

  // Also check for drizzle subdirectories in workspace packages
  const pkgDirs = [join(repoPath, 'apps'), join(repoPath, 'packages')]
  for (const pkgDir of pkgDirs) {
    if (!existsSync(pkgDir)) continue
    try {
      for (const entry of readdirSync(pkgDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const drizzleDir = join(pkgDir, entry.name, 'drizzle')
        if (existsSync(drizzleDir)) {
          dirs.push(drizzleDir)
        }
      }
    } catch {}
  }

  return dirs
}

/**
 * Find .db files up to maxDepth.
 */
function findDbFiles(dir, maxDepth, depth = 0) {
  const files = []
  if (depth > maxDepth) return files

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
      files.push(...findDbFiles(fullPath, maxDepth, depth + 1))
    } else if (entry.isFile() && (extname(entry.name) === '.db' || extname(entry.name) === '.sqlite')) {
      files.push(fullPath)
    }
  }

  return files
}
