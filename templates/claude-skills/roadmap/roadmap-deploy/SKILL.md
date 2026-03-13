---
name: roadmap-deploy
description: Deploy checklist for the roadmap monorepo. Builds all forks, validates the API and cron jobs, then deploys via dev-first workflow.
user_invocable: true
---

# /roadmap-deploy — Deploy Roadmap Monorepo

Safe deployment for the roadmap ecosystem. Follows dev-first workflow: dev → verify → main.

## Usage
- `/roadmap-deploy` — Full deploy (all forks + API)
- `/roadmap-deploy --fork finder` — Deploy a single fork only
- `/roadmap-deploy --dry-run` — Run all checks without pushing

## Pre-Deploy Checklist

### Step 1: Build All Forks

```bash
# Build everything via turbo
pnpm turbo build

# If a specific fork only:
# pnpm turbo build --filter="roadmap-<fork>"
```

All builds must pass before continuing.

### Step 2: Validate API and Worker

```bash
# Type-check the API
pnpm turbo typecheck --filter="roadmap-api"
pnpm turbo typecheck --filter="roadmap-worker"

# Run API tests (if available)
pnpm turbo test --filter="roadmap-api" 2>/dev/null || echo "No API tests"
```

### Step 3: Validate Cron Job Schedules

```bash
# Grep for cron.schedule calls and verify no sub-5-minute intervals in prod
grep -r "cron\.schedule" apps/roadmap-api/src/ | \
  grep -v "^\s*//" | \
  head -20
```

Check that no cron fires more often than `*/5 * * * *` (every 5 minutes).

### Step 4: Verify No Cross-Fork Imports

```bash
# Check each fork doesn't import from another fork
for fork in apps/roadmap-*/; do
  echo "Checking $fork..."
  grep -r "from.*apps/roadmap-" "$fork/src" 2>/dev/null && \
    echo "CROSS-FORK IMPORT DETECTED in $fork" || true
done
```

All forks must be clean before deploying.

## Deploy Workflow

### Push to Dev

```bash
git checkout dev
git merge <feature-branch>
git push origin dev
```

Railway auto-deploys to dev environment.

### Verify on Dev

Check API health:
```bash
curl -s https://roadmap-api-dev.up.railway.app/api/health | jq .
```

Expected response:
```json
{ "status": "ok", "forks": ["finder", "odyn", "dashboard", "..."], "crons": 6 }
```

Check each fork is reachable:
```bash
for fork in finder odyn dashboard crowds etd admin feedback devtools design affiliate; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
    "https://roadmap-$fork-dev.up.railway.app/api/health" 2>/dev/null || echo "000")
  echo "roadmap-$fork: $STATUS"
done
```

### Merge to Main (Production)

Only after dev verification:

```bash
git checkout main
git merge dev
git push origin main
```

## Rollback

Via Railway dashboard:
1. Go to Railway → select the service → Deployments tab
2. Find the last good deployment → three-dot menu → Rollback

Via Railway MCP:
```
railway rollback <deployment-id>
```

## Health Check After Deploy

```bash
curl -s https://roadmap-api.up.railway.app/api/health | jq .
```

Verify: `status: "ok"`, all cron names present, no fork errors.
