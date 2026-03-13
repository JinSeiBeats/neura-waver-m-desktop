import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * starter-score auditor
 * Scores ecosystem starters against the gold standard checklist.
 * Reads templates/starter-checklist.yaml and checks each starter repo
 * for required files, directories, minimum counts, and required features.
 */

const __dirname = dirname(fileURLToPath(import.meta.url))

/**
 * Simple YAML parser for the starter checklist format.
 * Handles our specific structure: top-level keys mapping to arrays of objects
 * with simple key: value pairs (strings and numbers).
 */
function parseChecklist(content) {
  const result = {}
  let currentKey = null
  let currentItem = null
  let inArray = false

  for (const rawLine of content.split('\n')) {
    // Skip comments and empty lines
    const line = rawLine.replace(/#.*$/, '')
    if (!line.trim()) continue

    // Top-level key (no indent): "required_files:" or "version: 1"
    const topMatch = line.match(/^(\w+):\s*(.*)$/)
    if (topMatch) {
      // Save previous item
      if (currentItem && currentKey) {
        if (!result[currentKey]) result[currentKey] = []
        result[currentKey].push(currentItem)
      }
      currentItem = null

      const value = topMatch[2].trim().replace(/^"|"$/g, '')
      if (value) {
        // Simple top-level scalar (e.g., version: 1)
        result[topMatch[1]] = isNaN(Number(value)) ? value : Number(value)
        currentKey = null
        inArray = false
      } else {
        currentKey = topMatch[1]
        inArray = true
      }
      continue
    }

    if (!inArray || !currentKey) continue

    // Array item start: "  - key: value"
    const arrayItemMatch = line.match(/^\s+-\s+(\w+):\s*"?(.+?)"?\s*$/)
    if (arrayItemMatch) {
      // Save previous item
      if (currentItem) {
        if (!result[currentKey]) result[currentKey] = []
        result[currentKey].push(currentItem)
      }
      const val = arrayItemMatch[2].replace(/^"|"$/g, '')
      currentItem = { [arrayItemMatch[1]]: isNaN(Number(val)) ? val : Number(val) }
      continue
    }

    // Continuation of array item: "    key: value"
    const propMatch = line.match(/^\s{4,}(\w+):\s*"?(.+?)"?\s*$/)
    if (propMatch && currentItem) {
      const val = propMatch[2].replace(/^"|"$/g, '')
      currentItem[propMatch[1]] = isNaN(Number(val)) ? val : Number(val)
    }
  }

  // Push last item
  if (currentItem && currentKey) {
    if (!result[currentKey]) result[currentKey] = []
    result[currentKey].push(currentItem)
  }

  return result
}

function loadChecklist() {
  const checklistPath = resolve(__dirname, '..', '..', '..', 'templates', 'starter-checklist.yaml')
  if (!existsSync(checklistPath)) {
    throw new Error(`Starter checklist not found at ${checklistPath}`)
  }
  const raw = readFileSync(checklistPath, 'utf-8')
  return parseChecklist(raw)
}

/**
 * Count files matching a simple glob pattern in a directory.
 * Supports *.ext and ** patterns (shallow implementation).
 */
function countFiles(basePath, pattern) {
  if (!existsSync(basePath)) return 0

  // Handle **/PATTERN — recursive search
  if (pattern.startsWith('**/')) {
    const filePattern = pattern.slice(3)
    return countFilesRecursive(basePath, filePattern)
  }

  // Handle *.ext — single directory
  const ext = pattern.startsWith('*.') ? pattern.slice(1) : null
  try {
    const entries = readdirSync(basePath)
    if (ext) {
      return entries.filter(e => e.endsWith(ext)).length
    }
    return entries.filter(e => e === pattern).length
  } catch {
    return 0
  }
}

function countFilesRecursive(dir, filename) {
  let count = 0
  try {
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        count += countFilesRecursive(fullPath, filename)
      } else if (entry.isFile()) {
        if (filename.startsWith('*.')) {
          if (entry.name.endsWith(filename.slice(1))) count++
        } else if (entry.name === filename) {
          count++
        }
      }
    }
  } catch {
    // Permission error or similar
  }
  return count
}

/**
 * Check if a feature requirement is met.
 * Parses simple "X exists OR Y exists" checks.
 */
