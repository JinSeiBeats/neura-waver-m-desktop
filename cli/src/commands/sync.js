import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { loadRegistry } from '../registry.js'
import { getArgValue } from '../lib/args.js'
import {
  planSync,
  loadSyncConfig,
  validateSyncConfig,
  extractSyncMeta,
  simpleDiff,
  findUnresolvedVars,
} from '../lib/template-engine.js'
import { scaffoldSyncConfig, KNOWN_ECOSYSTEMS } from '../lib/sync-config-schema.js'

/**
 * Valid sync targets.
 */
const VALID_TARGETS = ['hooks', 'skills', 'rules', 'agents', 'config', 'settings', 'all']

/**
 * mw sync — Sync Claude Code config templates to ecosystem repos.
 *
 *   mw sync [target] [options]
 *     targets: hooks, skills, rules, agents, config, settings, all (default: all)
 *     --repo <name>     Sync to a single repo
 *     --dry-run         Preview changes without writing
 *     --diff            Show diffs between current and rendered
 *     --force           Overwrite files even if locally modified
 *     --init <repo>     Initialize .claude-sync.json for a repo
 */
export async function sync(root, args) {
  const repoFilter = getArgValue(args, '--repo')
  const dryRun = args.includes('--dry-run')
  const showDiff = args.includes('--diff')
  const force = args.includes('--force')
  const initRepo = getArgValue(args, '--init')

  // Determine target
  const target = getPositionalTarget(args) || 'all'

  if (!VALID_TARGETS.includes(target)) {
    console.error(`  Unknown sync target: "${target}"`)
    console.error(`  Valid targets: ${VALID_TARGETS.join(', ')}`)
    process.exit(1)
  }

  // Handle --init mode: scaffold a .claude-sync.json
  if (initRepo) {
    await handleInit(root, initRepo, dryRun)
    return
  }

  const templatesRoot = resolve(root, 'templates')
  if (!existsSync(templatesRoot)) {
    console.error('  Error: templates/ directory not found at', templatesRoot)
    process.exit(1)
  }

  const registry = loadRegistry(root)

  // Filter repos
  let repos = registry.repos.filter(r => r.exists && r.ecosystem !== 'reference')
  if (repoFilter) {
    repos = repos.filter(r =>
      r.name === repoFilter ||
      r.name === `master-weaver-${repoFilter}` ||
      r.ecosystem === repoFilter
    )
    if (repos.length === 0) {
      console.error(`  No repos found matching "${repoFilter}"`)
      console.error(`  Available: ${registry.repos.filter(r => r.exists).map(r => r.name).join(', ')}`)
      process.exit(1)
    }
  }

  console.log()
  console.log('  Master Weaver Config Sync')
  console.log('  ' + '='.repeat(50))
  console.log()
  console.log(`  Target:   ${target}`)
  console.log(`  Repos:    ${repos.length}${repoFilter ? ` (filtered: ${repoFilter})` : ''}`)
  console.log(`  Mode:     ${dryRun ? 'DRY RUN' : force ? 'FORCE' : 'normal'}`)
  console.log()

  // Track totals
  const totals = { created: 0, updated: 0, unchanged: 0, skipped: 0, errors: 0, warnings: 0 }

  for (const repo of repos) {
    await syncRepo(repo, templatesRoot, target, { dryRun, showDiff, force }, totals)
  }

  // Print summary
  console.log()
  console.log('  ' + '='.repeat(50))
  console.log('  SYNC SUMMARY')
  console.log('  ' + '-'.repeat(50))
  console.log(`    Created:    ${totals.created}`)
  console.log(`    Updated:    ${totals.updated}`)
  console.log(`    Unchanged:  ${totals.unchanged}`)
  console.log(`    Skipped:    ${totals.skipped}`)
  if (totals.warnings > 0) console.log(`    Warnings:   ${totals.warnings}`)
  if (totals.errors > 0) console.log(`    Errors:     ${totals.errors}`)
  console.log()

  if (dryRun) {
    console.log('  (dry run — no files were written)')
    console.log()
  }
}

/**
 * Sync templates to a single repo.
 */
