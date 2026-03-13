---
name: admin-deploy
description: Deploy checklist for the admin panel. Runs build, typecheck, lint, tests, and RBAC verification before pushing.
user_invocable: true
---

# Admin Deploy

## Pre-Deploy Checklist

Run each step in order. Stop and fix before proceeding if any step fails.

```bash
# 1. Typecheck
pnpm typecheck

# 2. Lint
pnpm lint

# 3. Tests
pnpm test

# 4. Production build
pnpm build
```

## RBAC Verification

Before deploying any change that touches middleware, roles, or permissions:

```bash
# Check all API routes under app/api/ have auth imports
grep -rL "requireRole\|withAuth\|getServerSession" src/app/api/ --include="route.ts"
```

If any files are listed, they are unprotected routes — fix before deploying.

## Dev-First Workflow

1. Push to `dev` branch → auto-deploys to Railway dev environment
2. Verify at dev URL:
   - App loads
   - `/api/health` returns 200
   - Login works
   - Role-restricted pages redirect correctly
3. Merge to `main` → production deploy

```bash
git checkout dev && git merge <feature-branch> && git push origin dev
# After verification:
git checkout main && git merge dev && git push origin main
```

## Rollback

If a production issue is found, rollback via Railway dashboard:
- Service → Deployments → find last good deploy → Rollback

## Arguments

`$ARGUMENTS` — Optional: `check` (pre-deploy checks only), `push` (push to dev), or empty for full guided flow
