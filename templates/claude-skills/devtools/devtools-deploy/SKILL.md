---
name: devtools-deploy
description: Deploy checklist for devtools-manager. Build, test, validate Docker Compose configuration, and deploy the control plane.
user-invocable: true
allowed-tools:
  - Bash
  - Read
---

# DevTools Deploy

Deploy devtools-manager (Express control plane + Chrome pool) following the dev-first workflow.

## Usage
- `/devtools-deploy` — Full deploy checklist
- `/devtools-deploy dev` — Push to dev environment only
- `/devtools-deploy prod` — Promote dev to production
- `/devtools-deploy validate` — Validate Docker Compose config without deploying

## Pre-Deploy Checklist

```bash
# 1. All API tests pass
npm run test:api 2>&1 | tail -20

# 2. Build succeeds
npm run build 2>&1 | tail -10

# 3. TypeScript clean
npm run typecheck 2>&1 | tail -10

# 4. Docker Compose config is valid
docker compose config --quiet && echo "Docker Compose: valid [OK]" || echo "FAIL: invalid compose config"

# 5. No uncommitted changes
git status --short
```

If any step fails — STOP. Do not deploy.

## Docker Compose Validation

```bash
# Check that Chrome debug ports are bound to loopback only
docker compose config | grep -A2 "ports:" | grep -v "127.0.0.1" | grep "9222" && \
  echo "WARN: Chrome debug port exposed externally" || \
  echo "Port binding: safe [OK]"

# Check health checks are defined for Chrome containers
docker compose config | grep -A5 "healthcheck:" | head -20

# Verify image tag is pinned (not 'latest')
docker compose config | grep "image:" | grep -v "latest" && \
  echo "Image tags: pinned [OK]" || \
  echo "WARN: Some images use 'latest' — pin to a specific version"
```

## Dev-First Workflow (MANDATORY)

### Step 1: Deploy to dev
```bash
git checkout dev
git merge <feature-branch>
git push origin dev
```

### Step 2: Verify dev deployment
- [ ] Control plane: `GET http://dev-host:3050/health` returns 200
- [ ] Pool starts: `GET http://dev-host:3050/pool` shows containers
- [ ] Test task succeeds: submit a screenshot task and verify result
- [ ] Logs clean: no `ERROR` lines in Railway deploy logs

### Step 3: Promote to production
```bash
git checkout main
git merge dev
git push origin main
```

## Environment Variables (Railway)
- `NODE_ENV=production`
- `PORT=3050` — Control plane port
- `MIN_POOL=1` — Minimum Chrome containers
- `MAX_POOL=5` — Maximum Chrome containers
- `CHROME_IMAGE=browserless/chrome:<pinned-tag>` — Chrome image

## Rollback

```bash
railway deployments
railway rollback <deployment-id>
```

After rollback, verify the pool recovers by checking `/health` and `/pool`.

## Arguments

`$ARGUMENTS` — Optional scope: `dev`, `prod`, `validate`, or empty for full checklist
