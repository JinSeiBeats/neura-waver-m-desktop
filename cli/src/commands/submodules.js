import { existsSync, readFileSync } from 'node:fs'
import { resolve, join, basename } from 'node:path'
import { execSync } from 'node:child_process'

/**
 * mw submodules - Manage git submodule references
 *
 * Subcommands:
 *   status              Show all submodules with sync state
 *   sync <name>         Update a single submodule to remote HEAD
 *   sync-all            Update all submodules to remote HEAD
 */
export async function submodules(root, args) {
  const [subcommand, ...rest] = args
  const dryRun = rest.includes('--dry-run')

  switch (subcommand) {
    case 'status':
      return showStatus(root)
    case 'sync':
      return syncSubmodule(root, rest.filter(a => !a.startsWith('--'))[0], dryRun)
    case 'sync-all':
      return syncAll(root, dryRun)
    default:
      return showStatus(root)
  }
}

/**
 * Get list of submodules from .gitmodules
 */
function getSubmodules(root) {
  const gitmodulesPath = resolve(root, '.gitmodules')
  if (!existsSync(gitmodulesPath)) {
    console.error('  No .gitmodules found')
    process.exit(1)
  }

  const content = readFileSync(gitmodulesPath, 'utf-8')
  const modules = []
  const blocks = content.split(/\[submodule\s+"([^"]+)"\]/)

  for (let i = 1; i < blocks.length; i += 2) {
    const name = blocks[i]
    const body = blocks[i + 1] || ''
    const pathMatch = body.match(/path\s*=\s*(.+)/)
    const urlMatch = body.match(/url\s*=\s*(.+)/)
    if (pathMatch && urlMatch) {
      modules.push({
        name: name.trim(),
        path: pathMatch[1].trim(),
        url: urlMatch[1].trim(),
      })
    }
  }

  return modules
}

/**
 * Get the current commit of a submodule on disk
 */
function getLocalCommit(root, submodulePath) {
  const fullPath = resolve(root, submodulePath)
  if (!existsSync(fullPath)) return null
  try {
    return execSync('git rev-parse HEAD', { cwd: fullPath, encoding: 'utf-8' }).trim()
  } catch {
    return null
  }
}

/**
 * Get the local branch name of a submodule
 */
function getLocalBranch(root, submodulePath) {
  const fullPath = resolve(root, submodulePath)
  if (!existsSync(fullPath)) return null
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { cwd: fullPath, encoding: 'utf-8' }).trim()
  } catch {
    return null
  }
}

/**
 * Detect the default branch of the remote (main or master).
 * When both exist, pick the one with the most recent commit.
 */
function detectDefaultBranch(root, submodulePath) {
  const fullPath = resolve(root, submodulePath)
  try {
    const branches = execSync('git branch -r', {
      cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
    }).trim()
    const hasMain = branches.includes('origin/main')
    const hasMaster = branches.includes('origin/master')

    if (hasMain && hasMaster) {
      // Both exist — pick the one that's ahead
      try {
        const mainDate = execSync('git log -1 --format=%ct origin/main', {
          cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
        }).trim()
        const masterDate = execSync('git log -1 --format=%ct origin/master', {
          cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
        }).trim()
        return parseInt(mainDate) >= parseInt(masterDate) ? 'main' : 'master'
      } catch {
        return 'main'
      }
    }
    if (hasMain) return 'main'
    if (hasMaster) return 'master'
  } catch { /* ignore */ }

  // Last resort: check remote HEAD
  try {
    const remoteHead = execSync('git symbolic-ref refs/remotes/origin/HEAD', {
      cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
    }).trim()
    return remoteHead.replace('refs/remotes/origin/', '')
  } catch { /* ignore */ }

  return 'main'
}

/**
 * Fetch and get the latest remote commit for a submodule
 */
