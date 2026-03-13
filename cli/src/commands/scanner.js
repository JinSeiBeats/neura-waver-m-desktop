/**
 * mw scanner - Claude Code update scanner CLI command
 *
 * Subcommands:
 *   run      Run the scanner (default)
 *   status   Show current version state
 *   history  Show update history
 *   adopt    Mark a version as adopted
 *   skip     Mark a version as skipped
 */

export async function scanner(root, args) {
  const showHelp = args.includes('--help') || args.includes('-h')

  if (showHelp) {
    printHelp()
    return
  }

  const subcommand = args[0] || 'run'

  switch (subcommand) {
    case 'run':
      await runScan(root, args.slice(1))
      break
    case 'status':
      await showStatus(root)
      break
    case 'history':
      await showHistory(root)
      break
    case 'adopt':
      await markVersionAs(root, args[1], 'adopted')
      break
    case 'skip':
      await markVersionAs(root, args[1], 'skipped')
      break
    default:
      console.error(`  Unknown subcommand: ${subcommand}`)
      console.error('  Run "mw scanner --help" for usage.')
      process.exit(1)
  }
}

/**
 * Run the Claude Code scanner.
 */
async function runScan(root, args) {
  const save = args.includes('--save')
  const dryRun = args.includes('--dry-run')
  const jsonOutput = args.includes('--json')

  console.log()
  console.log('  Claude Code Update Scanner')
  console.log('  ' + '='.repeat(50))
  console.log()

  try {
    const { scanClaudeCodeUpdates } = await import(
      '../../../crons/claude-code-scanner/scanner.js'
    )
    const { generateMarkdownSummary } = await import(
      '../../../crons/claude-code-scanner/report-generator.js'
    )

    console.log('    Scanning for Claude Code updates...')
    console.log()

    const result = await scanClaudeCodeUpdates({
      root,
      save,
      dryRun,
    })

    if (jsonOutput) {
      console.log(JSON.stringify(result, null, 2))
    } else {
      const summary = generateMarkdownSummary(result)
      // Indent each line for consistent CLI formatting
      const lines = summary.split('\n')
      for (const line of lines) {
        console.log('    ' + line)
      }
    }

    console.log()
    if (save) {
      console.log('    Report saved.')
    }
    if (dryRun) {
      console.log('    (dry-run mode: no side effects)')
    }
    console.log()
  } catch (err) {
    console.error('    Error running scanner:', err.message)
    console.error('    Ensure crons/claude-code-scanner/ exists and dependencies are installed.')
    process.exit(1)
  }
}

/**
 * Show current version tracking state.
 */
async function showStatus(root) {
  console.log()
  console.log('  Claude Code Version Status')
  console.log('  ' + '='.repeat(50))
  console.log()

  try {
    const { loadState } = await import(
      '../../../crons/claude-code-scanner/version-tracker.js'
    )

    const state = loadState(root)

    const installed = state.installedVersion || 'unknown'
    const latest = state.latestKnownVersion || 'unknown'
    const lastScanned = state.lastScanned || 'never'
    const testBranch = state.testBranchStatus || 'none'
    const behind = state.versionsBehind ?? 'unknown'

    console.log(`    Installed version:   ${installed}`)
    console.log(`    Latest known:        ${latest}`)
    console.log(`    Versions behind:     ${behind}`)
    console.log(`    Last scanned:        ${lastScanned}`)
    console.log(`    Test branch status:  ${testBranch}`)
    console.log()
  } catch (err) {
    console.error('    Error loading state:', err.message)
    console.error('    Ensure crons/claude-code-scanner/version-tracker.js exists.')
    process.exit(1)
  }
}

/**
 * Show version update history.
 */
async function showHistory(root) {
  console.log()
  console.log('  Claude Code Update History')
  console.log('  ' + '='.repeat(50))
  console.log()

  try {
    const { loadState } = await import(
      '../../../crons/claude-code-scanner/version-tracker.js'
    )

    const state = loadState(root)
    const history = state.history || []

    if (history.length === 0) {
      console.log('    No update history found.')
      console.log()
      return
    }

    // Table header
    const versionW = 16
    const firstSeenW = 24
    const statusW = 12

    console.log(
      '    ' +
      'Version'.padEnd(versionW) +
      'First Seen'.padEnd(firstSeenW) +
      'Status'.padEnd(statusW)
    )
    console.log(
      '    ' +
      '-'.repeat(versionW - 1) + ' ' +
      '-'.repeat(firstSeenW - 1) + ' ' +
      '-'.repeat(statusW - 1)
    )

    for (const entry of history) {
      const version = (entry.version || 'unknown').padEnd(versionW)
      const firstSeen = (entry.firstSeen || 'unknown').padEnd(firstSeenW)
      const status = (entry.status || 'unknown').padEnd(statusW)
      console.log('    ' + version + firstSeen + status)
    }

    console.log()
  } catch (err) {
    console.error('    Error loading history:', err.message)
    process.exit(1)
  }
}

/**
 * Mark a version as adopted or skipped.
 */
async function markVersionAs(root, version, status) {
  if (!version) {
    console.error(`  Error: version argument required.`)
    console.error(`  Usage: mw scanner ${status === 'adopted' ? 'adopt' : 'skip'} <version>`)
    process.exit(1)
  }

  try {
    const { markVersion } = await import(
      '../../../crons/claude-code-scanner/version-tracker.js'
    )

    markVersion(root, version, status)
    console.log()
    console.log(`    Version ${version} marked as: ${status}`)
    console.log()
  } catch (err) {
    console.error(`    Error marking version: ${err.message}`)
    process.exit(1)
  }
}

function printHelp() {
  console.log(`
  mw scanner - Claude Code update scanner

  Usage: mw scanner [subcommand] [options]

  Subcommands:
    run              Run the scanner (default)
    status           Show current version tracking state
    history          Show update history table
    adopt <version>  Mark a version as adopted
    skip <version>   Mark a version as skipped

  Options (for "run"):
    --save           Persist the scan report to disk
    --dry-run        Run without side effects
    --json           Output raw JSON instead of markdown

  General:
    --help, -h       Show this help message

  Examples:
    mw scanner                     Run scanner with default settings
    mw scanner run --save          Run and persist the report
    mw scanner run --dry-run       Preview without writing anything
    mw scanner run --json          Get machine-readable JSON output
    mw scanner status              Show installed vs latest version
    mw scanner history             Show version adoption history
    mw scanner adopt 1.2.3         Mark version 1.2.3 as adopted
    mw scanner skip 1.2.3          Mark version 1.2.3 as skipped
`)
}
