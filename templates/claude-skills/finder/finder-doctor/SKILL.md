---
name: finder-doctor
description: Diagnose and fix environment issues. Checks Node, pnpm, databases, env files, MCP servers, git hooks, and more. The go-to skill when something feels broken.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Write
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
---

# Finder Doctor

Comprehensive environment diagnostics and auto-repair for the Finder monorepo. Use when something isn't working and you're not sure why.

## How to Use

- `/finder-doctor` — Full diagnostic scan
- `/finder-doctor db` — Database-specific checks
- `/finder-doctor deps` — Dependency issues
- `/finder-doctor mcp` — Check MCP server connectivity
- `/finder-doctor auth` — Auth/SSO configuration check
- `/finder-doctor quick` — Fast essential checks only

## Full Diagnostic (Default)

Run all checks in parallel using 3 agents:

### Agent 1: Environment & Dependencies

```bash
# Node.js version
node -v

# pnpm version
pnpm -v

# Check node_modules exists
ls -d node_modules 2>/dev/null && echo "OK" || echo "MISSING"

# Check pnpm-lock.yaml isn't stale
pnpm install --frozen-lockfile --dry-run 2>&1

# Check turbo is available
npx turbo --version

# Check for orphaned processes on dev ports
# (Windows-safe)
```

### Agent 2: Project Health

```bash
# Run existing health check
bash scripts/check-setup.sh

# Check git state
git status --short
git branch --show-current

# Check developer.json exists
cat .claude/developer.json 2>/dev/null || echo "MISSING — run /onboard"

# Check hooks are registered
cat .claude/settings.json | head -5

# Validate shared deps
pnpm check-deps 2>&1

# Check for drift
node tools/drift-checker/check-drift.js 2>&1
```

### Agent 3: Database & Auth

```bash
# Check each app's DB exists and has data
for app in finder-finder filament-finder machine-finder resin-finder; do
  echo "=== $app ==="
  ls -la apps/$app/data/*.db 2>/dev/null || echo "NO DB FILE"
done

# Check .env.local files
for app_dir in apps/*/; do
  app=$(basename "$app_dir")
  if [ -f "$app_dir/.env.local" ]; then
    echo "$app: .env.local EXISTS"
  elif [ -f "$app_dir/.env.example" ]; then
    echo "$app: .env.local MISSING (has .env.example)"
  else
    echo "$app: no env files"
  fi
done
```

## Auto-Repair

For each issue found, offer to fix it automatically:

| Issue | Auto-Fix |
|-------|----------|
| node_modules missing | `pnpm install` |
| DB files missing | `bash scripts/db-init.sh` |
| developer.json missing | Run `/onboard` |
| .env.local missing | Copy from .env.example |
| Stale lock file | `pnpm install` |
| Orphaned dev server | Kill the process |
| Missing git hooks | `pnpm husky install` |
| Translation gaps | `node tools/translation-sync/fix-translations.js` |

Always ask before applying auto-fixes.

## Output Format

```
Finder Doctor Report
====================

Environment:
  Node.js:     v22.x.x  [OK]
  pnpm:        v10.x.x  [OK]
  Turbo:       v2.x.x   [OK]
  Platform:    win32     [OK]

Project:
  Dependencies:    [OK] / [FIX] pnpm install needed
  Git Branch:      <branch> [OK]
  Developer:       <name> [OK] / [FIX] run /onboard
  Hooks:           8 registered [OK]
  Shared Deps:     [OK] / [WARN] <issue>
  Drift Check:     [OK] / [WARN] <drift found>

Databases:
  finderfinder.db:  <size> [OK] / [FIX] run db-init.sh
  filamenthub.db:   <size> [OK] / [FIX]
  machinefinder.db: <size> [OK] / [FIX]
  resinhub.db:      <size> [OK] / [FIX]

Auth:
  FinderAuth:       .env.local [OK] / [FIX] copy .env.example

Overall: <N> OK, <N> warnings, <N> fixable issues

Auto-fix available for <N> issues. Run fixes? (y/n)
```

## Arguments

`$ARGUMENTS` — Optional scope: `db`, `deps`, `mcp`, `auth`, `quick`, or empty for full scan
