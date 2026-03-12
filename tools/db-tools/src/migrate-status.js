import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverDb, hasDatabase } from './discover.js'

const MIGRATION_NAME_REGEX = /^\d{4}[_-][\w-]+\.sql$/

export async function migrateStatus(repos, opts) {
  header('Database Migration Status')

  const results = []

  for (const repo of repos) {
    if (!hasDatabase(repo.diskPath)) continue

    const db = discoverDb(repo.diskPath)
    const repoResult = {
      repo: repo.name,
      ecosystem: repo.ecosystem,
      configs: db.configs.length,
      schemas: db.schemas.length,
      migrations: [],
      databases: db.databases,
    }

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    // Configs
    if (db.configs.length === 0) {
      console.log(`    ${c.yellow}⚠ No drizzle config found${c.reset}`)
    } else {
      for (const config of db.configs) {
        console.log(`    ${c.green}✓${c.reset} Config: ${config.path} ${c.dim}(${config.driver})${c.reset}`)
      }
    }

    // Schemas
    if (db.schemas.length === 0 && db.configs.length > 0) {
      console.log(`    ${c.yellow}⚠ No schema files found${c.reset}`)
    } else {
      for (const schema of db.schemas) {
        console.log(`    ${c.green}✓${c.reset} Schema: ${schema.path}`)
      }
    }

    // Migrations
    for (const mig of db.migrations) {
      const badNames = mig.files.filter(f => !MIGRATION_NAME_REGEX.test(f))
      const icon = mig.count === 0 ? `${c.yellow}⚠${c.reset}` : `${c.green}✓${c.reset}`

      console.log(`    ${icon} Migrations: ${mig.path}/ ${c.dim}(${mig.count} files)${c.reset}`)

      if (badNames.length > 0 && opts.verbose) {
        console.log(`      ${c.yellow}Non-standard names: ${badNames.slice(0, 3).join(', ')}${badNames.length > 3 ? '...' : ''}${c.reset}`)
      }

      repoResult.migrations.push({
        path: mig.path,
        count: mig.count,
        badNames: badNames.length,
      })
    }

    // Databases
    if (db.databases.length > 0) {
      for (const dbFile of db.databases) {
        console.log(`    ${c.cyan}◆${c.reset} Database: ${dbFile.path} ${c.dim}(${dbFile.sizeKB} KB)${c.reset}`)
      }
    }

    results.push(repoResult)
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No repos with database setup found.${c.reset}`)
  } else {
    const totalMigs = results.reduce((sum, r) => sum + r.migrations.reduce((s, m) => s + m.count, 0), 0)
    const totalDbs = results.reduce((sum, r) => sum + r.databases.length, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${results.length} repos, ${totalMigs} migrations, ${totalDbs} databases`)
  }

  if (opts.json) jsonOutput(results)
  return results
}
