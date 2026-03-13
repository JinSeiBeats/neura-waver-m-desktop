/**
 * claude-code-updates auditor
 * Scans for Claude Code version updates, breaking changes, new features,
 * and deprecations. Only runs against the master-weaver-master meta-repo.
 */

export const claudeCodeUpdates = {
  id: 'claude-code-updates',
  name: 'Claude Code Updates',
  category: 'tooling',

  appliesTo(repo) {
    // The meta-repo isn't in ecosystem.json as a standard repo.
    // Run once against the finder-starter (always exists) as a proxy host.
    return repo.name === 'master-weaver-finder-starter'
  },

  async run(repo, registry) {
    const findings = []

    try {
      const { resolve, dirname } = await import('node:path')
      const { fileURLToPath } = await import('node:url')

      // Always resolve to master-weaver-master root, regardless of which repo triggered this
      const __dirname = dirname(fileURLToPath(import.meta.url))
      const mwRoot = resolve(__dirname, '../../..')

      const { loadState } = await import(
        '../../../crons/claude-code-scanner/version-tracker.js'
      )
      const { scanClaudeCodeUpdates } = await import(
        '../../../crons/claude-code-scanner/scanner.js'
      )

      const state = loadState(mwRoot)
      const result = await scanClaudeCodeUpdates({
        root: mwRoot,
        save: false,
        dryRun: true,
      })

      // CC-OUTDATED: installed version is behind latest
      if (result.isOutdated) {
        const current = result.currentVersion || state.installedVersion || 'unknown'
        const latest = result.latestVersion || 'unknown'
        const behind = result.versionsBehind || 0
        findings.push({
          id: 'CC-OUTDATED',
          auditor: 'claude-code-updates',
          severity: 'medium',
          title: `Claude Code outdated: v${current} -> v${latest}`,
          detail: `Installed Claude Code is ${behind} version(s) behind the latest release.`,
          suggestedFix: `Run the Claude Code scanner to review changes, then update: mw scanner adopt ${latest}`,
        })
      }

      // CC-BREAKING: high-relevance breaking changes
      const updates = result.updates || []
      const breakingUpdates = updates.filter(
        u => u.classification === 'breaking' && u.relevance === 'high'
      )
      for (const update of breakingUpdates) {
        findings.push({
          id: 'CC-BREAKING',
          auditor: 'claude-code-updates',
          severity: 'high',
          title: `Breaking change in v${update.version}: ${update.title || 'see changelog'}`,
          detail: update.body || `Version ${update.version} contains a breaking change with high relevance to this ecosystem.`,
          suggestedFix: `Review the breaking change details and test on a branch before adopting v${update.version}.`,
        })
      }

      // CC-FEATURE: high-relevance features grouped into one finding
      const featureUpdates = updates.filter(
        u => u.relevance === 'high' && u.classification === 'feature'
      )
      if (featureUpdates.length > 0) {
        const versions = featureUpdates.map(u => `v${u.version}`).join(', ')
        const summaries = featureUpdates
          .map(u => `  - v${u.version}: ${u.title || 'new feature'}`)
          .join('\n')
        findings.push({
          id: 'CC-FEATURE',
          auditor: 'claude-code-updates',
          severity: 'info',
          title: `${featureUpdates.length} high-relevance feature(s) available (${versions})`,
          detail: `New features with high relevance to the ecosystem:\n${summaries}`,
          suggestedFix: 'Review these features and consider adopting them into workflows.',
        })
      }

      // CC-DEPRECATION: any deprecation notices
      const deprecationUpdates = updates.filter(
        u => u.classification === 'deprecation'
      )
      if (deprecationUpdates.length > 0) {
        const affected = deprecationUpdates
          .map(u => `  - v${u.version}: ${u.title || 'deprecation notice'}`)
          .join('\n')
        findings.push({
          id: 'CC-DEPRECATION',
          auditor: 'claude-code-updates',
          severity: 'medium',
          title: `${deprecationUpdates.length} deprecation(s) detected in Claude Code updates`,
          detail: `Affected areas:\n${affected}`,
          suggestedFix: 'Review deprecated features and plan migration before they are removed.',
        })
      }

      // CC-TEST-PENDING: test branch awaiting review
      if (state.testBranchStatus === 'pending') {
        findings.push({
          id: 'CC-TEST-PENDING',
          auditor: 'claude-code-updates',
          severity: 'low',
          title: 'Claude Code test branch is pending review',
          detail: 'A test branch was created for a Claude Code update but has not been reviewed yet.',
          suggestedFix: 'Review and merge the test branch, then run: mw scanner adopt <version>',
        })
      }

      // CC-STALE-SCAN: scanner has not run recently
      const lastScanned = state.lastScanned ? new Date(state.lastScanned) : null
      const hoursAgo = lastScanned
        ? (Date.now() - lastScanned.getTime()) / (1000 * 60 * 60)
        : Infinity

      if (!lastScanned || hoursAgo > 48) {
        findings.push({
          id: 'CC-STALE-SCAN',
          auditor: 'claude-code-updates',
          severity: 'low',
          title: lastScanned
            ? `Claude Code scanner last ran ${Math.round(hoursAgo)}h ago`
            : 'Claude Code scanner has never run',
          detail: lastScanned
            ? `Last scan was ${lastScanned.toISOString()}. Scans should run at least every 48 hours.`
            : 'No scan state found. The scanner has not been run yet.',
          suggestedFix: 'Run: mw scanner run --save',
        })
      }

      return findings
    } catch (err) {
      return [
        {
          id: 'CC-SCAN-ERROR',
          auditor: 'claude-code-updates',
          severity: 'info',
          title: 'Claude Code scanner failed to run',
          detail: `The scanner encountered an error: ${err.message}. This may be due to network issues or missing scanner modules.`,
          suggestedFix: 'Ensure crons/claude-code-scanner/ exists and dependencies are installed, then retry.',
        },
      ]
    }
  },
}
