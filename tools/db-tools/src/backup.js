import { copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, basename, dirname } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverDb, hasDatabase } from './discover.js'

export async function backup(repos, opts) {
  const willApply = opts.apply && !opts.dryRun
  header(willApply ? 'Backing Up Databases' : 'Backup Preview (dry-run)')

  if (!willApply) {
    console.log(`  ${c.dim}Pass --apply to create backups. Default is dry-run.${c.reset}\n`)
  }

  const results = []

  for (const repo of repos) {
    if (!hasDatabase(repo.diskPath)) continue

    const db = discoverDb(repo.diskPath)
    if (db.databases.length === 0) continue

    console.log(`  ${c.bold}${repo.name}${c.reset}`)

    for (const dbFile of db.databases) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const backupDir = join(dirname(dbFile.fullPath), 'backups')
      const backupName = `${basename(dbFile.fullPath, '.db')}_${timestamp}.db`
      const backupPath = join(backupDir, backupName)

      const result = {
        repo: repo.name,
        source: dbFile.path,
        sizeKB: dbFile.sizeKB,
        backupPath: backupPath.replace(repo.diskPath, '').replace(/\\/g, '/'),
      }

      if (willApply) {
        try {
          if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true })
          copyFileSync(dbFile.fullPath, backupPath)
          result.status = 'created'
          console.log(`    ${c.green}✓${c.reset} ${dbFile.path} → backups/${backupName} ${c.dim}(${dbFile.sizeKB} KB)${c.reset}`)
        } catch (err) {
          result.status = 'failed'
          result.error = err.message
          console.log(`    ${c.red}✗${c.reset} ${dbFile.path}: ${err.message}`)
        }
      } else {
        result.status = 'preview'
        console.log(`    ${c.yellow}WOULD BACKUP${c.reset} ${dbFile.path} ${c.dim}(${dbFile.sizeKB} KB)${c.reset}`)
      }

      results.push(result)
    }
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No SQLite databases found to backup.${c.reset}`)
  } else {
    const totalKB = results.reduce((sum, r) => sum + r.sizeKB, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${results.length} databases (${totalKB} KB total)`)
    if (!willApply) console.log(`  ${c.dim}Run with --apply to create backups.${c.reset}`)
  }

  if (opts.json) jsonOutput(results)
  return results
}
