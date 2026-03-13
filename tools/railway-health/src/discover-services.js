import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Discover Railway services for a repo by looking for railway.toml,
 * Dockerfile, and Procfile.
 */
export function discoverServices(repo) {
  const services = []
  const searchPaths = [repo.diskPath, ...getAppPaths(repo.diskPath)]

  for (const searchPath of searchPaths) {
    const relPath = searchPath === repo.diskPath
      ? ''
      : searchPath.replace(repo.diskPath, '').replace(/\\/g, '/').replace(/^\//, '')

    // Check for railway.toml
    const railwayToml = join(searchPath, 'railway.toml')
    if (existsSync(railwayToml)) {
      const content = readFileSync(railwayToml, 'utf-8')
      const service = parseRailwayToml(content, relPath)
      services.push(service)
      continue
    }

    // Check for Dockerfile (indicates a deployable service)
    if (existsSync(join(searchPath, 'Dockerfile'))) {
      services.push({
        name: relPath || repo.name,
        path: relPath,
        type: 'dockerfile',
        healthPath: '/api/health',
      })
      continue
    }

    // Check for package.json with start script
    const pkgPath = join(searchPath, 'package.json')
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
        if (pkg.scripts?.start || pkg.scripts?.['start:prod']) {
          services.push({
            name: relPath || repo.name,
            path: relPath,
            type: 'nixpacks',
            healthPath: '/api/health',
          })
        }
      } catch {}
    }
  }

  return services
}

function parseRailwayToml(content, relPath) {
  const service = {
    name: relPath || 'root',
    path: relPath,
    type: 'railway',
    healthPath: '/api/health',
    buildCommand: null,
    startCommand: null,
  }

  // Parse [build] section
  const buildCmd = content.match(/\[build\][^[]*buildCommand\s*=\s*"([^"]+)"/)
  if (buildCmd) service.buildCommand = buildCmd[1]

  // Parse [deploy] section
  const startCmd = content.match(/\[deploy\][^[]*startCommand\s*=\s*"([^"]+)"/)
  if (startCmd) service.startCommand = startCmd[1]

  // Parse healthcheckPath
  const healthPath = content.match(/healthcheckPath\s*=\s*"([^"]+)"/)
  if (healthPath) service.healthPath = healthPath[1]

  return service
}

function getAppPaths(repoPath) {
  const paths = []
  const appsDir = join(repoPath, 'apps')
  if (existsSync(appsDir)) {
    try {
      for (const entry of readdirSync(appsDir, { withFileTypes: true })) {
        if (entry.isDirectory()) paths.push(join(appsDir, entry.name))
      }
    } catch {}
  }
  return paths
}
