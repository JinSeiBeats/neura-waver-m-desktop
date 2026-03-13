---
name: roadmap-debug
description: Debug helper for roadmap ecosystem issues. Covers fork-specific build failures, API health problems, and cron execution errors.
user_invocable: true
---

# /roadmap-debug — Debug Roadmap Issues

Structured debugging for the roadmap monorepo. Identify whether issues are fork-specific, API-level, or cron-related.

## Usage
- `/roadmap-debug` — Full diagnostic
- `/roadmap-debug --fork finder` — Debug a specific fork
- `/roadmap-debug --api` — Focus on API and cron issues
- `/roadmap-debug --crons` — Check cron execution logs

## Fork-Specific Debugging

### Step 1: Identify the Fork

```bash
FORK="${ARGUMENTS#--fork }"
FORK="${FORK%% *}"
FORK_DIR="apps/roadmap-${FORK:-vite}"
echo "Debugging: $FORK_DIR"
ls "$FORK_DIR/src/" 2>/dev/null || echo "Fork not found: $FORK_DIR"
```

### Step 2: Check roadmap-config.ts

```bash
cat "$FORK_DIR/src/lib/roadmap-config.ts" 2>/dev/null || \
  echo "ERROR: Missing roadmap-config.ts in $FORK_DIR"
```

Required fields: `name`, `ecosystem`, `phases`, `features`, `infrastructure`.

### Step 3: Check for Cross-Fork Imports

```bash
grep -rn "from.*apps/roadmap-" "$FORK_DIR/src/" 2>/dev/null | \
  grep -v "node_modules" || echo "No cross-fork imports found"
```

### Step 4: Build the Fork in Isolation

```bash
pnpm turbo build --filter="roadmap-${FORK}" 2>&1 | tail -40
```

Common failures:
- `Cannot find module '@roadmap/shared'` → Run `pnpm install`
- `Type error in roadmap-config.ts` → Missing required field
- `Module not found: phases` → Check `src/data/phases.ts` exists

## API Debugging

### Check API Health

```bash
# Local
curl -s http://localhost:3020/api/health | jq . 2>/dev/null || \
  echo "API not running — start with: pnpm turbo dev --filter=roadmap-api"
```

### Check Cron Registration

```bash
# List registered crons
curl -s http://localhost:3020/api/crons 2>/dev/null | jq .
```

Expected: array of 6 cron names (health-watchdog, code-health, security-sentinel, system-entropy, backup-verification, resource-guardian).

### Check Cron Execution Logs

```bash
# Cron logs typically in stdout — filter by cron name
pnpm turbo dev --filter=roadmap-api 2>&1 | grep -E "\[(health-watchdog|code-health|security-sentinel)\]"
```

## Common Issues

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| Fork build fails with missing `@roadmap/*` | Deps not installed | `pnpm install` |
| `roadmap-config.ts` type error | Missing required field | Add missing field |
| API health returns 503 | DB connection or cron init failure | Check API logs |
| Cron not firing | Schedule string invalid | Validate cron expression |
| Fork shows stale data | Not importing from `@roadmap/shared` | Check import paths |
| Cross-fork import error | Fork importing from another fork | Use `@roadmap/shared` |

## Check Shared Package Versions

```bash
# Verify all forks use the same @roadmap/* versions
grep -r '"@roadmap/' apps/roadmap-*/package.json | \
  awk -F'"' '{print $2, $4}' | sort | uniq
```

All forks should use identical versions. If they differ, run `pnpm install` from root.