async function syncRepo(repo, templatesRoot, target, opts, totals) {
  const { dryRun, showDiff, force } = opts

  console.log(`  ${repo.name} (${repo.ecosystem})`)
  console.log('  ' + '-'.repeat(50))

  // Load sync config
  const syncConfig = loadSyncConfig(repo.diskPath)
  const configErrors = validateSyncConfig(syncConfig)

  if (syncConfig._missing) {
    console.log('    WARN: .claude-sync.json not found — using defaults (base templates only)')
    console.log(`    TIP:  Run "mw sync --init ${repo.name}" to create one`)
    console.log()
    totals.warnings++
  }

  for (const err of configErrors) {
    if (err.includes('not found')) continue // already printed above
    console.log(`    WARN: ${err}`)
    totals.warnings++
  }

  // Use ecosystem from sync config, or fall back to registry
  if (!syncConfig.ecosystem && repo.ecosystem !== 'reference') {
    syncConfig.ecosystem = repo.ecosystem
  }

  // Plan the sync
  const actions = planSync(templatesRoot, repo.diskPath, syncConfig, target)

  if (actions.length === 0) {
    console.log('    (no templates match this target)')
    console.log()
    return
  }

  // Check for unresolved variables in rendered content
  const unresolvedVars = new Set()
  for (const action of actions) {
    if (action.renderedContent) {
      const vars = findUnresolvedVars(action.renderedContent)
      vars.forEach(v => unresolvedVars.add(v))
    }
  }
  if (unresolvedVars.size > 0) {
    console.log(`    WARN: Unresolved template variables: ${[...unresolvedVars].join(', ')}`)
    console.log(`    TIP:  Add them to .claude-sync.json "variables"`)
    totals.warnings++
  }

  // Group actions by type for display
  const created = actions.filter(a => a.action === 'create')
  const updated = actions.filter(a => a.action === 'update')
  const unchanged = actions.filter(a => a.action === 'unchanged')
  const skipped = actions.filter(a => a.action === 'skip-override' || a.action === 'skip-file')
  const errors = actions.filter(a => a.action === 'error')

  // Display results
  if (created.length > 0) {
    console.log(`    NEW (${created.length}):`)
    for (const a of created) {
      console.log(`      + ${a.outputRelPath}`)
      if (showDiff && a.renderedContent) {
        const diff = simpleDiff('', a.renderedContent, a.outputRelPath)
        printIndentedDiff(diff)
      }
    }
  }

  if (updated.length > 0) {
    console.log(`    MODIFIED (${updated.length}):`)
    for (const a of updated) {
      console.log(`      ~ ${a.outputRelPath}`)
      if (showDiff && a.renderedContent && a.existingContent) {
        const diff = simpleDiff(a.existingContent, a.renderedContent, a.outputRelPath)
        printIndentedDiff(diff)
      }
    }
  }

  if (unchanged.length > 0) {
    console.log(`    UNCHANGED (${unchanged.length}):`)
    for (const a of unchanged) {
      console.log(`      = ${a.outputRelPath}`)
    }
  }

  if (skipped.length > 0) {
    console.log(`    SKIPPED (${skipped.length}):`)
    for (const a of skipped) {
      const reason = a.action === 'skip-override' ? 'override' : 'skipFiles'
      console.log(`      - ${a.outputRelPath} (${reason})`)
    }
  }

  if (errors.length > 0) {
    console.log(`    ERRORS (${errors.length}):`)
    for (const a of errors) {
      console.log(`      ! ${a.templateRelPath}: ${a.error}`)
    }
  }

  // Write files if not dry run
  if (!dryRun) {
    const toWrite = [...created]

    if (force) {
      toWrite.push(...updated)
    } else {
      // For updates, only write if the existing file was managed by mw-sync
      for (const a of updated) {
        const ext = a.outputRelPath.split('.').pop()
        if (a.existingContent) {
          const meta = extractSyncMeta(a.existingContent, '.' + ext)
          if (meta) {
            // File was previously synced — safe to update
            toWrite.push(a)
          } else {
            console.log(`    SKIP: ${a.outputRelPath} (locally modified, use --force to overwrite)`)
            totals.skipped++
          }
        }
      }
    }

    for (const a of toWrite) {
      if (!a.renderedContent) continue

      const fullPath = join(repo.diskPath, a.outputRelPath)
      const dir = dirname(fullPath)

      try {
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true })
        }
        writeFileSync(fullPath, a.renderedContent, 'utf-8')
      } catch (err) {
        console.log(`    ERROR writing ${a.outputRelPath}: ${err.message}`)
        totals.errors++
      }
    }
  }

  // Update totals
  totals.created += created.length
  totals.updated += updated.length
  totals.unchanged += unchanged.length
  totals.skipped += skipped.length
  totals.errors += errors.length

  console.log()
}

/**
 * Handle --init: create a .claude-sync.json scaffold for a repo.
 */
async function handleInit(root, repoName, dryRun = false) {
  const registry = loadRegistry(root)
  const repo = registry.repos.find(r =>
    r.name === repoName ||
    r.name === `master-weaver-${repoName}`
  )

  if (!repo) {
    console.error(`  Repo not found: "${repoName}"`)
    console.error(`  Available: ${registry.repos.map(r => r.name).join(', ')}`)
    process.exit(1)
  }

  if (!repo.exists) {
    console.error(`  Repo not found on disk: ${repo.diskPath}`)
    process.exit(1)
  }

  const configPath = join(repo.diskPath, '.claude-sync.json')
  if (existsSync(configPath)) {
    console.log(`  .claude-sync.json already exists at ${configPath}`)
    console.log('  Use "mw sync --repo ' + repo.name + '" to sync templates.')
    return
  }

  const config = scaffoldSyncConfig(repo.ecosystem, repo.name)
  const content = JSON.stringify(config, null, 2) + '\n'

  if (dryRun) {
    console.log()
    console.log(`  DRY RUN: Would create .claude-sync.json for ${repo.name}`)
    console.log(`  Path: ${configPath}`)
    console.log()
    console.log('  Contents:')
    console.log(content.split('\n').map(l => '    ' + l).join('\n'))
    return
  }

  writeFileSync(configPath, content, 'utf-8')

  console.log()
  console.log(`  Created .claude-sync.json for ${repo.name}`)
  console.log(`  Path: ${configPath}`)
  console.log()
  console.log('  Next steps:')
  console.log('    1. Edit .claude-sync.json to fill in your variables')
  console.log('    2. Set overrides for any files you own locally')
  console.log(`    3. Run: mw sync --repo ${repo.name} --dry-run`)
  console.log()
}

/**
 * Print a diff indented for visual nesting in the output.
 */
function printIndentedDiff(diff) {
  if (!diff) return
  const lines = diff.split('\n')
  for (const line of lines) {
    console.log(`        ${line}`)
  }
}

/**
 * Extract the first positional argument (not a flag or flag value).
 */
function getPositionalTarget(args) {
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      // Skip flag and its value
      if (['--repo', '--init'].includes(arg)) i++
      continue
    }
    if (VALID_TARGETS.includes(arg)) {
      return arg
    }
  }
  return null
}