function checkFeature(repoPath, check) {
  // Parse "path/ exists OR other/ exists" style checks
  const parts = check.split(/\s+OR\s+/i)
  for (const part of parts) {
    const match = part.trim().match(/^(.+?)\s+exists$/)
    if (!match) continue
    const checkPath = match[1].trim()

    // Handle glob-like patterns (e.g., apps/*worker*/)
    if (checkPath.includes('*')) {
      const dir = join(repoPath, checkPath.split('*')[0])
      const globSuffix = checkPath.split('*').slice(1).join('*').replace(/\*|\//g, '')
      if (existsSync(dir)) {
        try {
          const entries = readdirSync(dir)
          if (entries.some(e => e.toLowerCase().includes(globSuffix.toLowerCase()) || globSuffix === '')) {
            return true
          }
        } catch {
          // ignore
        }
      }
    } else {
      if (existsSync(join(repoPath, checkPath))) {
        return true
      }
    }
  }
  return false
}

function scoreSeverity(score) {
  if (score < 50) return 'critical'
  if (score < 80) return 'warning'
  return 'info'
}

export const starterScore = {
  id: 'starter-score',
  name: 'Starter Score',
  category: 'quality',

  appliesTo(repo) {
    return repo.exists && repo.type === 'starter'
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath
    const checklist = loadChecklist()

    let totalItems = 0
    let passedItems = 0
    const missingByCategory = {}

    function trackMissing(category, label) {
      if (!missingByCategory[category]) missingByCategory[category] = []
      missingByCategory[category].push(label)
    }

    // 1. Check required files
    for (const file of checklist.required_files) {
      totalItems++
      if (existsSync(join(p, file.path))) {
        passedItems++
      } else {
        trackMissing(file.category, file.path)
        findings.push({
          id: `STARTER-FILE-${file.path.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12)}`,
          auditor: 'starter-score',
          severity: 'low',
          title: `Missing required file: ${file.path}`,
          detail: `Starter checklist requires "${file.path}" (category: ${file.category}).`,
          suggestedFix: `Create ${file.path} following the finder-starter reference.`,
        })
      }
    }

    // 2. Check required directories
    for (const dir of checklist.required_directories) {
      totalItems++
      const dirPath = join(p, dir.path.replace(/\/$/, ''))
      if (existsSync(dirPath) && statSync(dirPath).isDirectory()) {
        passedItems++
      } else {
        trackMissing(dir.category, dir.path)
        findings.push({
          id: `STARTER-DIR-${dir.path.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12)}`,
          auditor: 'starter-score',
          severity: 'low',
          title: `Missing required directory: ${dir.path}`,
          detail: `Starter checklist requires directory "${dir.path}" (category: ${dir.category}).`,
          suggestedFix: `Create ${dir.path} directory.`,
        })
      }
    }

    // 3. Check minimum counts
    for (const countItem of checklist.minimum_counts) {
      totalItems++
      const countDir = join(p, countItem.path)
      const actual = countFiles(countDir, countItem.pattern)
      if (actual >= countItem.minimum) {
        passedItems++
      } else {
        trackMissing(countItem.category, `${countItem.item} (${actual}/${countItem.minimum})`)
        findings.push({
          id: `STARTER-COUNT-${countItem.item.toUpperCase().replace(/[^A-Z]/g, '')}`,
          auditor: 'starter-score',
          severity: actual === 0 ? 'medium' : 'low',
          title: `Insufficient ${countItem.item}: ${actual}/${countItem.minimum}`,
          detail: `Found ${actual} ${countItem.pattern} files in ${countItem.path}, minimum is ${countItem.minimum}.`,
          suggestedFix: `Add more ${countItem.item} to meet the minimum of ${countItem.minimum}.`,
        })
      }
    }

    // 4. Check required features
    for (const feature of checklist.required_features) {
      totalItems++
      if (checkFeature(p, feature.check)) {
        passedItems++
      } else {
        trackMissing(feature.category, feature.name)
        findings.push({
          id: `STARTER-FEAT-${feature.name.toUpperCase().replace(/[^A-Z]/g, '')}`,
          auditor: 'starter-score',
          severity: 'low',
          title: `Missing feature: ${feature.name}`,
          detail: `Feature check failed: ${feature.check} (category: ${feature.category}).`,
          suggestedFix: `Implement the "${feature.name}" feature per the starter checklist.`,
        })
      }
    }

    // 5. Calculate overall score
    const score = totalItems > 0 ? Math.round((passedItems / totalItems) * 100) : 0
    const severity = scoreSeverity(score)

    // Build category summary
    const categoryLines = Object.entries(missingByCategory)
      .map(([cat, items]) => `  ${cat}: missing ${items.length} (${items.join(', ')})`)
      .join('\n')

    findings.unshift({
      id: 'STARTER-SCORE',
      auditor: 'starter-score',
      severity,
      title: `Starter score: ${score}% (${passedItems}/${totalItems} items)`,
      detail: `${repo.name} scores ${score}% against the gold standard starter checklist.\n` +
        (categoryLines ? `Missing by category:\n${categoryLines}` : 'All checklist items present.'),
      suggestedFix: score < 100
        ? `Address missing items to reach 100%. Reference: master-weaver-finder-starter.`
        : 'Score is perfect. No action needed.',
    })

    return findings
  },
}
