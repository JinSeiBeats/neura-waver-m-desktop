import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverTranslations, getTopLevelSections } from './discover.js'

/**
 * Sync shared translation sections from a reference app to other apps.
 * Only syncs top-level sections that exist in multiple apps.
 */
export async function syncTranslations(repos, opts) {
  const willApply = opts.apply && !opts.dryRun
  header(willApply ? 'Syncing Shared Translations' : 'Sync Preview (dry-run)')

  if (!willApply) {
    console.log(`  ${c.dim}Pass --apply to write changes. Default is dry-run.${c.reset}\n`)
  }

  const changes = []

  for (const repo of repos) {
    const translations = discoverTranslations(repo.diskPath)
    if (translations.length < 2) continue

    // Load spec for product sections
    const spec = loadSpec(repo.ecosystem)
    const productSections = new Set(spec?.productSections || [])

    console.log(`\n  ${c.bold}${repo.name}${c.reset}`)

    // Use first translation set as reference
    const reference = translations[0]
    console.log(`  ${c.dim}Reference: ${reference.relPath}/${c.reset}`)

    for (const locale of reference.locales) {
      const refData = reference.data.get(locale)
      if (!refData) continue

      const refSections = getTopLevelSections(refData)

      for (const target of translations.slice(1)) {
        const targetFilePath = join(target.dir, `${locale}.json`)
        if (!existsSync(targetFilePath)) continue

        let targetData
        try {
          targetData = JSON.parse(readFileSync(targetFilePath, 'utf-8'))
        } catch { continue }

        let modified = false

        for (const section of refSections) {
          if (productSections.has(section)) continue // Don't sync product-specific
          if (!refData[section] || typeof refData[section] !== 'object') continue

          // Only sync if this section already exists in the target (shared sections)
          if (!(section in targetData)) continue

          // Merge missing keys from reference into target
          const added = mergeSection(targetData[section], refData[section])
          if (added > 0) {
            modified = true
            changes.push({
              repo: repo.name,
              locale,
              from: reference.relPath,
              to: target.relPath,
              section,
              keysAdded: added,
            })
          }
        }

        if (modified && willApply) {
          writeFileSync(targetFilePath, JSON.stringify(targetData, null, 2) + '\n', 'utf-8')
        }
      }
    }
  }

  if (changes.length === 0) {
    console.log(`  ${c.green}✓ All shared sections are in sync.${c.reset}`)
  } else {
    for (const change of changes) {
      const action = willApply ? `${c.green}SYNCED${c.reset}` : `${c.yellow}WOULD SYNC${c.reset}`
      console.log(`  ${action} ${change.locale}/${change.section}: ${change.from} → ${change.to} ${c.dim}(+${change.keysAdded} keys)${c.reset}`)
    }

    const totalKeys = changes.reduce((sum, ch) => sum + ch.keysAdded, 0)
    console.log(`\n  ${c.bold}Summary:${c.reset} ${totalKeys} keys across ${changes.length} sync operations`)
    if (!willApply) console.log(`  ${c.dim}Run with --apply to write changes.${c.reset}`)
  }

  if (opts.json) jsonOutput(changes)
  return changes
}

/**
 * Merge missing keys from source into target (recursively).
 * Returns count of keys added.
 */
function mergeSection(target, source) {
  let added = 0
  for (const [key, value] of Object.entries(source)) {
    if (!(key in target)) {
      target[key] = typeof value === 'object' && !Array.isArray(value) ? deepClone(value) : ''
      added += typeof value === 'object' ? countLeafKeys(value) : 1
    } else if (typeof value === 'object' && !Array.isArray(value) && typeof target[key] === 'object') {
      added += mergeSection(target[key], value)
    }
  }
  return added
}

function deepClone(obj) {
  const clone = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      clone[key] = deepClone(value)
    } else {
      clone[key] = typeof value === 'string' ? '' : value
    }
  }
  return clone
}

function countLeafKeys(obj) {
  let count = 0
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      count += countLeafKeys(value)
    } else {
      count++
    }
  }
  return count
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
