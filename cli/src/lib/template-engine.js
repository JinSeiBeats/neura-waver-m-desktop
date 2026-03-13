import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { resolve, join, relative, extname, posix } from 'node:path'
import { createHash } from 'node:crypto'

/**
 * Normalize Windows backslashes to forward slashes for consistent template paths.
 */
function normalizePath(p) {
  return p.replace(/\\/g, '/')
}

/**
 * SHA-256 hash of content, returned as hex string.
 */
export function hashContent(content) {
  return createHash('sha256').update(content, 'utf-8').digest('hex')
}

/**
 * Render a template string by substituting {{VARIABLE}} placeholders
 * with values from the variables map.
 *
 * Unresolved variables are left as-is (so downstream tooling can detect them).
 */
export function renderTemplate(templateContent, variables) {
  return templateContent.replace(/\{\{([A-Z_][A-Z0-9_]*)\}\}/g, (match, varName) => {
    if (varName in variables) {
      return variables[varName]
    }
    return match // leave unresolved placeholders intact
  })
}

/**
 * Determine the sync header format based on file extension.
 * Returns null for file types that do not support comment headers.
 */
function makeSyncHeader(hash, templateRelPath, ext) {
  const meta = `@mw-sync: sha256=${hash} template=${templateRelPath}`

  switch (ext) {
    case '.ts':
    case '.js':
    case '.jsx':
    case '.tsx':
    case '.sh':
      return `// ${meta}`
    case '.md':
      return `<!-- ${meta} -->`
    case '.json':
      // JSON headers are embedded as _mw_sync key — handled separately
      return null
    default:
      return `// ${meta}`
  }
}

/**
 * Inject the sync metadata into rendered content.
 *
 * For .json files, the metadata is added as a top-level `_mw_sync` key.
 * For all other files, a comment header is prepended.
 */
export function injectSyncMeta(renderedContent, hash, templateRelPath, ext) {
  if (ext === '.json') {
    try {
      const parsed = JSON.parse(renderedContent)
      parsed._mw_sync = {
        sha256: hash,
        template: templateRelPath,
      }
      return JSON.stringify(parsed, null, 2) + '\n'
    } catch {
      // If JSON parse fails, fall back to comment-style header
      return `// @mw-sync: sha256=${hash} template=${templateRelPath}\n${renderedContent}`
    }
  }

  const header = makeSyncHeader(hash, templateRelPath, ext)
  if (!header) return renderedContent

  // For .md files that start with ---, place header before frontmatter
  if (ext === '.md' && renderedContent.startsWith('---')) {
    return `${header}\n${renderedContent}`
  }

  return `${header}\n${renderedContent}`
}

/**
 * Extract the @mw-sync metadata from an existing file's content.
 * Returns { sha256, template } or null if no sync header found.
 */
export function extractSyncMeta(content, ext) {
  if (ext === '.json') {
    try {
      const parsed = JSON.parse(content)
      if (parsed._mw_sync && parsed._mw_sync.sha256) {
        return { sha256: parsed._mw_sync.sha256, template: parsed._mw_sync.template }
      }
    } catch {
      // fall through
    }
    return null
  }

  // Match comment-style headers
  const patterns = [
    /^\/\/\s*@mw-sync:\s*sha256=([a-f0-9]+)\s+template=(.+)$/m,
    /^<!--\s*@mw-sync:\s*sha256=([a-f0-9]+)\s+template=(.+?)\s*-->$/m,
  ]

  for (const pattern of patterns) {
    const match = content.match(pattern)
    if (match) {
      return { sha256: match[1], template: match[2] }
    }
  }

  return null
}

/**
 * Walk a directory recursively and return all file paths (absolute).
 */
function walkDir(dir) {
  const results = []
  if (!existsSync(dir)) return results

  const entries = readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkDir(fullPath))
    } else if (entry.isFile()) {
      results.push(fullPath)
    }
  }
  return results
}

/**
 * Determine the output path inside the target repo for a given template.
 *
 * Template category mapping:
 *   claude-hooks/   -> .claude/hooks/
 *   claude-skills/  -> .claude/commands/
 *   claude-rules/   -> .claude/rules/
 *   claude-agents/  -> .claude/agents/
 *   claude-config/  -> .claude/
 *   claude-settings/ -> .claude/
 */
