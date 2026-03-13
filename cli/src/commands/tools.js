import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const TOOL_MAP = {
  'check-deps': 'tools/check-deps/src/index.js',
  'db': 'tools/db-tools/src/index.js',
  'railway': 'tools/railway-health/src/index.js',
  'translation': 'tools/translation-sync/src/index.js',
}

const HELP = `
  mw tools - Run ecosystem operational tools

  Usage: mw tools <tool> [subcommand] [options]

  Tools:
    check-deps    Cross-ecosystem dependency checking + fixing
    db            Database utilities (migration status, schema compare, backup)
    railway       Railway deployment health monitoring
    translation   i18n synchronization across repos

  Common options:
    --repo <name>   Filter to repos matching name
    --json          Output as JSON
    --verbose, -v   Show all details
    --apply         Write changes (for tools that modify files)
    --dry-run       Preview changes without writing (default)

  Examples:
    mw tools check-deps
    mw tools check-deps align --repo finder
    mw tools check-deps fix --apply
    mw tools db status
    mw tools db compare --repo finder
    mw tools db backup --apply
    mw tools railway check
    mw tools railway builds --verbose
    mw tools translation check
    mw tools translation cross-check --repo finder
    mw tools translation fix --apply
`

export async function tools(root, args) {
  const toolName = args[0]

  if (!toolName || toolName === '--help' || toolName === '-h') {
    console.log(HELP)
    return
  }

  const toolPath = TOOL_MAP[toolName]
  if (!toolPath) {
    console.error(`  Unknown tool: ${toolName}`)
    console.error(`  Available tools: ${Object.keys(TOOL_MAP).join(', ')}`)
    console.log(HELP)
    process.exit(1)
  }

  const fullPath = resolve(root, toolPath)
  if (!existsSync(fullPath)) {
    console.error(`  Tool not found at ${fullPath}`)
    process.exit(1)
  }

  // Forward remaining args to the tool by overriding process.argv
  const toolArgs = args.slice(1)
  const originalArgv = process.argv
  process.argv = ['node', fullPath, ...toolArgs]

  try {
    await import(pathToFileURL(fullPath).href)
  } finally {
    process.argv = originalArgv
  }
}
