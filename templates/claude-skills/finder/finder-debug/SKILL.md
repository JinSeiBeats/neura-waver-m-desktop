---
name: finder-debug
description: Structured debugging workflow for the Finder monorepo. Diagnoses build failures, runtime errors, type errors, and cross-app issues using parallel investigation agents.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Edit
  - Write
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__serena__find_symbol
  - mcp__serena__get_symbols_overview
  - mcp__serena__find_referencing_symbols
  - mcp__serena__search_for_pattern
  - mcp__chrome-devtools__take_screenshot
  - mcp__chrome-devtools__list_console_messages
  - mcp__chrome-devtools__get_console_message
  - mcp__railway-mcp-server__get-logs
---

# Finder Debug Workflow

Structured debugging for the Finder monorepo. Uses parallel investigation agents to diagnose issues fast.

## How to Use

- `/finder-debug build fails on filament-finder`
- `/finder-debug type error in packages/shared`
- `/finder-debug auth not working on machine-finder`
- `/finder-debug page crashes on /en/collections`
- `/finder-debug railway deploy failing for resin-finder`

## Phase 1: Classify the Error

Parse `$ARGUMENTS` and classify into one of these categories:

| Category | Symptoms | First Action |
|----------|----------|-------------|
| **Build Error** | `pnpm turbo build` fails | Read build output, check imports |
| **Type Error** | `pnpm turbo typecheck` fails | Read error location, check types |
| **Runtime Error** | Page crash, server action fails | Check browser console + server logs |
| **Test Failure** | `pnpm turbo test` fails | Read test output, find failing assertion |
| **Deploy Error** | Railway build/deploy fails | Check Railway logs via MCP |
| **Cross-App Bug** | Works in one app, not another | Diff the app configs and schemas |
| **Auth Issue** | Login/session/permission problem | Check auth config, Logto, session |
| **DB Issue** | Query fails, missing data | Check schema, migrations, DB file |

## Phase 2: Parallel Investigation (3 Agents)

Launch investigation subagents based on the error category:

### For Build/Type Errors

**Agent 1: Error Analysis**
```bash
pnpm turbo build --filter=<app> 2>&1 | tail -50
# or
pnpm turbo typecheck --filter=<app> 2>&1 | tail -50
```
Parse the error output. Identify the exact file, line, and error message.

**Agent 2: Dependency Trace**
- Check if the error is in shared code or app code
- If shared: which apps are affected?
- Check recent git changes: `git diff HEAD~3 --name-only`
- Check if `pnpm install` is needed: `git diff HEAD~3 -- pnpm-lock.yaml`

**Agent 3: Pattern Search**
- Search for similar patterns in working apps
- Check if this is a known issue pattern (missing re-export, product-key violation, etc.)

### For Runtime Errors

**Agent 1: Server Logs**
```bash
# Check dev server output
# Or check Railway logs
```

**Agent 2: Client Console**
- Use Chrome DevTools MCP to capture console errors
- Take a screenshot of the error state

**Agent 3: Code Path Trace**
- Use Serena to trace the code path from route → component → action → query
- Identify where the error originates

### For Deploy Errors

**Agent 1: Railway Logs**
- Use Railway MCP `get-logs` with `--logType=build` for build failures
- Use `--logType=deploy` for runtime failures

**Agent 2: Local Reproduction**
```bash
# Try to reproduce locally
pnpm turbo build --filter=<app>
```

**Agent 3: Dockerfile Analysis**
- Read the app's Dockerfile
- Check if turbo prune includes all dependencies
- Verify start.sh is correct

## Phase 3: Root Cause Analysis

After gathering data from all agents, synthesize:

```
Debug Report
============

Error:     <one-line description>
Category:  <build|type|runtime|test|deploy|auth|db>
App(s):    <affected apps>
Root Cause: <what's actually wrong>

Evidence:
  1. <finding from agent 1>
  2. <finding from agent 2>
  3. <finding from agent 3>

Fix:
  File: <path>
  Change: <description of needed change>
```

## Phase 4: Apply Fix

1. Show the proposed fix to the developer before applying
2. Apply the fix using Edit tool
3. Run verification:
   - Build: `pnpm turbo build --filter=<app>`
   - Types: `pnpm turbo typecheck --filter=<app>`
   - Tests: `pnpm turbo test --filter=<app>`
4. If shared code changed, run full suite: `pnpm turbo test`

## Common Finder-Specific Issues

### "Module not found" in shared imports
→ Missing re-export shim in the app. Check `apps/<app>/src/lib/` or `apps/<app>/src/components/`.

### "Cannot find name 'products'"
→ Missing product-schema.ts re-export. Check `apps/<app>/src/db/product-schema.ts`.

### "Type X is not assignable to type Y" in shared code
→ Product config mismatch. Check `apps/<app>/src/lib/product-config.ts` vs `packages/config/src/types.ts`.

### Build works locally but fails on Railway
→ Usually a missing dependency in package.json (turbo prune only includes declared deps).
→ Run `pnpm check-deps` to validate.

### Auth callback error
→ Check NEXTAUTH_URL, LOGTO_CLIENT_ID, LOGTO_CLIENT_SECRET in .env.local.

### Translation key missing
→ Key exists in en.json but not other locales. Run `node tools/translation-sync/fix-translations.js`.

## Arguments

`$ARGUMENTS` — Description of the error, or paste the error message directly