function mapOutputPath(templateRelPath) {
  // Remove .template suffix if present
  let outPath = templateRelPath.replace(/\.template$/, '')

  // Map template directories to target directories
  const mappings = [
    { from: 'claude-hooks/base/', to: '.claude/hooks/' },
    { from: 'claude-hooks/finder/', to: '.claude/hooks/' },
    { from: 'claude-hooks/odyn/', to: '.claude/hooks/' },
    { from: 'claude-hooks/etd/', to: '.claude/hooks/' },
    { from: 'claude-hooks/dashboard/', to: '.claude/hooks/' },
    { from: 'claude-hooks/crowds/', to: '.claude/hooks/' },
    { from: 'claude-hooks/feedback/', to: '.claude/hooks/' },
    { from: 'claude-hooks/devtools/', to: '.claude/hooks/' },
    { from: 'claude-skills/base/', to: '.claude/commands/' },
    { from: 'claude-skills/finder/', to: '.claude/commands/' },
    { from: 'claude-skills/odyn/', to: '.claude/commands/' },
    { from: 'claude-skills/etd/', to: '.claude/commands/' },
    { from: 'claude-skills/dashboard/', to: '.claude/commands/' },
    { from: 'claude-skills/crowds/', to: '.claude/commands/' },
    { from: 'claude-skills/feedback/', to: '.claude/commands/' },
    { from: 'claude-skills/devtools/', to: '.claude/commands/' },
    { from: 'claude-rules/base/', to: '.claude/rules/' },
    { from: 'claude-rules/finder/', to: '.claude/rules/' },
    { from: 'claude-rules/odyn/', to: '.claude/rules/' },
    { from: 'claude-rules/etd/', to: '.claude/rules/' },
    { from: 'claude-rules/dashboard/', to: '.claude/rules/' },
    { from: 'claude-rules/crowds/', to: '.claude/rules/' },
    { from: 'claude-rules/feedback/', to: '.claude/rules/' },
    { from: 'claude-rules/devtools/', to: '.claude/rules/' },
    { from: 'claude-agents/finder/', to: '.claude/agents/' },
    { from: 'claude-agents/odyn/', to: '.claude/agents/' },
    { from: 'claude-agents/etd/', to: '.claude/agents/' },
    { from: 'claude-agents/dashboard/', to: '.claude/agents/' },
    { from: 'claude-agents/crowds/', to: '.claude/agents/' },
    { from: 'claude-agents/feedback/', to: '.claude/agents/' },
    { from: 'claude-agents/devtools/', to: '.claude/agents/' },
    { from: 'claude-config/', to: '.claude/' },
    { from: 'claude-settings/', to: '.claude/' },
  ]

  for (const { from, to } of mappings) {
    if (outPath.startsWith(from)) {
      outPath = to + outPath.slice(from.length)
      return outPath
    }
  }

  // Fallback: keep as-is under .claude/
  return '.claude/' + outPath
}

/**
 * Classify a template path into a sync target category.
 * Returns one of: hooks, skills, rules, agents, config, settings
 */
function classifyTemplate(templateRelPath) {
  if (templateRelPath.startsWith('claude-hooks/')) return 'hooks'
  if (templateRelPath.startsWith('claude-skills/')) return 'skills'
  if (templateRelPath.startsWith('claude-rules/')) return 'rules'
  if (templateRelPath.startsWith('claude-agents/')) return 'agents'
  if (templateRelPath.startsWith('claude-config/')) return 'config'
  if (templateRelPath.startsWith('claude-settings/')) return 'settings'
  return 'other'
}

/**
 * Determine which template tier directories apply for a given ecosystem.
 *
 * Every repo gets base/. Ecosystem-specific repos also get their ecosystem dir.
 * e.g., ecosystem="finder" gets: base/ + finder/
 */
function getTierDirs(ecosystem) {
  const tiers = ['base']
  if (ecosystem && ecosystem !== 'reference') {
    tiers.push(ecosystem)
  }
  return tiers
}

/**
 * Load and validate a .claude-sync.json from a target repo.
 * Returns the parsed config or a default if the file is missing.
 */
export function loadSyncConfig(repoPath) {
  const configPath = join(repoPath, '.claude-sync.json')

  const defaults = {
    ecosystem: null,
    variables: {},
    overrides: {},
    extraFiles: {},
    skipFiles: [],
  }

  if (!existsSync(configPath)) {
    return { ...defaults, _missing: true }
  }

  try {
    const raw = JSON.parse(readFileSync(configPath, 'utf-8'))
    return {
      ecosystem: raw.ecosystem || null,
      variables: raw.variables || {},
      overrides: raw.overrides || {},
      extraFiles: raw.extraFiles || {},
      skipFiles: raw.skipFiles || [],
      _missing: false,
    }
  } catch (err) {
    throw new Error(`Failed to parse .claude-sync.json in ${repoPath}: ${err.message}`)
  }
}

/**
 * Validate a .claude-sync.json config object.
 * Returns an array of error strings (empty = valid).
 */
