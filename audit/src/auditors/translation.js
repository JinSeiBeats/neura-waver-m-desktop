import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, extname } from 'node:path'

/**
 * translation auditor
 * Finds messages/ directories with locale JSON files, compares keys
 * across locales, and reports missing translations.
 */

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

export const translation = {
  id: 'translation',
  name: 'Translation Coverage',
  category: 'i18n',

  appliesTo(repo) {
    if (!repo.exists || repo.type === 'reference') return false
    // Only applies if we can find a messages/ directory
    return findMessagesDirs(repo.diskPath, 2).length > 0
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath
    const messagesDirs = findMessagesDirs(p, 3)

    for (const messagesDir of messagesDirs) {
      const relDir = messagesDir.replace(p, '').replace(/\\/g, '/').replace(/^\//, '')

      // Find locale JSON files
      let files
      try {
        files = readdirSync(messagesDir)
          .filter(f => extname(f) === '.json')
          .sort()
      } catch {
        continue
      }

      if (files.length < 2) {
        if (files.length === 1) {
          findings.push({
            id: `I18N-SINGLE-${relDir.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 10)}`,
            auditor: 'translation',
            severity: 'low',
            title: `Only one locale file in ${relDir}/`,
            detail: `Found only ${files[0]} in ${relDir}/. If the app supports i18n, additional locale files are expected.`,
            file: relDir,
            suggestedFix: 'Add locale files for supported languages (e.g. en.json, de.json).',
          })
        }
        continue
      }

      // Load all locale keys (flattened)
      const localeKeys = new Map() // locale -> Set<key>
      const allKeys = new Set()

      for (const file of files) {
        const locale = file.replace('.json', '')
        const filePath = join(messagesDir, file)
        try {
          const content = JSON.parse(readFileSync(filePath, 'utf-8'))
          const keys = flattenKeys(content)
          localeKeys.set(locale, keys)
          for (const key of keys) {
            allKeys.add(key)
          }
        } catch {
          findings.push({
            id: `I18N-PARSE-${locale.toUpperCase()}`,
            auditor: 'translation',
            severity: 'medium',
            title: `Invalid JSON in ${relDir}/${file}`,
            detail: `Could not parse ${file} as JSON.`,
            file: `${relDir}/${file}`,
            suggestedFix: 'Fix JSON syntax errors in the locale file.',
          })
        }
      }

      // Compare each locale against the full key set
      for (const [locale, keys] of localeKeys) {
        const missing = []
        for (const key of allKeys) {
          if (!keys.has(key)) {
            missing.push(key)
          }
        }

        if (missing.length > 0) {
          const sample = missing.slice(0, 10)
          findings.push({
            id: `I18N-MISS-${locale.toUpperCase().replace(/[^A-Z]/gi, '').slice(0, 5)}`,
            auditor: 'translation',
            severity: 'medium',
            title: `${locale}: ${missing.length} missing translation key(s) in ${relDir}/`,
            detail: `Locale "${locale}" is missing ${missing.length} key(s) present in other locales: ${sample.join(', ')}${missing.length > 10 ? '...' : ''}`,
            file: `${relDir}/${locale}.json`,
            suggestedFix: `Add the missing ${missing.length} key(s) to ${locale}.json.`,
          })
        }
      }

      // Check for empty string values (untranslated placeholders)
      for (const [locale, keys] of localeKeys) {
        const filePath = join(messagesDir, `${locale}.json`)
        try {
          const content = JSON.parse(readFileSync(filePath, 'utf-8'))
          const emptyKeys = findEmptyValues(content)
          if (emptyKeys.length > 0) {
            findings.push({
              id: `I18N-EMPTY-${locale.toUpperCase().replace(/[^A-Z]/gi, '').slice(0, 5)}`,
              auditor: 'translation',
              severity: 'low',
              title: `${locale}: ${emptyKeys.length} empty translation value(s)`,
              detail: `Locale "${locale}" has ${emptyKeys.length} key(s) with empty string values: ${emptyKeys.slice(0, 5).join(', ')}${emptyKeys.length > 5 ? '...' : ''}`,
              file: `${relDir}/${locale}.json`,
              suggestedFix: `Translate or remove the ${emptyKeys.length} empty key(s) in ${locale}.json.`,
            })
          }
        } catch {}
      }
    }

    return findings
  },
}

/**
 * Find messages/ directories up to maxDepth.
 */
function findMessagesDirs(dir, maxDepth, depth = 0) {
  const dirs = []
  if (depth > maxDepth) return dirs

  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return dirs
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (SKIP_DIRS.has(entry.name)) continue

    const fullPath = join(dir, entry.name)

    if (entry.name === 'messages' || entry.name === 'locales' || entry.name === 'i18n') {
      // Check if it contains JSON files
      try {
        const children = readdirSync(fullPath)
        if (children.some(f => extname(f) === '.json')) {
          dirs.push(fullPath)
        }
      } catch {}
    } else {
      dirs.push(...findMessagesDirs(fullPath, maxDepth, depth + 1))
    }
  }

  return dirs
}

/**
 * Flatten a nested JSON object into dot-separated keys.
 * Returns a Set of all key paths.
 */
function flattenKeys(obj, prefix = '') {
  const keys = new Set()
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const subKey of flattenKeys(value, fullKey)) {
        keys.add(subKey)
      }
    } else {
      keys.add(fullKey)
    }
  }
  return keys
}

/**
 * Find keys with empty string values in a nested object.
 */
function findEmptyValues(obj, prefix = '') {
  const emptyKeys = []
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value === '') {
      emptyKeys.push(fullKey)
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      emptyKeys.push(...findEmptyValues(value, fullKey))
    }
  }
  return emptyKeys
}
