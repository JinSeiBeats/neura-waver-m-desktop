import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverDb, hasDatabase } from './discover.js'

export async function validate(repos, opts) {
  header('Database Validation')

  const results = []

  for (const repo of repos) {
    if (!hasDatabase(repo.diskPath)) continue

    const db = discoverDb(repo.diskPath)
    const issues = []

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    // Check configs reference existing files
    for (const config of db.configs) {
      if (config.schemaPath) {
        const schemaFullPath = join(config.fullPath, '..', config.schemaPath)
        if (!existsSync(schemaFullPath)) {
          issues.push({
            type: 'missing-schema',
            config: config.path,
            detail: `Schema path "${config.schemaPath}" does not exist`,
          })
          console.log(`    ${c.red}✗${c.reset} ${config.path}: schema "${config.schemaPath}" not found`)
        } else {
          console.log(`    ${c.green}✓${c.reset} ${config.path}: schema exists`)
        }
      }

      if (config.outPath) {
        const outFullPath = join(config.fullPath, '..', config.outPath)
        if (!existsSync(outFullPath)) {
          issues.push({
            type: 'missing-out-dir',
            config: config.path,
            detail: `Output path "${config.outPath}" does not exist (no migrations generated yet)`,
          })
          console.log(`    ${c.yellow}⚠${c.reset} ${config.path}: output dir "${config.outPath}" not found`)
        }
      }
    }

    // Check schemas exist for repos with migrations but no schema
    if (db.migrations.length > 0 && db.schemas.length === 0 && db.configs.length === 0) {
      issues.push({
        type: 'orphan-migrations',
        detail: 'Migration directory exists but no schema or config found',
      })
      console.log(`    ${c.yellow}⚠${c.reset} Migrations exist but no schema/config found`)
    }

    // Try TypeScript check on schema files if tsc is available
    if (opts.verbose) {
      for (const schema of db.schemas) {
        if (!schema.fullPath.endsWith('.ts')) continue
        try {
          execSync(`npx tsc --noEmit --strict "${schema.fullPath}"`, {
            cwd: repo.diskPath,
            encoding: 'utf-8',
            stdio: ['pipe', 'pipe', 'pipe'],
            timeout: 30000,
          })
          console.log(`    ${c.green}✓${c.reset} TypeScript: ${schema.path} compiles`)
        } catch (err) {
          const stderr = err.stderr || ''
          const errorCount = (stderr.match(/error TS/g) || []).length
          issues.push({
            type: 'ts-errors',
            schema: schema.path,
            errorCount,
          })
          console.log(`    ${c.red}✗${c.reset} TypeScript: ${schema.path} has ${errorCount} error(s)`)
        }
      }
    }

    // Check .db files are gitignored
    if (db.databases.length > 0) {
      const gitignorePath = join(repo.diskPath, '.gitignore')
      let ignoresDb = false
      if (existsSync(gitignorePath)) {
        const { readFileSync } = await import('node:fs')
        const gitignore = readFileSync(gitignorePath, 'utf-8')
        ignoresDb = gitignore.includes('.db') || gitignore.includes('*.sqlite')
      }

      if (!ignoresDb) {
        issues.push({
          type: 'db-not-ignored',
          detail: `${db.databases.length} .db file(s) found but *.db not in .gitignore`,
        })
        console.log(`    ${c.red}✗${c.reset} ${db.databases.length} .db file(s) may not be gitignored`)
      } else {
        console.log(`    ${c.green}✓${c.reset} .db files are gitignored`)
      }
    }

    results.push({
      repo: repo.name,
      ecosystem: repo.ecosystem,
      issueCount: issues.length,
      issues,
    })
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No repos with database setup found.${c.reset}`)
  } else {
    const totalIssues = results.reduce((sum, r) => sum + r.issueCount, 0)
    const color = totalIssues > 0 ? c.yellow : c.green
    console.log(`\n  ${c.bold}Summary:${c.reset} ${color}${totalIssues} issues${c.reset} across ${results.length} repos`)
  }

  if (opts.json) jsonOutput(results)
  return results
}
