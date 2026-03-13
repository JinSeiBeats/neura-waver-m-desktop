---
name: design-doctor
description: Monorepo health check for the Design ecosystem. Verifies dependencies, builds, app startup, TypeScript, circular deps, and port conflicts.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
---

# Design Doctor

Comprehensive health check for the Design monorepo. Diagnoses environment issues, build problems, and configuration drift. Use when something feels broken or after pulling new changes.

## How to Use

- `/design-doctor` -- Full diagnostic scan
- `/design-doctor deps` -- Dependency checks only
- `/design-doctor build` -- Build verification only
- `/design-doctor ports` -- Port conflict check
- `/design-doctor quick` -- Fast essential checks only

## Full Diagnostic (Default)

Run all checks using parallel agents:

### Agent 1: Environment and Dependencies

```bash
# Node.js version (need 22+)
node -v

# pnpm version (need 10+)
pnpm -v

# Check node_modules exists
ls -d node_modules 2>/dev/null && echo "OK" || echo "MISSING"

# Verify lockfile is not stale
pnpm install --frozen-lockfile --dry-run 2>&1

# Check turbo is available
npx turbo --version
```

### Agent 2: Build and TypeScript

```bash
# Build all packages and apps
pnpm turbo build 2>&1 | tail -20

# TypeScript strict mode check
pnpm turbo typecheck 2>&1 | tail -20
```

Check `@design/context` exports resolve for all consuming apps:

```bash
for app_dir in apps/*/; do
  app=$(basename "$app_dir")
  if grep -q "@design/context" "$app_dir/package.json" 2>/dev/null; then
    echo "$app depends on @design/context"
  fi
done
```

### Agent 3: Runtime and Ports

Check that no processes are already using the design ports:

```bash
# Windows
for port in 3001 3002 3003 3006 3007 3008; do
  result=$(netstat -ano 2>/dev/null | grep ":$port " | grep LISTENING | head -1)
  if [ -n "$result" ]; then
    echo "Port $port: IN USE - $result"
  else
    echo "Port $port: FREE"
  fi
done
```

Check for circular dependencies in shared packages:

```bash
# Look for @design/context importing from app code (should never happen)
grep -r "from.*apps/" packages/ 2>/dev/null && echo "CIRCULAR DEP FOUND" || echo "No circular deps"
```

## App Startup Verification

Start each app individually and verify it responds:

| App | Port | Health Check |
|-----|------|-------------|
| design-hub | 3006 | `curl -s http://localhost:3006` |
| playground | 3001 | `curl -s http://localhost:3001` |
| theme-studio | 3002 | `curl -s http://localhost:3002` |
| layout-builder | 3003 | `curl -s http://localhost:3003` |
| ui-generator | 3007 | `curl -s http://localhost:3007` |

## Auto-Repair

For each issue found, offer to fix it automatically:

| Issue | Auto-Fix |
|-------|----------|
| node_modules missing | `pnpm install` |
| Lockfile stale | `pnpm install` |
| Build fails on one app | `pnpm turbo build --filter=<app>` to isolate |
| TypeScript errors | Show errors, suggest fixes |
| Port in use | Show PID, offer to kill the process |
| @design/context not resolving | `pnpm turbo build --filter=@design/context` |
| Circular dependency found | List the offending import with file path |

Always ask before applying auto-fixes.

## Output Format

```
Design Doctor Report
====================

Environment:
  Node.js:     v22.x.x  [OK]
  pnpm:        v10.x.x  [OK]
  Turbo:       v2.x.x   [OK]

Dependencies:
  Lockfile:        [OK] / [FIX] pnpm install needed
  node_modules:    [OK] / [FIX] missing
  @design/context: [OK] / [FIX] not resolving

Build:
  design-hub:      [OK] / [FAIL]
  playground:      [OK] / [FAIL]
  theme-studio:    [OK] / [FAIL]
  layout-builder:  [OK] / [FAIL]
  ui-generator:    [OK] / [FAIL]

TypeScript:
  Strict mode:     [OK] / [FAIL] <error count> errors

Ports:
  3001 (playground):      [FREE] / [IN USE] PID <pid>
  3002 (theme-studio):    [FREE] / [IN USE] PID <pid>
  3003 (layout-builder):  [FREE] / [IN USE] PID <pid>
  3006 (design-hub):      [FREE] / [IN USE] PID <pid>
  3007 (ui-generator):    [FREE] / [IN USE] PID <pid>
  3008 (worker):          [FREE] / [IN USE] PID <pid>

Circular Deps:   [NONE] / [FOUND] <details>

Overall: <N> OK, <N> warnings, <N> fixable issues

Auto-fix available for <N> issues. Run fixes? (y/n)
```

## Arguments

`$ARGUMENTS` -- Optional scope: `deps`, `build`, `ports`, `quick`, or empty for full scan
