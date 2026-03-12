import { severityIndex, SEVERITY_ORDER } from './types.js'

/**
 * Format audit results for CLI output.
 */
export function formatTable(results) {
  const lines = []

  // Aggregate stats
  const totalFindings = results.reduce((sum, r) => sum + r.findings.length, 0)
  const bySeverity = {}
  for (const sev of SEVERITY_ORDER) bySeverity[sev] = 0
  for (const r of results) {
    for (const f of r.findings) {
      bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1
    }
  }

  const repoCount = new Set(results.map(r => r.repoName)).size
  const auditorCount = new Set(results.map(r => r.auditor)).size
  const totalMs = results.reduce((sum, r) => sum + r.durationMs, 0)

  lines.push('')
  lines.push('  Audit Results')
  lines.push('  ' + '='.repeat(60))
  lines.push(`  Scanned ${repoCount} repos with ${auditorCount} auditors in ${(totalMs / 1000).toFixed(1)}s`)
  lines.push(`  Findings: ${totalFindings} total`)

  const sevParts = SEVERITY_ORDER
    .filter(s => bySeverity[s] > 0)
    .map(s => `${bySeverity[s]} ${s}`)
  if (sevParts.length) {
    lines.push(`  Breakdown: ${sevParts.join(', ')}`)
  }
  lines.push('')

  // Group by repo
  const byRepo = new Map()
  for (const r of results) {
    if (!byRepo.has(r.repoName)) byRepo.set(r.repoName, [])
    byRepo.get(r.repoName).push(r)
  }

  for (const [repoName, repoResults] of byRepo) {
    const allFindings = repoResults.flatMap(r => r.findings)
    if (allFindings.length === 0) {
      lines.push(`  ${repoName} - no findings`)
      lines.push('')
      continue
    }

    // Sort findings by severity
    allFindings.sort((a, b) => severityIndex(a.severity) - severityIndex(b.severity))

    lines.push(`  ${repoName} (${allFindings.length} findings)`)
    lines.push('  ' + '-'.repeat(60))

    for (const f of allFindings) {
      const sevLabel = f.severity.toUpperCase().padEnd(8)
      lines.push(`    [${sevLabel}] ${f.title}`)
      if (f.file) {
        lines.push(`               File: ${f.file}`)
      }
      if (f.detail && f.detail !== f.title) {
        // Truncate long details for table view
        const detail = f.detail.length > 120 ? f.detail.slice(0, 117) + '...' : f.detail
        lines.push(`               ${detail}`)
      }
      if (f.suggestedFix) {
        lines.push(`               Fix: ${f.suggestedFix}`)
      }
    }
    lines.push('')
  }

  return lines.join('\n')
}

/**
 * Format audit results as JSON.
 */
export function formatJson(results) {
  return JSON.stringify(results, null, 2)
}

/**
 * Format audit results as Markdown report.
 */
export function formatMarkdown(results) {
  const lines = []
  const totalFindings = results.reduce((sum, r) => sum + r.findings.length, 0)
  const repoCount = new Set(results.map(r => r.repoName)).size
  const date = new Date().toISOString().split('T')[0]

  lines.push(`# Ecosystem Audit Report - ${date}`)
  lines.push('')
  lines.push(`**Repos scanned:** ${repoCount}`)
  lines.push(`**Total findings:** ${totalFindings}`)
  lines.push('')

  // Summary table
  lines.push('## Summary')
  lines.push('')
  lines.push('| Repo | Critical | High | Medium | Low | Info |')
  lines.push('|------|----------|------|--------|-----|------|')

  const byRepo = new Map()
  for (const r of results) {
    if (!byRepo.has(r.repoName)) byRepo.set(r.repoName, [])
    byRepo.get(r.repoName).push(r)
  }

  for (const [repoName, repoResults] of byRepo) {
    const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 }
    for (const r of repoResults) {
      for (const f of r.findings) {
        counts[f.severity] = (counts[f.severity] || 0) + 1
      }
    }
    lines.push(`| ${repoName} | ${counts.critical} | ${counts.high} | ${counts.medium} | ${counts.low} | ${counts.info} |`)
  }

  lines.push('')

  // Detail per repo
  lines.push('## Details')
  lines.push('')

  for (const [repoName, repoResults] of byRepo) {
    const allFindings = repoResults.flatMap(r => r.findings)
    if (allFindings.length === 0) continue

    allFindings.sort((a, b) => severityIndex(a.severity) - severityIndex(b.severity))

    lines.push(`### ${repoName}`)
    lines.push('')

    for (const f of allFindings) {
      lines.push(`- **[${f.severity.toUpperCase()}]** ${f.title}`)
      if (f.detail && f.detail !== f.title) {
        lines.push(`  - ${f.detail}`)
      }
      if (f.suggestedFix) {
        lines.push(`  - Fix: ${f.suggestedFix}`)
      }
    }
    lines.push('')
  }

  return lines.join('\n')
}
