---
name: design-deploy
description: Deploy design apps. Covers Turborepo build verification, Docker compose deployment, port mapping, and environment variable setup.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
---

# Design Deploy

Deploy the Design ecosystem apps to production or staging. Handles build verification, Docker containerization, port mapping, and environment configuration.

## How to Use

- `/design-deploy` -- Full build and deploy checklist
- `/design-deploy build` -- Build verification only (no deploy)
- `/design-deploy docker` -- Docker compose deployment
- `/design-deploy <app-name>` -- Deploy a single app (e.g., `design-deploy playground`)

## Step 1: Verify All Apps Build Successfully

Run the full Turborepo build and check for failures:

```bash
pnpm turbo build
```

If any app fails, stop and fix before deploying. Common build failures:

```bash
# Check which app failed
pnpm turbo build 2>&1 | grep "ERROR"

# Rebuild a single app to isolate the issue
pnpm turbo build --filter=<app-name>
```

All 5 apps must build cleanly:
- `design-hub` (:3006)
- `playground` (:3001)
- `theme-studio` (:3002)
- `layout-builder` (:3003)
- `ui-generator` (:3007)

## Step 2: Verify Shared Packages Build

The `@design/context` package must build before any app that depends on it:

```bash
pnpm turbo build --filter=@design/context
```

Check that exports resolve correctly:

```bash
ls packages/context/dist/
# Should contain index.js, index.d.ts (or equivalent output files)
```

## Step 3: Set Up Environment Variables

Each app needs its environment configured. Check for missing `.env` files:

```bash
for app_dir in apps/*/; do
  app=$(basename "$app_dir")
  if [ -f "$app_dir/.env.production" ]; then
    echo "$app: .env.production EXISTS"
  elif [ -f "$app_dir/.env.example" ]; then
    echo "$app: .env.production MISSING (has .env.example)"
  else
    echo "$app: no env files"
  fi
done
```

Key environment variables to verify:

| Variable | Purpose | Example |
|----------|---------|---------|
| `NEXT_PUBLIC_HUB_URL` | SSE broadcast source | `https://design-hub.example.com` |
| `NEXT_PUBLIC_APP_URL` | App's own public URL | `https://playground.example.com` |
| `NODE_ENV` | Runtime mode | `production` |

## Step 4: Docker Compose Deployment

For containerized deployment, use the Docker compose setup:

```bash
# Build all containers
docker compose -f docker-compose.yml build

# Start all services
docker compose -f docker-compose.yml up -d

# Verify all containers are running
docker compose ps
```

Expected container status -- all 5 apps should show `Up`:

```
design-hub        Up   0.0.0.0:3006->3000/tcp
playground        Up   0.0.0.0:3001->3000/tcp
theme-studio      Up   0.0.0.0:3002->3000/tcp
layout-builder    Up   0.0.0.0:3003->3000/tcp
ui-generator      Up   0.0.0.0:3007->3000/tcp
```

## Step 5: Verify Port Mapping

After deployment, confirm each app responds on its assigned port:

```bash
for port in 3006 3001 3002 3003 3007; do
  status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port)
  echo "Port $port: $status"
done
```

All ports should return `200`. If any returns `000` (connection refused) or `502` (bad gateway), check that container's logs:

```bash
docker compose logs <service-name> --tail=50
```

## Step 6: Verify SSE State Sync in Production

After all apps are running, confirm cross-app state sync works:

1. Open Design Hub at the production URL
2. Change a theme color
3. Verify the change appears in Playground within 2 seconds
4. If it does not, check that `NEXT_PUBLIC_HUB_URL` is set correctly in each app

## Post-Deploy Checklist

- [ ] All 5 apps return HTTP 200
- [ ] SSE stream endpoint responds at Hub URL `/api/sse`
- [ ] Theme changes propagate from Hub to Playground
- [ ] Layout Builder canvas loads without errors
- [ ] UI Generator can generate output from a prompt
- [ ] No console errors in any app

## Arguments

`$ARGUMENTS` -- Optional: `build` (build only), `docker` (Docker deploy), or app name for single-app deploy