export function validateSyncConfig(config) {
  const errors = []

  if (config._missing) {
    errors.push('.claude-sync.json not found — will use defaults (base templates only)')
    return errors
  }

  if (config.ecosystem && typeof config.ecosystem !== 'string') {
    errors.push('"ecosystem" must be a string')
  }

  if (config.variables && typeof config.variables !== 'object') {
    errors.push('"variables" must be an object')
  }

  if (config.overrides && typeof config.overrides !== 'object') {
    errors.push('"overrides" must be an object')
  }

  if (config.extraFiles && typeof config.extraFiles !== 'object') {
    errors.push('"extraFiles" must be an object')
  }

  if (config.skipFiles && !Array.isArray(config.skipFiles)) {
    errors.push('"skipFiles" must be an array')
  }

  // Check that override values are booleans
  for (const [key, val] of Object.entries(config.overrides || {})) {
    if (typeof val !== 'boolean') {
      errors.push(`overrides["${key}"] must be true or false, got ${typeof val}`)
    }
  }

  return errors
}

/**
 * Core sync engine. Collects all template files that apply to a repo,
 * renders them, and compares against existing files.
 *
 * Returns an array of sync actions:
 *   { templateRelPath, outputRelPath, action, renderedContent, existingContent, diff? }
 *
 * Actions: 'create', 'update', 'unchanged', 'skip-override', 'skip-file'
 */
export function planSync(templatesRoot, repoPath, syncConfig, targetFilter) {
  const { ecosystem, variables, overrides, extraFiles, skipFiles } = syncConfig
  const tiers = getTierDirs(ecosystem)
  const actions = []

  // Template category directories to scan
  const categories = [
    { dir: 'claude-hooks', filter: 'hooks' },
    { dir: 'claude-skills', filter: 'skills' },
    { dir: 'claude-rules', filter: 'rules' },
    { dir: 'claude-agents', filter: 'agents' },
    { dir: 'claude-config', filter: 'config' },
    { dir: 'claude-settings', filter: 'settings' },
  ]

  for (const { dir, filter } of categories) {
    // Skip if target filter doesn't match
    if (targetFilter && targetFilter !== 'all' && targetFilter !== filter) {
      continue
    }

    const categoryDir = join(templatesRoot, dir)
    if (!existsSync(categoryDir)) continue

    // For config, files live directly in the dir (no tier subdirs)
    if (dir === 'claude-config') {
      const files = walkDir(categoryDir)
      for (const filePath of files) {
        const templateRelPath = normalizePath(relative(templatesRoot, filePath))
        processTemplateFile(filePath, templateRelPath, variables, overrides, skipFiles, repoPath, actions)
      }
      continue
    }

    // For settings, pick base.json + ecosystem-specific json only
    if (dir === 'claude-settings') {
      const files = walkDir(categoryDir)
      for (const filePath of files) {
        const templateRelPath = normalizePath(relative(templatesRoot, filePath))
        const fileName = templateRelPath.split('/').pop()
        const nameWithoutExt = fileName.replace(/\.json$/, '').replace(/\.template$/, '')

        // Always include base; include ecosystem-specific if matching
        if (nameWithoutExt === 'base' || nameWithoutExt === ecosystem) {
          processTemplateFile(filePath, templateRelPath, variables, overrides, skipFiles, repoPath, actions)
        }
      }
      continue
    }

    // For hooks/skills/rules/agents, scan tier directories
    for (const tier of tiers) {
      const tierDir = join(categoryDir, tier)
      if (!existsSync(tierDir)) continue

      const files = walkDir(tierDir)

      // Dedup: when both FOO.md and FOO.md.template exist, prefer the .template version
      // because it supports variable substitution. Build a set of .template base names.
      const templateVersions = new Set()
      for (const filePath of files) {
        if (filePath.endsWith('.template')) {
          // e.g. SKILL.md.template -> store the base path SKILL.md
          templateVersions.add(filePath.replace(/\.template$/, ''))
        }
      }

      for (const filePath of files) {
        // Skip the plain version if a .template sibling exists
        if (!filePath.endsWith('.template') && templateVersions.has(filePath)) {
          continue
        }

        const templateRelPath = normalizePath(relative(templatesRoot, filePath))
        processTemplateFile(filePath, templateRelPath, variables, overrides, skipFiles, repoPath, actions)
      }
    }
  }

  // Handle extraFiles mappings
  if (targetFilter === 'all' || !targetFilter) {
    for (const [outputPath, templatePath] of Object.entries(extraFiles)) {
      const fullTemplatePath = join(templatesRoot, templatePath)
      if (!existsSync(fullTemplatePath)) {
        actions.push({
          templateRelPath: normalizePath(templatePath),
          outputRelPath: normalizePath(outputPath),
          action: 'error',
          error: `Extra file template not found: ${templatePath}`,
          renderedContent: null,
          existingContent: null,
        })
        continue
      }
      processTemplateFile(
        fullTemplatePath,
        normalizePath(templatePath),
        variables,
        overrides,
        skipFiles,
        repoPath,
        actions,
        normalizePath(outputPath) // explicit output override
      )
    }
  }

  return actions
}

