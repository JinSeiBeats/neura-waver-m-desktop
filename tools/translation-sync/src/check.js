import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverTranslations } from './discover.js'

/**
 * Check translation completeness per repo.
 * Reports missing keys and empty values for each locale.
 */
export async function checkTranslations(repos, opts) {
  header('Translation Completeness Check')

  const results = []

  for (const repo of repos) {
    const translations = discoverTranslations(repo.diskPath)
    if (translations.length === 0) continue

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    for (const t of translations) {
      if (t.locales.length < 2) {
        if (t.locales.length === 1) {
          console.log(`    ${c.yellow}⚠${c.reset} ${t.relPath}/ — only ${t.locales[0]} (single locale)`)
        }
        continue
      }

      console.log(`    ${c.cyan}${t.relPath}/${c.reset} ${c.dim}(${t.locales.length} locales, ${t.allKeys.size} total keys)${c.reset}`)

      const repoResult = {
        repo: repo.name,
        path: t.relPath,
        locales: t.locales,
        totalKeys: t.allKeys.size,
        missing: {},
        empty: {},
      }

      for (const locale of t.locales) {
        const localeKeys = t.keys.get(locale) || new Set()
        const missing = []
        for (const key of t.allKeys) {
          if (!localeKeys.has(key)) missing.push(key)
        }

        const empty = t.emptyKeys.get(locale) || []

        if (missing.length > 0 || empty.length > 0) {
          repoResult.missing[locale] = missing.length
          repoResult.empty[locale] = empty.length

          const parts = []
          if (missing.length > 0) parts.push(`${c.red}${missing.length} missing${c.reset}`)
          if (empty.length > 0) parts.push(`${c.yellow}${empty.length} empty${c.reset}`)

          console.log(`      ${locale}: ${parts.join(', ')}`)

          if (opts.verbose && missing.length > 0) {
            const sample = missing.slice(0, 5)
            console.log(`        ${c.dim}Missing: ${sample.join(', ')}${missing.length > 5 ? '...' : ''}${c.reset}`)
          }
          if (opts.verbose && empty.length > 0) {
            const sample = empty.slice(0, 5)
            console.log(`        ${c.dim}Empty: ${sample.join(', ')}${empty.length > 5 ? '...' : ''}${c.reset}`)
          }
        } else {
          console.log(`      ${locale}: ${c.green}✓ complete${c.reset}`)
        }
      }

      results.push(repoResult)
    }
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No repos with translations found.${c.reset}`)
  } else {
    const totalMissing = results.reduce((sum, r) =>
      sum + Object.values(r.missing).reduce((s, v) => s + v, 0), 0)
    const totalEmpty = results.reduce((sum, r) =>
      sum + Object.values(r.empty).reduce((s, v) => s + v, 0), 0)

    console.log(`\n  ${c.bold}Summary:${c.reset} ${totalMissing} missing keys, ${totalEmpty} empty values across ${results.length} translation sets`)
  }

  if (opts.json) jsonOutput(results)
  return results
}
