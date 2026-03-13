import { loadRegistry } from '../../cli/src/registry.js'
import { depFreshness } from './auditors/dep-freshness.js'
import { versionAlignment } from './auditors/version-alignment.js'
import { structure } from './auditors/structure.js'
import { claudeConfig } from './auditors/claude-config.js'
import { security } from './auditors/security.js'
import { codeQuality } from './auditors/code-quality.js'
import { docker } from './auditors/docker.js'
import { translation } from './auditors/translation.js'
import { sharedDrift } from './auditors/shared-drift.js'
import { dbHealth } from './auditors/db-health.js'
import { starterScore } from './auditors/starter-score.js'
import { infrastructure } from './auditors/infrastructure.js'
import { claudeCodeUpdates } from './auditors/claude-code-updates.js'
import { authConfig } from './auditors/auth-config.js'
import { adminModules } from './auditors/admin-modules.js'

const ALL_AUDITORS = [
  depFreshness,
  versionAlignment,
  structure,
  claudeConfig,
  security,
  codeQuality,
  docker,
  translation,
  sharedDrift,
  dbHealth,
  starterScore,
  infrastructure,
  claudeCodeUpdates,
  authConfig,
  adminModules,
]

/**
 * Run auditors across the ecosystem.
 *
 * @param {string} root - Path to master-weaver-master
 * @param {Object} options
 * @param {string} [options.repoFilter] - Only audit repos matching this ecosystem name
 * @param {string} [options.auditorFilter] - Only run this auditor ID
 * @returns {Promise<import('./types.js').AuditResult[]>}
 */
export async function runAudit(root, options = {}) {
  const registry = loadRegistry(root)
  const results = []

  // Filter repos
  let repos = registry.repos.filter(r => r.exists && r.type && r.type !== 'reference' && r.type !== 'archived')
  if (options.repoFilter) {
    repos = repos.filter(r =>
      r.ecosystem === options.repoFilter ||
      r.name === options.repoFilter ||
      r.name === `master-weaver-${options.repoFilter}`
    )
  }

  // Filter auditors
  let auditors = ALL_AUDITORS
  if (options.auditorFilter) {
    auditors = auditors.filter(a => a.id === options.auditorFilter)
    if (auditors.length === 0) {
      throw new Error(`Unknown auditor: ${options.auditorFilter}. Available: ${ALL_AUDITORS.map(a => a.id).join(', ')}`)
    }
  }

  // Run each auditor against each applicable repo
  for (const repo of repos) {
    for (const auditor of auditors) {
      if (!auditor.appliesTo(repo)) continue

      const start = Date.now()
      try {
        const findings = await auditor.run(repo, registry)
        results.push({
          repoName: repo.name,
          ecosystem: repo.ecosystem,
          auditor: auditor.id,
          findings,
          durationMs: Date.now() - start,
          timestamp: new Date().toISOString(),
        })
      } catch (err) {
        results.push({
          repoName: repo.name,
          ecosystem: repo.ecosystem,
          auditor: auditor.id,
          findings: [{
            id: `${auditor.id.toUpperCase()}-ERR`,
            auditor: auditor.id,
            severity: 'high',
            title: `Auditor error: ${err.message}`,
            detail: err.stack || err.message,
          }],
          durationMs: Date.now() - start,
          timestamp: new Date().toISOString(),
        })
      }
    }
  }

  return results
}

export { ALL_AUDITORS }
