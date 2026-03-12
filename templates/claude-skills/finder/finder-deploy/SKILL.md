# Finder Deployment

## Overview
Deploy Finder ecosystem apps to Railway. Each app is a separate Railway service with its own Dockerfile, SQLite database volume, and environment variables.

## Pre-Deploy Checklist
1. All tests pass: `pnpm turbo test --filter=<app>`
2. Build succeeds locally: `pnpm turbo build --filter=<app>`
3. Typecheck passes: `pnpm turbo typecheck --filter=<app>`
4. If shared code changed: `pnpm turbo test` (ALL apps)
5. No uncommitted changes in working tree

## Dev-First Workflow (MANDATORY)
Never deploy directly to production. Always follow this sequence:

### Step 1: Push to dev
```bash
git checkout dev
git merge <feature-branch>
git push origin dev
```
Railway auto-deploys to dev environment.

### Step 2: Verify on dev
Check the dev URL for the app(s) you changed:
- FinderFinder: https://finder-finder-dev.up.railway.app
- FilamentFinder: https://filament-finder-dev.up.railway.app
- MachineFinder: https://machine-finder-dev.up.railway.app
- ResinFinder: https://resin-finder-dev.up.railway.app

Verification checklist:
- [ ] App loads without errors
- [ ] `/api/health` returns 200
- [ ] Key pages render correctly
- [ ] Admin panel accessible (if admin changes)
- [ ] Database migrations applied (check logs)

### Step 3: Merge to main (production)
```bash
git checkout main
git merge dev
git push origin main
```

## Deploy Single App
```bash
# Build and test locally first
pnpm turbo build --filter=<app-name>
pnpm turbo test --filter=<app-name>

# Push triggers Railway auto-deploy
git push origin dev
```

## Deploy All Apps
```bash
# Full pipeline
pnpm turbo build
pnpm turbo test
pnpm turbo typecheck

# Push to dev
git push origin dev

# After dev verification, merge to main
git checkout main && git merge dev && git push origin main
```

## Rollback Procedure
If a production deployment causes issues:

### Via Railway Dashboard
1. Go to Railway dashboard → select the service
2. Click "Deployments" tab
3. Find the last known good deployment
4. Click the three-dot menu → "Rollback"

### Via Railway CLI
```bash
railway service  # Select the service
railway deployments  # List recent deployments
railway rollback <deployment-id>
```

## Health Verification
After any deployment, verify health:
```bash
# Check health endpoint
curl -s https://<app-domain>/api/health | jq .

# Check that the response includes:
# - status: "ok"
# - database: "connected"
# - version: matches expected
```

## Automated Health Monitoring

The `tools/railway-health/` directory contains scripts for automated DevOps monitoring across all Railway services.

### Scripts

| Script | Purpose |
|--------|---------|
| `check-health.sh` | Checks all services for errors, outputs a colored status table |
| `deploy-monitor.sh` | Monitors a specific service's deploy in real-time |
| `check-all-builds.sh` | Quick overview of all service build statuses |

### Usage

**Check all services in a specific environment:**
```bash
bash tools/railway-health/check-health.sh --environment dev
```
Outputs a table showing each service's status, last deploy time, and any errors. Use `--environment production` for production checks.

**Monitor a specific deploy in real-time:**
```bash
bash tools/railway-health/deploy-monitor.sh --service finder-finder
```
Streams build and deploy logs until the deployment completes or fails. Useful immediately after pushing to dev or main.

**Quick build status overview:**
```bash
bash tools/railway-health/check-all-builds.sh
```
Shows a compact summary of every service's most recent build: success, failure, or in-progress.

### When to Run
- **After every push to dev**: Run `check-all-builds.sh` to confirm all services built.
- **After merge to main**: Run `check-health.sh --environment production` to verify production.
- **During incident triage**: Run `deploy-monitor.sh --service <name>` to watch the fix deploy.

## Claude MCP Integration

When working with Claude Code, choose the right tool for the situation:

| Scenario | Tool | Reason |
|----------|------|--------|
| Quick log check | `railway get-logs` via Railway MCP | Fast, single service |
| Full status audit | `check-health.sh` via Bash | Covers all services at once |
| During active deploy | `deploy-monitor.sh` via Bash | Real-time streaming output |
| After merge to main | `check-all-builds.sh` via Bash | Quick pass/fail for all services |
| Set env vars | Railway MCP `set-variables` | Programmatic, no dashboard needed |
| Read env vars | Railway MCP `list-variables` | Audit variables per service |
| Inspect failed build | Railway MCP `get-logs --logType=build` | Retrieve build-specific output |
| Inspect runtime crash | Railway MCP `get-logs --logType=deploy --filter="error"` | Filter to errors only |

**Important**: Never set secrets (NEXTAUTH_SECRET, LOGTO_CLIENT_SECRET, etc.) via MCP or CLI. Always use the Railway dashboard for secret management.

## Environment Variables
Each app requires these env vars on Railway:
- `DATABASE_URL=/app/data/<dbname>.db`
- `RAILWAY_RUN_UID=0`
- `NEXTAUTH_SECRET=<secret>`
- `NEXTAUTH_URL=https://<domain>`
- `LOGTO_CLIENT_ID=<id>`
- `LOGTO_CLIENT_SECRET=<secret>`
- `LOGTO_ISSUER=https://auth.finderfinder.org/oidc`
- `CRON_SECRET=<secret>`

Volume must be mounted at `/app/data` via Railway dashboard (NOT railway.toml).

## Railway Service Layout

| Service | Railway Name | Config Path | Root Dir |
|---------|-------------|-------------|----------|
| FinderFinder | finder-finder | apps/finder-finder/railway.toml | _(empty)_ |
| FilamentFinder | filament-finder | apps/filament-finder/railway.toml | _(empty)_ |
| MachineFinder | machine-finder | apps/machine-finder/railway.toml | _(empty)_ |
| ResinFinder | resin-finder | apps/resin-finder/railway.toml | _(empty)_ |
| Lighthouse | lighthouse-service | apps/lighthouse-service/railway.toml | _(empty)_ |
| Worker | respectful-beauty | apps/worker/railway.toml | _(empty)_ |
| Logto | logto | infra/logto/railway.toml | infra/logto/ |
| OpenMailer API | _(new)_ | apps/openmailer-api/railway.toml | _(empty)_ |
| OpenMailer Worker | _(new)_ | apps/openmailer-worker/railway.toml | _(empty)_ |

Database files per Finder app: finderfinder.db, filamenthub.db, machinefinder.db, resinhub.db. Each is stored on a volume mounted at `/app/data`.

## Troubleshooting
- **Build fails on Railway**: Check `pnpm turbo build --filter=<app>` locally first
- **Database not found**: Verify volume mount at `/app/data` in Railway dashboard
- **Migrations not applied**: Check start.sh logs; migrations run on container start
- **Health check fails**: Check Railway logs for startup errors; verify env vars are set
- **Volume lost**: Railway volumes persist across deploys but NOT across service recreation. Always have backups.

## Common Error Patterns

| Error | Cause | Fix |
|-------|-------|-----|
| "Failed to find Server Action" | Stale client cache after Next.js deploy | Self-resolving; users need to refresh |
| "auth_failed" (28P01) | PostgreSQL password mismatch | Update DATABASE_URL credentials in Railway dashboard |
| "Volume NOT mounted" warning | No persistent storage configured | Mount volume at /app/data in Railway dashboard |
| "No deployments found" | Service not configured or never built | Set Config File Path in Railway dashboard settings |
| "Module not found" | Missing dependency in turbo prune | Check package.json dependencies, ensure all packages listed |
