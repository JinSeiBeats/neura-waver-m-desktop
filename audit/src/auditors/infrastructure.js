import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * infrastructure auditor
 * Compares declared infrastructure in ecosystem.json against actual
 * infrastructure found on disk. Reports drift between declared and actual
 * for workers, crons, agents, and services.
 */

/**
 * Find worker apps under apps/ that contain "worker" in their name.
 */
function findWorkers(repoPath) {
  const appsDir = join(repoPath, 'apps')
  if (!existsSync(appsDir)) return []
  try {
    return readdirSync(appsDir, { withFileTypes: true })
      .filter(e => e.isDirectory() && e.name.toLowerCase().includes('worker'))
      .map(e => e.name)
  } catch {
    return []
  }
}

/**
 * Find cron workflows: .github/workflows/ files with "schedule:" triggers
 */
function findCrons(repoPath) {
  const workflowsDir = join(repoPath, '.github', 'workflows')
  if (!existsSync(workflowsDir)) return []
  try {
    const files = readdirSync(workflowsDir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml'))
    const cronFiles = []
    for (const file of files) {
      try {
        const content = readFileSync(join(workflowsDir, file), 'utf-8')
        if (/schedule\s*:/i.test(content)) {
          cronFiles.push(file)
        }
      } catch {
        // skip unreadable files
      }
    }
    return cronFiles
  } catch {
    return []
  }
}

/**
 * Find agent definitions: .claude/agents/*.md
 */
function findAgents(repoPath) {
  const agentsDir = join(repoPath, '.claude', 'agents')
  if (!existsSync(agentsDir)) return []
  try {
    return readdirSync(agentsDir).filter(f => f.endsWith('.md'))
  } catch {
    return []
  }
}

/**
 * Find service apps: apps/ directories with server.ts, server.js, index.ts, or index.js entry
 */
function findServices(repoPath) {
  const appsDir = join(repoPath, 'apps')
  if (!existsSync(appsDir)) return []

  const serverFiles = ['server.ts', 'server.js', 'index.ts', 'index.js']
  const services = []

  try {
    const apps = readdirSync(appsDir, { withFileTypes: true })
      .filter(e => e.isDirectory())

    for (const app of apps) {
      const appDir = join(appsDir, app.name)
      const srcDir = join(appDir, 'src')

      // Check root of app or src/ for server entry
      const hasServer = serverFiles.some(
        sf => existsSync(join(appDir, sf)) || existsSync(join(srcDir, sf))
      )

      // Also check for package.json with "start" or "dev" scripts referencing server
      const pkgPath = join(appDir, 'package.json')
      let isService = hasServer
      if (!isService && existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
          const scripts = pkg.scripts || {}
          const allScripts = Object.values(scripts).join(' ')
          if (/express|fastify|hono|server|worker/i.test(allScripts)) {
            isService = true
          }
        } catch {
          // skip
        }
      }

      if (isService) {
        services.push(app.name)
      }
    }
  } catch {
    // ignore
  }

  return services
}

