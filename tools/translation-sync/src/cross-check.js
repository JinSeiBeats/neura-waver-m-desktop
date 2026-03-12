import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverTranslations, getTopLevelSections } from './discover.js'

/**
 * Cross-check translations across apps within a monorepo.
 * Compares shared sections (admin, common, etc.) and identifies divergence.
 */
export async function crossCheck(repos, opts) {
  header('Cross-App Translation Comparison')

  const results = []

  for (const repo of repos) {
    const translations = discoverTranslations(repo.diskPath)
    if (translations.length < 2) continue // Need 2+ translation sets to compare

    // Load ecosystem-specific spec for product sections
    const spec = loadSpec(repo.ecosystem)
    const productSections = new Set(spec?.productSections || [])

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${translations.length} translation sets)${c.reset}`)

    // Use the reference locale (first one found in first set)
    const refLocale = translations[0].locales[0] || 'en'
    console.log(`  ${c.dim}Reference locale: ${refLocale}${c.reset}`)

    // Collect sections per translation set
    const appSections = new Map() // relPath -> Set<section>

    for (const t of translations) {
      const data = t.data.get(refLocale)
      if (!data) continue
      const sections = new Set(getTopLevelSections(data))
      appSections.set(t.relPath, sections)
    }

    // Find shared sections (present in all apps, excluding product sections)
    const allSections = new Set()
    for (const sections of appSections.values()) {
      for (const s of sections) allSections.add(s)
    }

    const sharedSections = []
    const uniqueSections = []

    for (const section of allSections) {
      if (productSections.has(section)) continue // Skip product-specific

      const inApps = []
      for (const [relPath, sections] of appSections) {
        if (sections.has(section)) inApps.push(relPath)
      }

      if (inApps.length === appSections.size) {
        sharedSections.push(section)
      } else if (inApps.length > 1) {
        uniqueSections.push({ section, in: inApps })
      }
    }

    console.log(`    ${c.green}Shared sections:${c.reset} ${sharedSections.join(', ') || 'none'}`)
    if (productSections.size > 0) {
      console.log(`    ${c.cyan}Product sections (skipped):${c.reset} ${[...productSections].join(', ')}`)
    }

    // For shared sections, compare key counts across apps
    if (sharedSections.length > 0 && opts.verbose) {
      for (const section of sharedSections) {
        const keyCounts = new Map()
        for (const t of translations) {
          const data = t.data.get(refLocale)
          if (!data || !data[section]) continue
          const count = countKeys(data[section])
          keyCounts.set(t.relPath, count)
        }

        const counts = [...keyCounts.values()]
        const allSame = counts.every(c => c === counts[0])

        if (!allSame) {
          console.log(`    ${c.yellow}⚠ "${section}" key count differs:${c.reset}`)
          for (const [path, count] of keyCounts) {
            console.log(`      ${path}: ${count} keys`)
          }
        }
      }
    }

    results.push({
      repo: repo.name,
      translationSets: translations.length,
      sharedSections,
      productSections: [...productSections],
      uniqueSections,
    })
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No monorepos with multiple translation sets found.${c.reset}`)
  }

  if (opts.json) jsonOutput(results)
  return results
}

function loadSpec(ecosystem) {
  const specPath = join(
    new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'),
    '..', 'specs', `${ecosystem}.json`
  )

  if (existsSync(specPath)) {
    try {
      return JSON.parse(readFileSync(specPath, 'utf-8'))
    } catch {}
  }
  return null
}

function countKeys(obj) {
  let count = 0
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      count += countKeys(value)
    } else {
      count++
    }
  }
  return count
}
