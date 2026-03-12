# Deployment Rules

## Dev-First Workflow (MANDATORY)
1. Push to `dev` branch → Railway auto-deploys to dev environments
2. Verify on dev URLs (`<app>-dev.up.railway.app`)
3. Only then merge to `main` → Railway auto-deploys to production

## Railway Configuration
- One Railway project, per-app services
- Each service: root dir, Dockerfile with turbo prune, volume at `/app/data`
- Required env vars: `DATABASE_URL=/app/data/<dbname>.db`, `RAILWAY_RUN_UID=0`
- DB names: finderfinder.db, filamenthub.db, machinefinder.db, resinhub.db
- Volumes configured via Railway dashboard (NOT railway.toml)

## Docker Builds
- Use turbo prune per app: `turbo prune <package-name> --docker`
- Package names for turbo: finderfinder, filamenthub, machinefinder, resinhub
- Always preserve start.sh and volume validation logic

## Forbidden
- Never push directly to main without verifying on dev
- Never force push to main/master
- Never commit .env files or secrets
- Never set secrets via MCP — use Railway dashboard
