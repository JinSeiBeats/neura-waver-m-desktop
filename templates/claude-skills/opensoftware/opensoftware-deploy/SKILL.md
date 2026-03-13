---
name: opensoftware-deploy
description: Build and deploy OpenSoftware apps. Validates build, runs checks, and deploys individual or all apps.
user_invocable: true
---

# OpenSoftware Deploy

## Pre-deploy Checklist

```bash
# 1. Typecheck all apps
pnpm typecheck

# 2. Build all apps
pnpm build

# 3. Check for uncommitted changes
git status --short
```

## Deploy Single App

```bash
# Build only one app
pnpm turbo build --filter=openmailer
pnpm turbo build --filter=openaccounting
pnpm turbo build --filter=openlawyer
pnpm turbo build --filter=openseo
```

## Port Reference

| App | Port |
|-----|------|
| OpenMailer | 4160 |
| OpenAccounting | 4162 |
| OpenSEO | 4166 |
| OpenLawyer | 4164 |

## Safety Rules

- Always typecheck before deploying
- Deploy to dev/staging first, then production
- Never deploy with uncommitted changes
- Database migrations must be applied before deploying code that depends on them

## Arguments

`$ARGUMENTS` — Optional: app name (`mailer`, `accounting`, `lawyer`, `seo`) or empty for all
