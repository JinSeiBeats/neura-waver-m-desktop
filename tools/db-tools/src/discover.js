import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const DRIZZLE_CONFIG_FILES = [
  'drizzle.config.ts', 'drizzle.config.js', 'drizzle.config.mjs',
]

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

/**
 * Discover database setup for a repo and its workspace packages.
 * Returns { configs, schemas, migrations, databases }
 */
export function discoverDb(repoPath) {
  const result = {
    configs: [],
    schemas: [],
    migrations: [],
    databases: [],
  }

  // Check root and workspace packages
  const searchPaths = [repoPath, ...getWorkspaceAppPaths(repoPath)]

  for (const searchPath of searchPaths) {
    const relBase = searchPath === repoPath ? '' : searchPath.replace(repoPath, '').replace(/\\/g, '/')

    // Drizzle configs
    for (const configFile of DRIZZLE_CONFIG_FILES) {
      const configPath = join(searchPath, configFile)
      if (existsSync(configPath)) {
        const content = readFileSync(configPath, 'utf-8')
        const schemaMatch = content.match(/schema\s*:\s*["']([^"']+)["']/)
        const outMatch = content.match(/out\s*:\s*["']([^"']+)["']/)
        const driverMatch = content.match(/(?:driver|dialect)\s*:\s*["']([^"']+)["']/)

        result.configs.push({
          path: `${relBase}/${configFile}`.replace(/^\//, ''),
          fullPath: configPath,
          schemaPath: schemaMatch?.[1] || null,
          outPath: outMatch?.[1] || null,
          driver: driverMatch?.[1] || 'unknown',
        })
      }
    }

    // Schema files in common locations
    const schemaLocations = [
      'src/db/schema.ts', 'src/db/schema.js',
      'src/db/schema/index.ts', 'src/db/schema/index.js',
      'src/schema.ts', 'db/schema.ts',
    ]
    for (const loc of schemaLocations) {
      const schemaPath = join(searchPath, loc)
      if (existsSync(schemaPath)) {
        result.schemas.push({
          path: `${relBase}/${loc}`.replace(/^\//, ''),
          fullPath: schemaPath,
        })
      }
    }

    // Migration directories
    const migDirs = ['drizzle', 'migrations', 'src/db/migrations', 'db/migrations']
    for (const dir of migDirs) {
      const migPath = join(searchPath, dir)
      if (existsSync(migPath) && statSync(migPath).isDirectory()) {
        const sqlFiles = readdirSync(migPath).filter(f => extname(f) === '.sql').sort()
        result.migrations.push({
          path: `${relBase}/${dir}`.replace(/^\//, ''),
          fullPath: migPath,
          count: sqlFiles.length,
          files: sqlFiles,
        })
      }
    }

    // SQLite database files
    const dbFiles = findDbFiles(searchPath, 1)
    for (const dbFile of dbFiles) {
      const stat = statSync(dbFile)
      result.databases.push({
        path: dbFile.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, ''),
        fullPath: dbFile,
        sizeKB: Math.round(stat.size / 1024),
      })
    }
  }

  return result
}

/**
 * Check if a repo has any database setup.
 */
export function hasDatabase(repoPath) {
  // Quick check: drizzle config at root
  if (DRIZZLE_CONFIG_FILES.some(f => existsSync(join(repoPath, f)))) return true
  if (existsSync(join(repoPath, 'drizzle'))) return true
  if (existsSync(join(repoPath, 'src', 'db'))) return true

  // Check package.json for db deps
  const pkgPath = join(repoPath, 'package.json')
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
      const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
      return !!(allDeps['drizzle-orm'] || allDeps['drizzle-kit'] ||
        allDeps['better-sqlite3'] || allDeps['pg'] || allDeps['@libsql/client'])
    } catch {}
  }

  return false
}

function getWorkspaceAppPaths(repoPath) {
  const paths = []
  for (const dir of ['apps', 'packages']) {
    const parentDir = join(repoPath, dir)
    if (!existsSync(parentDir)) continue
    try {
      for (const entry of readdirSync(parentDir, { withFileTypes: true })) {
        if (entry.isDirectory()) paths.push(join(parentDir, entry.name))
      }
    } catch {}
  }
  return paths
}

function findDbFiles(dir, maxDepth, depth = 0) {
  const files = []
  if (depth > maxDepth) return files
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...findDbFiles(fullPath, maxDepth, depth + 1))
      } else if (extname(entry.name) === '.db' || extname(entry.name) === '.sqlite') {
        files.push(fullPath)
      }
    }
  } catch {}
  return files
}