function fetchAndGetRemoteHead(root, submodulePath) {
  const fullPath = resolve(root, submodulePath)
  if (!existsSync(fullPath)) return { commit: null, branch: null }
  try {
    execSync('git fetch origin', {
      cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
    })
    const defaultBranch = detectDefaultBranch(root, submodulePath)
    const commit = execSync(`git rev-parse origin/${defaultBranch}`, {
      cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
    }).trim()
    return { commit, branch: defaultBranch }
  } catch {
    return { commit: null, branch: null }
  }
}

/**
 * Count commits behind remote
 */
function commitsBehind(root, submodulePath, defaultBranch) {
  const fullPath = resolve(root, submodulePath)
  try {
    const count = execSync(`git rev-list HEAD..origin/${defaultBranch} --count`, {
      cwd: fullPath, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe']
    }).trim()
    return parseInt(count, 10)
  } catch {
    return 0
  }
}

/**
 * Show status of all submodules
 */
function showStatus(root) {
  const modules = getSubmodules(root)

  console.log()
  console.log('  Submodule Sync Status')
  console.log('  ' + '='.repeat(70))
  console.log()

  let behindCount = 0
  let missingCount = 0
  let upToDateCount = 0

  for (const mod of modules) {
    const repoName = basename(mod.path)
    const localCommit = getLocalCommit(root, mod.path)

    if (!localCommit) {
      console.log(`  ${repoName}`)
      console.log(`    Status: MISSING (not initialized)`)
      console.log()
      missingCount++
      continue
    }

    const { commit: remoteCommit, branch: defaultBranch } = fetchAndGetRemoteHead(root, mod.path)
    const localBranch = getLocalBranch(root, mod.path)

    if (!remoteCommit) {
      console.log(`  ${repoName}`)
      console.log(`    Local:  ${localCommit.slice(0, 8)} (${localBranch})`)
      console.log(`    Status: FETCH FAILED`)
      console.log()
      continue
    }

    const behind = commitsBehind(root, mod.path, defaultBranch)
    const isSynced = localCommit === remoteCommit

    if (isSynced) {
      console.log(`  ${repoName}  [OK]`)
      console.log(`    ${localCommit.slice(0, 8)} (${localBranch}) = origin/${defaultBranch}`)
      upToDateCount++
    } else {
      console.log(`  ${repoName}  [BEHIND ${behind}]`)
      console.log(`    Local:  ${localCommit.slice(0, 8)} (${localBranch})`)
      console.log(`    Remote: ${remoteCommit.slice(0, 8)} (origin/${defaultBranch})`)
      behindCount++
    }
    console.log()
  }

  console.log('  ' + '-'.repeat(70))
  console.log(`  Total: ${modules.length} submodules`)
  console.log(`  Up to date: ${upToDateCount}  |  Behind: ${behindCount}  |  Missing: ${missingCount}`)
  console.log()

  if (behindCount > 0) {
    console.log(`  Run "mw submodules sync-all" to update all submodules.`)
    console.log(`  Run "mw submodules sync <name>" to update a specific one.`)
    console.log()
  }
}

/**
 * Sync a single submodule to remote HEAD
 */
