import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverTranslations, setNestedKey } from './discover.js'

/**
 * Fix missing translation keys by adding them with empty string values.
 * This brings all locales to parity (same key set).
 */
export async function fixTranslations(repos, opts) {
  const willApply = opts.apply && !opts.dryRun
  header(willApply ? 'Fixing Missing Translation Keys' : 'Fix Preview (dry-run)')

  if (!willApply) {
    console.log(`  ${c.dim}Pass --apply to write changes. Default is dry-run.${c.reset}\n`)
  }

  const changes = []

  for (const repo of repos) {
    const translations = discoverTranslations(repo.diskPath)
    if (translations.length === 0) continue

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    for (const t of translations) {
      if (t.locales.length < 2) continue

      for (const locale of t.locales) {
        const localeKeys = t.keys.get(locale) || new Set()
        const missing = []
        for (const key of t.allKeys) {
          if (!localeKeys.has(key)) missing.push(key)
        }

        if (missing.length === 0) continue

        changes.push({
          repo: repo.name,
          path: t.relPath,
          locale,
          missingCount: missing.length,
          keys: missing,
        })

        const action = willApply ? `${c.green}FIXED${c.reset}` : `${c.yellow}WOULD FIX${c.reset}`
        console.log(`  ${action} ${t.relPath}/${locale}.json: +${missing.length} keys`)

        if (opts.verbose) {
          for (const key of missing.slice(0, 10)) {
            console.log(`    ${c.dim}+ ${key}${c.reset}`)
          }
          if (missing.length > 10) {
            console.log(`    ${c.dim}... and ${missing.length - 10} more${c.reset}`)
          }
        }

        if (willApply) {
          const filePath = join(t.dir, `${locale}.json`)
          try {
            const content = JSON.parse(readFileSync(filePath, 'utf-8'))

            for (const key of missing) {
              setNestedKey(content, key, '')
            }

            // Sort keys for consistent output
            const sorted = sortDeep(content)
            writeFileSync(filePath, JSON.stringify(sorted, null, 2) + '\n', 'utf-8')
          } catch (err) {
            console.log(`    ${c.red}Error writing ${locale}.json: ${err.message}${c.reset}`)
          }
        }
      }
    }
  }

  if (changes.length === 0) {
    console.log(`  ${c.green}✓ All locales have matching key sets.${c.reset}`)
  } else {
    const totalKeys = changes.reduce((sum, ch) => sum + ch.missingCount, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${totalKeys} missing keys across ${changes.length} locale files`)
    if (!willApply) console.log(`  ${c.dim}Run with --apply to add empty values for missing keys.${c.reset}`)
  }

  if (opts.json) jsonOutput(changes)
  return changes
}

function sortDeep(obj) {
  if (typeof obj !== 'object' || Array.isArray(obj) || obj === null) return obj
  const sorted = {}
  for (const key of Object.keys(obj).sort()) {
    sorted[key] = sortDeep(obj[key])
  }
  return sorted
}