export const infrastructure = {
  id: 'infrastructure',
  name: 'Infrastructure Readiness',
  category: 'infrastructure',

  appliesTo(repo) {
    return repo.exists && repo.type !== 'reference'
  },

  async run(repo) {
    const findings = []
    const p = repo.diskPath

    // --- Workers ---
    const actualWorkers = findWorkers(p)
    const declaredApps = repo.apps || []
    const declaredWorkers = declaredApps.filter(a => a.toLowerCase().includes('worker'))
    const declaredHasWorker = declaredWorkers.length > 0

    if (actualWorkers.length > 0 && !declaredHasWorker) {
      findings.push({
        id: 'INFRA-WORKER-UNDECLARED',
        auditor: 'infrastructure',
        severity: 'medium',
        title: `Undeclared workers found: ${actualWorkers.join(', ')}`,
        detail: `Found ${actualWorkers.length} worker app(s) on disk (${actualWorkers.join(', ')}) but none declared in ecosystem.json apps list.`,
        suggestedFix: 'Add worker apps to the "apps" array in ecosystem.json for this repo.',
      })
    }

    if (declaredHasWorker && actualWorkers.length === 0) {
      findings.push({
        id: 'INFRA-WORKER-MISSING',
        auditor: 'infrastructure',
        severity: 'high',
        title: `Declared workers not found on disk: ${declaredWorkers.join(', ')}`,
        detail: `ecosystem.json declares worker(s) ${declaredWorkers.join(', ')} but no worker directories found under apps/.`,
        suggestedFix: 'Create the worker app directories or remove from ecosystem.json.',
      })
    }

    // --- Cron Jobs ---
    const cronFiles = findCrons(p)
    const declaredFeatures = repo.customFeatures || []
    const declaredHasCrons = declaredFeatures.some(f => /cron|schedule/i.test(f))

    if (cronFiles.length > 0) {
      findings.push({
        id: 'INFRA-CRON-FOUND',
        auditor: 'infrastructure',
        severity: 'info',
        title: `Found ${cronFiles.length} cron workflow(s): ${cronFiles.join(', ')}`,
        detail: `GitHub Actions workflows with schedule triggers detected.`,
      })

      if (!declaredHasCrons) {
        findings.push({
          id: 'INFRA-CRON-UNDECLARED',
          auditor: 'infrastructure',
          severity: 'low',
          title: 'Cron workflows not declared in customFeatures',
          detail: `Found ${cronFiles.length} scheduled workflow(s) but no cron/schedule feature declared in ecosystem.json.`,
          suggestedFix: 'Add "cron-jobs" or "scheduled-workflows" to customFeatures in ecosystem.json.',
        })
      }
    }

    // --- Agents ---
    const agentFiles = findAgents(p)
    if (repo.hasClaude) {
      if (agentFiles.length === 0) {
        findings.push({
          id: 'INFRA-AGENTS-MISSING',
          auditor: 'infrastructure',
          severity: 'low',
          title: 'No Claude agents defined',
          detail: 'Repo has hasClaude: true but no .claude/agents/*.md files found.',
          suggestedFix: 'Add agent definitions to .claude/agents/ or use mw sync to populate.',
        })
      } else {
        findings.push({
          id: 'INFRA-AGENTS-FOUND',
          auditor: 'infrastructure',
          severity: 'info',
          title: `Found ${agentFiles.length} Claude agent(s): ${agentFiles.join(', ')}`,
          detail: 'Agent definitions detected in .claude/agents/.',
        })
      }
    }

    // --- Services ---
    const actualServices = findServices(p)
    const declaredNonWorkerApps = declaredApps.filter(a => !a.toLowerCase().includes('worker'))

    // Find services on disk that are NOT in declared apps
    const undeclaredServices = actualServices.filter(
      s => !declaredApps.some(d => d === s || d.includes(s) || s.includes(d))
    )

    if (undeclaredServices.length > 0) {
      findings.push({
        id: 'INFRA-SERVICE-UNDECLARED',
        auditor: 'infrastructure',
        severity: 'medium',
        title: `Undeclared service(s) found: ${undeclaredServices.join(', ')}`,
        detail: `Found ${undeclaredServices.length} service app(s) on disk not listed in ecosystem.json: ${undeclaredServices.join(', ')}.`,
        suggestedFix: 'Add these services to the "apps" array in ecosystem.json.',
      })
    }

    // Find declared apps that don't exist on disk
    if (declaredApps.length > 0) {
      const appsDir = join(p, 'apps')
      const missingApps = declaredApps.filter(a => !existsSync(join(appsDir, a)))
      if (missingApps.length > 0) {
        findings.push({
          id: 'INFRA-APP-MISSING',
          auditor: 'infrastructure',
          severity: 'high',
          title: `Declared app(s) not found: ${missingApps.join(', ')}`,
          detail: `ecosystem.json declares apps [${missingApps.join(', ')}] but they don't exist under apps/.`,
          suggestedFix: 'Create the missing app directories or update ecosystem.json.',
        })
      }
    }

    // --- Docker Infrastructure ---
    const hasDockerCompose = existsSync(join(p, 'docker-compose.dev.yml')) ||
      existsSync(join(p, 'docker-compose.yml')) ||
      existsSync(join(p, 'docker-compose.yaml'))

    const hasDockerfile = existsSync(join(p, 'Dockerfile'))

    if (repo.type === 'starter' && !hasDockerCompose) {
      findings.push({
        id: 'INFRA-DOCKER-MISSING',
        auditor: 'infrastructure',
        severity: 'medium',
        title: 'Starter has no docker-compose configuration',
        detail: 'Starters should provide docker-compose.dev.yml for local development setup.',
        suggestedFix: 'Add docker-compose.dev.yml using the template from templates/docker/.',
      })
    }

    // --- CI/CD ---
    const workflowsDir = join(p, '.github', 'workflows')
    if (!existsSync(workflowsDir)) {
      findings.push({
        id: 'INFRA-CI-MISSING',
        auditor: 'infrastructure',
        severity: 'medium',
        title: 'No GitHub Actions workflows found',
        detail: 'No .github/workflows/ directory. CI/CD is not configured.',
        suggestedFix: 'Add CI workflows using templates from templates/github-workflows/.',
      })
    } else {
      try {
        const workflows = readdirSync(workflowsDir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml'))
        if (workflows.length === 0) {
          findings.push({
            id: 'INFRA-CI-EMPTY',
            auditor: 'infrastructure',
            severity: 'medium',
            title: 'GitHub workflows directory is empty',
            detail: '.github/workflows/ exists but contains no YAML workflow files.',
            suggestedFix: 'Add CI workflows from templates/github-workflows/.',
          })
        } else {
          // Check for essential CI workflow
          const hasCi = workflows.some(w => /^ci\./i.test(w))
          if (!hasCi) {
            findings.push({
              id: 'INFRA-CI-NOCI',
              auditor: 'infrastructure',
              severity: 'low',
              title: 'No CI workflow (ci.yml) found',
              detail: `Found ${workflows.length} workflow(s) but none named ci.yml.`,
              suggestedFix: 'Add a ci.yml workflow for build/test/lint on pull requests.',
            })
          }
        }
      } catch {
        // ignore
      }
    }

    // --- Summary finding ---
    const issueCount = findings.filter(f => f.severity !== 'info').length
    if (issueCount === 0) {
      findings.push({
        id: 'INFRA-OK',
        auditor: 'infrastructure',
        severity: 'info',
        title: 'Infrastructure readiness: all checks passed',
        detail: 'No drift detected between declared and actual infrastructure.',
      })
    }

    return findings
  },
}