function syncSubmodule(root, name, dryRun) {
  if (!name) {
    console.error('  Usage: mw submodules sync <repo-name>')
    console.error('  Example: mw submodules sync master-weaver-finance')
    process.exit(1)
  }

  const modules = getSubmodules(root)
  const mod = modules.find(m => {
    const repoName = basename(m.path)
    return repoName === name || repoName.replace('master-weaver-', '') === name
  })

  if (!mod) {
    console.error(`  Submodule not found: ${name}`)
    console.error(`  Available: ${modules.map(m => basename(m.path)).join(', ')}`)
    process.exit(1)
  }

  const repoName = basename(mod.path)
  const fullPath = resolve(root, mod.path)

  if (!existsSync(fullPath)) {
    console.log(`  ${repoName}: Not initialized. Run "git submodule update --init ${mod.path}"`)
    return
  }

  console.log()
  console.log(`  Syncing ${repoName}...`)

  // Fetch latest
  execSync('git fetch origin', { cwd: fullPath, stdio: 'pipe' })
  const defaultBranch = detectDefaultBranch(root, mod.path)
  const localCommit = getLocalCommit(root, mod.path)
  const remoteCommit = execSync(`git rev-parse origin/${defaultBranch}`, {
    cwd: fullPath, encoding: 'utf-8', stdio: 'pipe'
  }).trim()

  if (localCommit === remoteCommit) {
    console.log(`  Already up to date at ${localCommit.slice(0, 8)}`)
    return
  }

  const behind = commitsBehind(root, mod.path, defaultBranch)
  console.log(`  ${localCommit.slice(0, 8)} -> ${remoteCommit.slice(0, 8)} (${behind} commits)`)

  if (dryRun) {
    console.log(`  [DRY RUN] Would checkout origin/${defaultBranch}`)
    return
  }

  // Checkout the default branch and pull
  try {
    execSync(`git checkout ${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })
  } catch {
    // Branch might not exist locally yet
    execSync(`git checkout -b ${defaultBranch} origin/${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })
  }
  execSync(`git pull origin ${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })

  const newCommit = getLocalCommit(root, mod.path)
  console.log(`  Updated to ${newCommit.slice(0, 8)} (origin/${defaultBranch})`)
  console.log()
  console.log(`  Commit the submodule pointer: git add ${mod.path} && git commit`)
}

/**
 * Sync all submodules to remote HEAD
 */
function syncAll(root, dryRun) {
  const modules = getSubmodules(root)

  console.log()
  console.log('  Syncing all submodules to remote HEAD...')
  console.log('  ' + '='.repeat(50))
  console.log()

  let updated = 0
  let skipped = 0
  let failed = 0
  const updatedPaths = []

  for (const mod of modules) {
    const repoName = basename(mod.path)
    const fullPath = resolve(root, mod.path)

    if (!existsSync(fullPath)) {
      console.log(`  ${repoName}: SKIP (not initialized)`)
      skipped++
      continue
    }

    try {
      execSync('git fetch origin', { cwd: fullPath, stdio: 'pipe' })
      const defaultBranch = detectDefaultBranch(root, mod.path)
      const localCommit = getLocalCommit(root, mod.path)
      const remoteCommit = execSync(`git rev-parse origin/${defaultBranch}`, {
        cwd: fullPath, encoding: 'utf-8', stdio: 'pipe'
      }).trim()

      if (localCommit === remoteCommit) {
        console.log(`  ${repoName}: OK (${localCommit.slice(0, 8)})`)
        continue
      }

      const behind = commitsBehind(root, mod.path, defaultBranch)

      if (dryRun) {
        console.log(`  ${repoName}: BEHIND ${behind} -> would update to ${remoteCommit.slice(0, 8)}`)
        updated++
        continue
      }

      try {
        execSync(`git checkout ${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })
      } catch {
        execSync(`git checkout -b ${defaultBranch} origin/${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })
      }
      execSync(`git pull origin ${defaultBranch}`, { cwd: fullPath, stdio: 'pipe' })

      const newCommit = getLocalCommit(root, mod.path)
      console.log(`  ${repoName}: UPDATED ${localCommit.slice(0, 8)} -> ${newCommit.slice(0, 8)} (${behind} commits)`)
      updatedPaths.push(mod.path)
      updated++
    } catch (err) {
      console.log(`  ${repoName}: FAILED (${err.message.split('\n')[0]})`)
      failed++
    }
  }

  console.log()
  console.log('  ' + '-'.repeat(50))
  console.log(`  Updated: ${updated}  |  Skipped: ${skipped}  |  Failed: ${failed}`)

  if (updatedPaths.length > 0 && !dryRun) {
    console.log()
    console.log('  Stage updated submodules:')
    console.log(`    git add ${updatedPaths.join(' ')}`)
    console.log('    git commit -m "chore: sync submodules to latest"')
  }

  console.log()
}
