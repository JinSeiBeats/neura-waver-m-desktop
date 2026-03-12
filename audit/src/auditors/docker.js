import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * docker auditor
 * Checks Dockerfile presence, multi-stage builds, .dockerignore,
 * secrets in Dockerfiles, image pinning, and docker-compose configuration.
 */

const DOCKERFILE_NAMES = ['Dockerfile', 'Dockerfile.dev', 'Dockerfile.prod']
const COMPOSE_NAMES = [
  'docker-compose.yml', 'docker-compose.yaml',
  'docker-compose.dev.yml', 'docker-compose.dev.yaml',
  'docker-compose.prod.yml', 'docker-compose.prod.yaml',
  'compose.yml', 'compose.yaml',
]

const SECRET_ENV_PATTERNS = [
  /ENV\s+(?:\w*(?:SECRET|PASSWORD|TOKEN|KEY|PRIVATE|CREDENTIAL)\w*)\s*=\s*\S+/gi,
]

export const docker = {
  id: 'docker',
  name: 'Docker',
  category: 'infrastructure',

  appliesTo(repo) {
    if (!repo.exists || repo.type === 'reference') return false
    const p = repo.diskPath
    return DOCKERFILE_NAMES.some(f => existsSync(join(p, f))) ||
      COMPOSE_NAMES.some(f => existsSync(join(p, f)))
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // Collect all Dockerfiles found
    const dockerfiles = DOCKERFILE_NAMES.filter(f => existsSync(join(p, f)))
    // Also check subdirs (api/, worker/, etc.)
    const subDirs = ['api', 'worker', 'web', 'app', 'frontend', 'backend']
    for (const sub of subDirs) {
      const subDockerfile = join(p, sub, 'Dockerfile')
      if (existsSync(subDockerfile)) {
        dockerfiles.push(`${sub}/Dockerfile`)
      }
    }

    // Collect compose files
    const composeFiles = COMPOSE_NAMES.filter(f => existsSync(join(p, f)))

    if (dockerfiles.length === 0) {
      findings.push({
        id: 'DOCKER-001',
        auditor: 'docker',
        severity: 'medium',
        title: 'Docker Compose found but no Dockerfile',
        detail: 'docker-compose files exist but no Dockerfile was found at root or common subdirectories.',
        suggestedFix: 'Add a Dockerfile for each service defined in docker-compose.',
      })
    }

    // 1. Check .dockerignore
    if (!existsSync(join(p, '.dockerignore'))) {
      findings.push({
        id: 'DOCKER-002',
        auditor: 'docker',
        severity: 'high',
        title: 'Missing .dockerignore',
        detail: 'No .dockerignore found. Build context will include node_modules, .git, .env, and other large/sensitive files.',
        suggestedFix: 'Add .dockerignore with node_modules/, .git/, .env*, dist/, .turbo/, coverage/',
      })
    } else {
      const dockerignore = readFileSync(join(p, '.dockerignore'), 'utf-8')
      const critical = ['node_modules', '.git', '.env']
      const missing = critical.filter(pat => !dockerignore.includes(pat))
      if (missing.length > 0) {
        findings.push({
          id: 'DOCKER-003',
          auditor: 'docker',
          severity: 'medium',
          title: `.dockerignore missing patterns: ${missing.join(', ')}`,
          detail: `The .dockerignore does not exclude: ${missing.join(', ')}. This bloats images or leaks secrets.`,
          file: '.dockerignore',
          suggestedFix: `Add ${missing.join(', ')} to .dockerignore.`,
        })
      }
    }

    // 2. Analyze each Dockerfile
    for (const dockerfileName of dockerfiles) {
      const dockerfilePath = join(p, dockerfileName)
      let content
      try {
        content = readFileSync(dockerfilePath, 'utf-8')
      } catch {
        continue
      }

      const lines = content.split('\n')
      const fromLines = lines.filter(l => /^\s*FROM\s+/i.test(l))

      // Multi-stage build check
      if (fromLines.length < 2) {
        findings.push({
          id: `DOCKER-STAGE-${dockerfileName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
          auditor: 'docker',
          severity: 'low',
          title: `${dockerfileName}: No multi-stage build`,
          detail: `Only ${fromLines.length} FROM instruction(s) found. Multi-stage builds reduce final image size.`,
          file: dockerfileName,
          suggestedFix: 'Consider using a multi-stage build (build stage + production stage).',
        })
      }

      // Image pinning check (no :latest, no missing tag)
      for (const fromLine of fromLines) {
        const imageMatch = fromLine.match(/FROM\s+(\S+)/i)
        if (!imageMatch) continue
        const image = imageMatch[1]

        // Skip build arg references like $BUILD_IMAGE
        if (image.startsWith('$') || image.startsWith('--')) continue
        // Skip named stages (FROM builder AS ...)
        if (image.includes(' AS ') || image.includes(' as ')) continue

        if (image.endsWith(':latest')) {
          findings.push({
            id: `DOCKER-PIN-${dockerfileName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 6)}-LATEST`,
            auditor: 'docker',
            severity: 'medium',
            title: `${dockerfileName}: Image uses :latest tag (${image})`,
            detail: 'Using :latest tag makes builds non-reproducible. Pin to a specific version.',
            file: dockerfileName,
            suggestedFix: `Pin ${image} to a specific version, e.g. node:22-alpine instead of node:latest.`,
          })
        } else if (!image.includes(':') && !image.includes('@')) {
          findings.push({
            id: `DOCKER-PIN-${dockerfileName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 6)}-NOTAG`,
            auditor: 'docker',
            severity: 'medium',
            title: `${dockerfileName}: Image has no version tag (${image})`,
            detail: 'No tag specified; Docker defaults to :latest. Pin to a specific version.',
            file: dockerfileName,
            suggestedFix: `Add a version tag, e.g. ${image}:22-alpine.`,
          })
        }
      }

      // Secrets in Dockerfile ENV
      for (const pattern of SECRET_ENV_PATTERNS) {
        const matches = content.match(pattern)
        if (matches) {
          findings.push({
            id: `DOCKER-SECRET-${dockerfileName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
            auditor: 'docker',
            severity: 'critical',
            title: `${dockerfileName}: Secret in ENV instruction`,
            detail: `Found ENV instruction with potential secret: ${matches[0].slice(0, 60)}...`,
            file: dockerfileName,
            suggestedFix: 'Use build args, runtime env vars, or Docker secrets instead of hardcoding in ENV.',
          })
        }
      }

      // Check for COPY of .env files
      const envCopies = lines.filter(l => /^\s*COPY\s+.*\.env/i.test(l))
      if (envCopies.length > 0) {
        findings.push({
          id: `DOCKER-ENVCP-${dockerfileName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
          auditor: 'docker',
          severity: 'high',
          title: `${dockerfileName}: COPY of .env file detected`,
          detail: 'Copying .env files into Docker images bakes secrets into the image layer.',
          file: dockerfileName,
          suggestedFix: 'Pass secrets via runtime environment variables or Docker secrets, not COPY.',
        })
      }
    }

    // 3. Check docker-compose for common issues
    for (const composeName of composeFiles) {
      const composePath = join(p, composeName)
      let content
      try {
        content = readFileSync(composePath, 'utf-8')
      } catch {
        continue
      }

      // Check for hardcoded passwords in compose
      if (/(?:PASSWORD|SECRET|TOKEN)\s*[:=]\s*["']?[a-zA-Z0-9_\-]{4,}["']?/i.test(content)) {
        // Filter out variable references like ${VAR}
        const lines = content.split('\n').filter(l =>
          /(?:PASSWORD|SECRET|TOKEN)\s*[:=]/i.test(l) && !l.includes('${')
        )
        if (lines.length > 0) {
          findings.push({
            id: `DOCKER-COMPOSE-SECRET-${composeName.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
            auditor: 'docker',
            severity: 'high',
            title: `${composeName}: Possible hardcoded secrets`,
            detail: `Found ${lines.length} line(s) with potential hardcoded secrets in compose file.`,
            file: composeName,
            suggestedFix: 'Use environment variable references (${VAR}) or .env file for secrets.',
          })
        }
      }
    }

    return findings
  },
}
