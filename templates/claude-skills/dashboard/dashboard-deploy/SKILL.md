---
name: dashboard-deploy
description: Deploy dashboards to Railway. Follows dev-first workflow — push to dev, verify, then merge to main.
user_invocable: true
---

# Dashboard Deploy

## Dev-First Workflow (MANDATORY)
1. Ensure on a feature branch (not main/dev)
2. Push to dev branch -> Railway auto-deploys
3. Verify on dev URLs
4. Only then merge to main

## Checks Before Deploy
- All tests pass: `pnpm turbo test`
- Build succeeds: `pnpm turbo build`
- No type errors: `pnpm turbo typecheck`
- Shared deps validated: `pnpm check-deps`

## Usage
```
/dashboard-deploy
/dashboard-deploy analytics
```
