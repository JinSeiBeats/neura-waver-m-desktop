---
name: crowds-deploy
description: Deploy checklist for the crowds platform. Covers build, test, Socket.io health, sandbox cleanup, and Railway deployment.
user-invocable: true
allowed-tools:
  - Bash
  - Read
---

# Crowds Deploy

Deploy the crowds platform (NestJS API + Socket.io gateway) following the dev-first workflow.

## Usage
- `/crowds-deploy` — Full deploy checklist
- `/crowds-deploy dev` — Push to dev environment only
- `/crowds-deploy prod` — Promote dev to production (after verification)
- `/crowds-deploy status` — Check current deployment health

## Pre-Deploy Checklist

```bash
# 1. All tests pass
npm run test

# 2. Build succeeds
npm run build

# 3. No TypeScript errors
npm run typecheck

# 4. Lint clean
npm run lint

# 5. No uncommitted changes
git status --short
```

If any step fails — STOP. Do not deploy.

## Dev-First Workflow (MANDATORY)

### Step 1: Push to dev
```bash
git checkout dev
git merge <feature-branch>
git push origin dev
```

### Step 2: Verify on dev
- [ ] API health: `GET /health` returns 200
- [ ] Socket.io handshake: connect and receive welcome event
- [ ] Active sandboxes cleaned up (check `/health/sandboxes`)
- [ ] PostgreSQL migrations applied (check deploy logs)
- [ ] No E2B API errors in Railway logs

### Step 3: Promote to production
```bash
git checkout main
git merge dev
git push origin main
```

## Socket.io Health Check

```bash
# Quick WebSocket connectivity test
curl -s "https://<host>/socket.io/?EIO=4&transport=polling" | head -c 200
```

## Sandbox Cleanup Before Deploy

```bash
# Ensure no hanging sandboxes before deploy
curl -s https://<host>/health/sandboxes | jq '.active'
# Should be 0 or low; if high, check for stuck executions
```

## Environment Variables (Railway)
- `DATABASE_URL` — PostgreSQL connection string
- `E2B_API_KEY` — E2B sandbox API key
- `NODE_ENV=production`
- `PORT=3000`
- `CORS_ORIGIN` — Allowed Socket.io client origins

## Rollback

```bash
# Via Railway CLI
railway deployments
railway rollback <deployment-id>
```

## Arguments

`$ARGUMENTS` — Optional scope: `dev`, `prod`, `status`, or empty for full checklist