/**
 * Process a single template file: render, hash, compare, produce action.
 */
function processTemplateFile(filePath, templateRelPath, variables, overrides, skipFiles, repoPath, actions, outputOverride) {
  // Check skipFiles
  if (skipFiles.includes(templateRelPath)) {
    actions.push({
      templateRelPath,
      outputRelPath: outputOverride || mapOutputPath(templateRelPath),
      action: 'skip-file',
      renderedContent: null,
      existingContent: null,
    })
    return
  }

  // Check overrides — if override is true, the repo owns the file (skip sync)
  if (overrides[templateRelPath] === true) {
    actions.push({
      templateRelPath,
      outputRelPath: outputOverride || mapOutputPath(templateRelPath),
      action: 'skip-override',
      renderedContent: null,
      existingContent: null,
    })
    return
  }

  const outputRelPath = outputOverride || mapOutputPath(templateRelPath)
  const isTemplate = filePath.endsWith('.template')

  // Read template content
  let content
  try {
    content = readFileSync(filePath, 'utf-8')
  } catch (err) {
    actions.push({
      templateRelPath,
      outputRelPath,
      action: 'error',
      error: `Failed to read template: ${err.message}`,
      renderedContent: null,
      existingContent: null,
    })
    return
  }

  // Render if it's a .template file
  let rendered = isTemplate ? renderTemplate(content, variables) : content

  // Determine output file extension (after .template removal)
  const outputExt = extname(outputRelPath)

  // Hash the rendered content (before injecting sync header)
  const hash = hashContent(rendered)

  // Inject sync metadata
  rendered = injectSyncMeta(rendered, hash, templateRelPath, outputExt)

  // Compare against existing file
  const existingPath = join(repoPath, outputRelPath)
  let existingContent = null
  let action = 'create'

  if (existsSync(existingPath)) {
    try {
      existingContent = readFileSync(existingPath, 'utf-8')
    } catch {
      existingContent = null
    }

    if (existingContent !== null) {
      // Check if existing file has sync metadata
      const existingMeta = extractSyncMeta(existingContent, outputExt)

      if (existingContent === rendered) {
        action = 'unchanged'
      } else if (existingMeta && existingMeta.sha256 === hash) {
        // Content hash matches but metadata line differs (shouldn't happen often)
        action = 'unchanged'
      } else {
        action = 'update'
      }
    }
  }

  actions.push({
    templateRelPath,
    outputRelPath,
    action,
    renderedContent: rendered,
    existingContent,
  })
}

/**
 * Generate a unified diff between two strings.
 * Simple line-based diff (no external deps).
 */
export function simpleDiff(oldContent, newContent, filePath) {
  if (!oldContent && !newContent) return ''
  if (!oldContent) oldContent = ''
  if (!newContent) newContent = ''

  const oldLines = oldContent.split('\n')
  const newLines = newContent.split('\n')
  const output = []

  output.push(`--- a/${filePath}`)
  output.push(`+++ b/${filePath}`)

  // Simple diff: find first and last difference, show context
  let firstDiff = -1
  let lastDiff = -1
  const maxLen = Math.max(oldLines.length, newLines.length)

  for (let i = 0; i < maxLen; i++) {
    if (oldLines[i] !== newLines[i]) {
      if (firstDiff === -1) firstDiff = i
      lastDiff = i
    }
  }

  if (firstDiff === -1) {
    output.push('(no differences)')
    return output.join('\n')
  }

  // Show context around changes (3 lines before/after)
  const ctxStart = Math.max(0, firstDiff - 3)
  const ctxEnd = Math.min(maxLen - 1, lastDiff + 3)

  const oldStart = ctxStart + 1
  const oldCount = Math.min(oldLines.length, ctxEnd + 1) - ctxStart
  const newStart = ctxStart + 1
  const newCount = Math.min(newLines.length, ctxEnd + 1) - ctxStart

  output.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`)

  for (let i = ctxStart; i <= ctxEnd; i++) {
    const oldLine = i < oldLines.length ? oldLines[i] : undefined
    const newLine = i < newLines.length ? newLines[i] : undefined

    if (oldLine === newLine) {
      output.push(` ${oldLine}`)
    } else {
      if (oldLine !== undefined) output.push(`-${oldLine}`)
      if (newLine !== undefined) output.push(`+${newLine}`)
    }
  }

  return output.join('\n')
}

/**
 * List all unresolved {{VARIABLE}} placeholders in a rendered string.
 */
export function findUnresolvedVars(content) {
  const matches = content.matchAll(/\{\{([A-Z_][A-Z0-9_]*)\}\}/g)
  const vars = new Set()
  for (const match of matches) {
    vars.add(match[1])
  }
  return [...vars]
}
