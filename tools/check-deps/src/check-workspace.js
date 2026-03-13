import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { header, c, jsonOutput } from '../../_shared/utils.js'

export async function checkWorkspace(repos, opts) {
  header('Workspace Dependency Validation')

  const results = []

  for (const repo of repos) {
    const wsPath = join(repo.diskPath, 'pnpm-workspace.yaml')
    if (!existsSync(wsPath)) continue

    const wsContent = readFileSync(wsPath, 'utf-8')
    const packageDirs = expandWorkspaceGlobs(wsContent, repo.diskPath)
    const issues = []

    // Build a map of workspace package names
    const workspacePackages = new Map() // name -> diskPath
    for (const dir of packageDirs) {
      const pkgPath = join(dir, 'package.json')
      if (!existsSync(pkgPath)) continue
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        if (pkg.name) workspacePackages.set(pkg.name, dir)
      } catch {}
    }

    // Check each workspace package's deps
    for (const [pkgName, pkgDir] of workspacePackages) {
      const pkgPath = join(pkgDir, 'package.json')
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }

        // Check workspace:* refs point to actual workspace packages
        for (const [dep, version] of Object.entries(allDeps)) {
          if (!version?.startsWith('workspace:')) continue

          // Check if dep exists in workspace
          if (!workspacePackages.has(dep)) {
            issues.push({
              package: pkgName,
              dep,
              type: 'dangling-workspace-ref',
              detail: `workspace:* ref to "${dep}" but no such workspace package exists`,
            })
          }
        }

        // Check for file: refs to @mw/* packages
        for (const [dep, version] of Object.entries(allDeps)) {
          if (!version?.startsWith('file:')) continue
          const refPath = join(pkgDir, version.replace('file:', ''))
          if (!existsSync(refPath)) {
            issues.push({
              package: pkgName,
              dep,
              type: 'broken-file-ref',
              detail: `file: ref to "${version}" but path does not exist`,
            })
          }
        }
      } catch {}
    }

    results.push({
      repo: repo.name,
      ecosystem: repo.ecosystem,
      workspacePackageCount: workspacePackages.size,
      issues,
    })

    const icon = issues.length === 0 ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`
    console.log(`  ${icon} ${c.bold}${repo.name}${c.reset} ${c.dim}(${workspacePackages.size} packages)${c.reset}`)

    for (const issue of issues) {
      console.log(`    ${c.yellow}${issue.type}: ${issue.package} → ${issue.dep}${c.reset}`)
      if (opts.verbose) console.log(`      ${c.dim}${issue.detail}${c.reset}`)
    }

    if (issues.length === 0 && workspacePackages.size > 0) {
      console.log(`    ${c.dim}All workspace refs valid${c.reset}`)
    }
  }

  const totalIssues = results.reduce((sum, r) => sum + r.issues.length, 0)
  console.log(`\n  ${c.bold}Summary:${c.reset} ${totalIssues} workspace issues across ${results.length} monorepos`)

  if (opts.json) jsonOutput(results)
  return results
}

function expandWorkspaceGlobs(wsContent, basePath) {
  const dirs = []
  for (const line of wsContent.split('\n')) {
    const match = line.match(/^\s*-\s*["']?([^"'\s]+)["']?\s*$/)
    if (!match) continue
    const pattern = match[1]
    if (pattern.endsWith('/*')) {
      const parentDir = join(basePath, pattern.replace('/*', ''))
      if (existsSync(parentDir)) {
        try {
          for (const entry of readdirSync(parentDir, { withFileTypes: true })) {
            if (entry.isDirectory()) dirs.push(join(parentDir, entry.name))
          }
        } catch {}
      }
    } else {
      const dir = join(basePath, pattern)
      if (existsSync(dir)) dirs.push(dir)
    }
  }
  return dirs
}
