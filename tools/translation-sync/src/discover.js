import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, extname } from 'node:path'

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', '.turbo',
  '.cache', 'coverage', '.pnpm', '.yarn',
])

const MESSAGES_DIR_NAMES = new Set(['messages', 'locales', 'i18n'])

/**
 * Find all messages directories in a repo, including workspace apps.
 * Returns array of { dir, relPath, locales, keys }
 */
export function discoverTranslations(repoPath) {
  const results = []
  const messagesDirs = findMessagesDirs(repoPath, 3)

  for (const dir of messagesDirs) {
    const relPath = dir.replace(repoPath, '').replace(/\\/g, '/').replace(/^\//, '')
    const localeData = loadLocaleData(dir)

    results.push({
      dir,
      relPath,
      ...localeData,
    })
  }

  return results
}

/**
 * Load all locale files from a messages directory.
 * Returns { locales: string[], keys: Map<locale, Set<key>>, allKeys: Set<key>, emptyKeys: Map<locale, string[]> }
 */
export function loadLocaleData(messagesDir) {
  const files = readdirSync(messagesDir)
    .filter(f => extname(f) === '.json')
    .sort()

  const locales = files.map(f => f.replace('.json', ''))
  const keys = new Map()
  const allKeys = new Set()
  const emptyKeys = new Map()
  const data = new Map() // locale -> parsed JSON

  for (const file of files) {
    const locale = file.replace('.json', '')
    const filePath = join(messagesDir, file)
    try {
      const content = JSON.parse(readFileSync(filePath, 'utf-8'))
      data.set(locale, content)
      const flatKeys = flattenKeys(content)
      keys.set(locale, flatKeys)
      for (const key of flatKeys) allKeys.add(key)

      const empty = findEmptyValues(content)
      if (empty.length > 0) emptyKeys.set(locale, empty)
    } catch {}
  }

  return { locales, keys, allKeys, emptyKeys, data }
}

/**
 * Flatten a nested JSON object into dot-separated keys.
 */
export function flattenKeys(obj, prefix = '') {
  const keys = new Set()
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const subKey of flattenKeys(value, fullKey)) keys.add(subKey)
    } else {
      keys.add(fullKey)
    }
  }
  return keys
}

/**
 * Find keys with empty string values.
 */
export function findEmptyValues(obj, prefix = '') {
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

/**
 * Get the top-level sections from a locale JSON.
 */
export function getTopLevelSections(obj) {
  return Object.keys(obj).filter(k => typeof obj[k] === 'object' && !Array.isArray(obj[k]))
}

/**
 * Set a nested key in an object, creating intermediate objects.
 */
export function setNestedKey(obj, keyPath, value) {
  const parts = keyPath.split('.')
  let current = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (!(parts[i] in current) || typeof current[parts[i]] !== 'object') {
      current[parts[i]] = {}
    }
    current = current[parts[i]]
  }
  current[parts[parts.length - 1]] = value
}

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

    if (MESSAGES_DIR_NAMES.has(entry.name)) {
      try {
        const children = readdirSync(fullPath)
        if (children.some(f => extname(f) === '.json')) dirs.push(fullPath)
      } catch {}
    } else {
      dirs.push(...findMessagesDirs(fullPath, maxDepth, depth + 1))
    }
  }

  return dirs
}
