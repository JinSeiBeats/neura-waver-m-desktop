---
name: etd-deploy
description: Deploy checklist for ETD (Ersatzteildrucken). Runs build, typecheck, tests, and marketplace-specific checks before pushing.
user_invocable: true
---

# ETD Deploy

## Pre-Deploy Checklist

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

## Marketplace-Specific Checks

Before deploying any change to order logic or pricing:

```bash
# Verify no direct status assignments in order files
grep -rn '\.status\s*=\s*["\x27]' src/app src/lib --include="*.ts" \
  | grep -v "order-states\|test\|spec"

# Verify no parseFloat on price variables
grep -rn 'parseFloat.*\(price\|cost\|amount\)' src/ --include="*.ts" \
  | grep -v "format-price\|test\|spec"
```

## Dev-First Workflow

1. Push to `dev` → Railway auto-deploys
2. Verify dev environment:
   - App loads at dev URL
   - `/api/health` → 200
   - Create a test listing (draft → listed)
   - Complete a test order flow (if staging data available)
3. Merge to `main` → production

```bash
git checkout dev && git merge <feature-branch> && git push origin dev
# After verification:
git checkout main && git merge dev && git push origin main
```

## File Storage

If model file storage config changed, verify:
- Upload endpoint returns correct storage path
- Download endpoint validates buyer access before serving
- File size limits match `src/lib/upload-config.ts`

## Rollback

Railway dashboard → Service → Deployments → Rollback to previous.

## Arguments

`$ARGUMENTS` — Optional: `check` (pre-deploy checks only), `push` (push to dev), or empty for full flow
