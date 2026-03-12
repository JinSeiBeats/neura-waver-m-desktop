import { runAudit, ALL_AUDITORS } from '../../../audit/src/runner.js'
import { formatTable, formatJson, formatMarkdown } from '../../../audit/src/reporter.js'
import { saveProblems } from '../../../audit/src/problem-tracker.js'
import { getArgValue } from '../lib/args.js'

/**
 * mw audit - Run auditors across ecosystem repos
 */
export async function audit(root, args) {
  const repoFilter = getArgValue(args, '--repo')
  const auditorFilter = getArgValue(args, '--type')
  const format = getArgValue(args, '--format') || 'table'
  const save = args.includes('--save')

  console.log()
  console.log('  Running ecosystem audit...')
  if (repoFilter) console.log(`  Filter: repo=${repoFilter}`)
  if (auditorFilter) console.log(`  Filter: auditor=${auditorFilter}`)
  console.log(`  Auditors: ${auditorFilter || ALL_AUDITORS.map(a => a.id).join(', ')}`)
  console.log()

  const results = await runAudit(root, { repoFilter, auditorFilter })

  // Output results in requested format
  switch (format) {
    case 'json':
      console.log(formatJson(results))
      break
    case 'markdown':
    case 'md':
      console.log(formatMarkdown(results))
      break
    case 'table':
    default:
      console.log(formatTable(results))
      break
  }

  // Save to problem tracker if --save flag
  if (save) {
    saveProblems(root, results)
    console.log('  Problems saved to audit/problems/')
    console.log()
  }
}
