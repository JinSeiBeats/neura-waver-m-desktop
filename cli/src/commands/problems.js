import { loadAllProblems, resolveProblem } from '../../../audit/src/problem-tracker.js'
import { severityIndex } from '../../../audit/src/types.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw problems - List and manage tracked problems
 */
export async function problems(root, args) {
  // Handle resolve subcommand
  if (args[0] === 'resolve' && args[1]) {
    const success = resolveProblem(root, args[1])
    if (success) {
      console.log(`  Resolved: ${args[1]}`)
    } else {
      console.error(`  Problem not found: ${args[1]}`)
    }
    return
  }

  const repoFilter = getArgValue(args, '--repo')
  const sevFilter = getArgValue(args, '--severity')
  const showResolved = args.includes('--all')
  const showStats = args.includes('--stats')

  let allProblems = loadAllProblems(root)

  if (allProblems.length === 0) {
    console.log()
    console.log('  No problems tracked yet.')
    console.log('  Run "mw audit --save" to populate the problem tracker.')
    console.log()
    return
  }

  // Filter
  if (!showResolved) {
    allProblems = allProblems.filter(p => p.status !== 'resolved')
  }
  if (repoFilter) {
    allProblems = allProblems.filter(p =>
      p.repo?.includes(repoFilter) || p.id?.toLowerCase().startsWith(repoFilter.toLowerCase())
    )
  }
  if (sevFilter) {
    allProblems = allProblems.filter(p => p.severity === sevFilter)
  }

  // Sort by severity
  allProblems.sort((a, b) => severityIndex(a.severity) - severityIndex(b.severity))

  if (showStats) {
    printStats(allProblems)
    return
  }

  // Print
  console.log()
  console.log(`  Tracked Problems (${allProblems.length})`)
  console.log('  ' + '='.repeat(60))
  console.log()

  // Group by repo
  const byRepo = new Map()
  for (const p of allProblems) {
    const repo = p.repo || 'unknown'
    if (!byRepo.has(repo)) byRepo.set(repo, [])
    byRepo.get(repo).push(p)
  }

  for (const [repo, repoProblems] of byRepo) {
    console.log(`  ${repo} (${repoProblems.length})`)
    console.log('  ' + '-'.repeat(50))

    for (const p of repoProblems) {
      const sev = p.severity.toUpperCase().padEnd(8)
      const status = p.status === 'resolved' ? ' [RESOLVED]' : ''
      console.log(`    [${sev}] ${p.id}: ${p.title}${status}`)
      if (p.suggestedFix) {
        console.log(`               Fix: ${p.suggestedFix}`)
      }
    }
    console.log()
  }
}

function printStats(problems) {
  console.log()
  console.log('  Problem Statistics')
  console.log('  ' + '='.repeat(40))

  // By severity
  const bySev = {}
  for (const p of problems) {
    bySev[p.severity] = (bySev[p.severity] || 0) + 1
  }
  console.log()
  console.log('  By Severity:')
  for (const sev of ['critical', 'high', 'medium', 'low', 'info']) {
    if (bySev[sev]) console.log(`    ${sev.padEnd(10)} ${bySev[sev]}`)
  }

  // By repo
  const byRepo = {}
  for (const p of problems) {
    const repo = p.repo || 'unknown'
    byRepo[repo] = (byRepo[repo] || 0) + 1
  }
  console.log()
  console.log('  By Repo:')
  for (const [repo, count] of Object.entries(byRepo).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${repo.padEnd(40)} ${count}`)
  }

  // By auditor
  const byAuditor = {}
  for (const p of problems) {
    const auditor = p.auditor || 'unknown'
    byAuditor[auditor] = (byAuditor[auditor] || 0) + 1
  }
  console.log()
  console.log('  By Auditor:')
  for (const [auditor, count] of Object.entries(byAuditor).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${auditor.padEnd(25)} ${count}`)
  }

  console.log()
}
