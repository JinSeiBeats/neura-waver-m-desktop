import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'

/**
 * Load the ecosystem registry and resolve repo paths on disk.
 */
export function loadRegistry(root) {
  const ecosystemPath = resolve(root, 'ecosystem.json')
  if (!existsSync(ecosystemPath)) {
    console.error(`Error: ecosystem.json not found at ${ecosystemPath}`)
    console.error('Make sure you are running from the master-weaver-master directory.')
    process.exit(1)
  }
  let raw
  try {
    raw = JSON.parse(readFileSync(ecosystemPath, 'utf-8'))
  } catch (err) {
    console.error(`Error: Failed to parse ecosystem.json: ${err.message}`)
    process.exit(1)
  }
  const basePath = resolve(root, raw.basePath)

  const repos = []

  // Main ecosystem repos
  for (const [ecosystemId, ecosystem] of Object.entries(raw.ecosystems)) {
    for (const [repoName, repoConfig] of Object.entries(ecosystem.repos)) {
      const diskPath = resolve(basePath, repoName)
      const exists = existsSync(diskPath)

      repos.push({
        name: repoName,
        ecosystem: ecosystemId,
        ecosystemDescription: ecosystem.description,
        diskPath,
        exists,
        ...repoConfig,
      })
    }
  }

  // Reference repos
  for (const [repoName, refConfig] of Object.entries(raw.references || {})) {
    const diskPath = resolve(basePath, repoName)
    const exists = existsSync(diskPath)

    repos.push({
      name: repoName,
      ecosystem: 'reference',
      ecosystemDescription: refConfig.description,
      diskPath,
      exists,
      type: refConfig.type,
      stack: refConfig.stack || [],
    })
  }

  return {
    basePath,
    repos,
    sharedPackages: raw.sharedPackages || {},
    ecosystems: raw.ecosystems,
    references: raw.references,
  }
}

/**
 * Check if a repo has a valid package.json
 */
export function getRepoPackageJson(repo) {
  const pkgPath = join(repo.diskPath, 'package.json')
  if (!existsSync(pkgPath)) return null
  try {
    return JSON.parse(readFileSync(pkgPath, 'utf-8'))
  } catch {
    return null
  }
}

/**
 * Check if a repo has .claude/ directory
 */
export function hasClaudeConfig(repo) {
  return existsSync(join(repo.diskPath, '.claude'))
}

/**
 * Count files in a directory (non-recursive)
 */
export function countFiles(dirPath) {
  if (!existsSync(dirPath)) return 0
  try {
    const stat = statSync(dirPath)
    if (!stat.isDirectory()) return 0
    return readdirSync(dirPath).length
  } catch {
    return 0
  }
}
