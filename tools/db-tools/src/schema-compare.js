import { readFileSync } from 'node:fs'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverDb, hasDatabase } from './discover.js'

/**
 * Compare schemas across apps within monorepos.
 * Identifies shared tables and product-specific tables.
 */
export async function schemaCompare(repos, opts) {
  header('Schema Comparison')

  const results = []

  for (const repo of repos) {
    if (!hasDatabase(repo.diskPath)) continue

    const db = discoverDb(repo.diskPath)
    if (db.schemas.length < 2) continue // Need 2+ schemas to compare

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${db.schemas.length} schemas)${c.reset}`)

    // Extract table names from each schema
    const schemasTables = new Map() // schemaPath -> Set<tableName>

    for (const schema of db.schemas) {
      try {
        const content = readFileSync(schema.fullPath, 'utf-8')
        const tables = extractTableNames(content)
        schemasTables.set(schema.path, tables)
      } catch {
        console.log(`    ${c.yellow}⚠ Could not parse ${schema.path}${c.reset}`)
      }
    }

    if (schemasTables.size < 2) continue

    // Find shared vs unique tables
    const allTables = new Set()
    const tableSources = new Map() // tableName -> schemaPath[]

    for (const [schemaPath, tables] of schemasTables) {
      for (const table of tables) {
        allTables.add(table)
        if (!tableSources.has(table)) tableSources.set(table, [])
        tableSources.get(table).push(schemaPath)
      }
    }

    const shared = []
    const unique = []

    for (const [table, sources] of tableSources) {
      if (sources.length === schemasTables.size) {
        shared.push(table)
      } else {
        unique.push({ table, in: sources })
      }
    }

    console.log(`    ${c.green}Shared tables (${shared.length}):${c.reset} ${shared.join(', ') || 'none'}`)

    if (unique.length > 0) {
      console.log(`    ${c.cyan}Unique tables (${unique.length}):${c.reset}`)
      for (const u of unique) {
        console.log(`      ${u.table} ${c.dim}← ${u.in.join(', ')}${c.reset}`)
      }
    }

    results.push({
      repo: repo.name,
      schemaCount: schemasTables.size,
      sharedTables: shared,
      uniqueTables: unique,
    })
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No monorepos with multiple schemas found.${c.reset}`)
  }

  if (opts.json) jsonOutput(results)
  return results
}

/**
 * Extract table names from a Drizzle schema file.
 * Looks for sqliteTable('name', ...) or pgTable('name', ...) patterns.
 */
function extractTableNames(content) {
  const tables = new Set()

  // Match sqliteTable, pgTable, mysqlTable
  const regex = /(?:sqliteTable|pgTable|mysqlTable)\s*\(\s*["']([^"']+)["']/g
  let match
  while ((match = regex.exec(content)) !== null) {
    tables.add(match[1])
  }

  // Also match createTable style
  const createRegex = /createTable\s*\(\s*["']([^"']+)["']/g
  while ((match = createRegex.exec(content)) !== null) {
    tables.add(match[1])
  }

  return tables
}
