# Renovate Configuration Templates

Automated dependency update configurations for the Master Weaver ecosystem.

## Overview

The Master Weaver ecosystem spans 8 ecosystems and 16+ repos. Version drift is a persistent problem: ODYN is 8 deps behind, feedback-starter has 7 version skews, ETD has 6. These Renovate configs enforce consistent update cadence and safe grouping to prevent drift from accumulating.

## Config Files

| File | Purpose | Use For |
|------|---------|---------|
| `renovate.base.json` | Shared base config with all ecosystem-wide rules | Extended by all other configs |
| `renovate.finder.json` | Finder ecosystem extensions (OpenMailer, next-auth, i18n) | `master-weaver-finder`, `master-weaver-finder-starter` |
| `renovate.standalone.json` | Standalone repo config (Express, Docker, simpler grouping) | `master-weaver-devtools-manager` |

## Enabling Renovate for a Repo

### Option A: GitHub App (recommended for GitHub-hosted repos)

1. Install the [Renovate GitHub App](https://github.com/apps/renovate) on the repo.
2. Add a `renovate.json` at the repo root that extends the appropriate template:

**For Finder ecosystem repos:**
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["local>master-weaver-master:templates/renovate/renovate.finder.json"]
}
```

**For standalone repos (devtools-manager, etc.):**
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["local>master-weaver-master:templates/renovate/renovate.standalone.json"]
}
```

**For other ecosystem repos (ODYN, ETD, crowds, dashboard, admin, feedback):**
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["local>master-weaver-master:templates/renovate/renovate.base.json"]
}
```

### Option B: Self-hosted Renovate

If using self-hosted Renovate (e.g., via GitHub Actions), reference the configs using file paths:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["local>master-weaver-master:templates/renovate/renovate.base.json"]
}
```

The `local>` prefix tells Renovate to fetch the config from another repo in the same GitHub organization.

### Option C: Copy the config directly

If the repos are not in the same GitHub org, copy the relevant JSON file into your repo root as `renovate.json` and remove the `extends` array that references the base.

## Grouping Strategy

The configs group related packages to prevent partial upgrades from breaking builds.

### Groups defined in base config

| Group | Packages | Auto-merge? |
|-------|----------|-------------|
| **next-react** | next, react, react-dom, @types/react, @types/react-dom | No |
| **drizzle** | drizzle-orm, drizzle-kit, drizzle-zod | No |
| **tailwind** | tailwindcss, @tailwindcss/*, postcss, autoprefixer | No |
| **logto** | @logto/* | No |
| **testing** | vitest, @vitejs/plugin-react, @testing-library/* | Yes (minor/patch) |
| **typescript-toolchain** | typescript, tsup, tsx, ts-node, @types/* (non-React) | No |
| **zod** | zod | No (needs-review label) |
| **zustand** | zustand | Yes (minor/patch) |
| **build-tools** | turbo, husky, lint-staged | Yes (minor/patch) |
| **next-intl** | next-intl, use-intl | No |
| **better-sqlite3** | better-sqlite3, @types/better-sqlite3 | No |
| **sharp** | sharp | No |
| **lucide** | lucide-react | Yes (minor/patch) |

### Additional groups in finder config

| Group | Packages | Auto-merge? |
|-------|----------|-------------|
| **openmailer** | @openmailer/*, nodemailer, bull, bullmq, ioredis | No |
| **next-auth** | next-auth, @auth/drizzle-adapter, @auth/core | No (needs-review) |
| **recharts** | recharts | Yes (minor/patch) |
| **redis-queue** | ioredis, bullmq, bull | No |

### Additional groups in standalone config

| Group | Packages | Auto-merge? |
|-------|----------|-------------|
| **express** | express, cors, helmet, compression, morgan + types | Yes (minor/patch) |
| **docker-tooling** | dockerode, @types/dockerode | No |
| **puppeteer-cdp** | puppeteer-core, chrome-remote-interface, lighthouse | No |
| **node-types** | @types/node | Yes (minor/patch) |

### Why these groups matter

- **next-react**: React and Next.js must upgrade together. A React 19 -> 20 jump without Next.js support would break hydration.
- **drizzle**: ORM and kit versions are tightly coupled. Mismatched versions cause schema generation failures.
- **zod**: The ecosystem has a v3/v4 split (ETD and feedback on v3, finder on v4). Zod major upgrades must be coordinated manually.
- **@mw/\***: Local packages are linked via `file:` protocol and are NOT managed by Renovate. They are managed by `mw upgrade` and `mw publish`.

## Interaction with versions.json

The canonical version manifest lives at `packages/config/versions.json` in master-weaver-master. It defines the target versions all repos should align to.

Renovate and versions.json serve different purposes:

| Concern | versions.json | Renovate |
|---------|--------------|----------|
| **What it does** | Declares the canonical target version for each dep | Opens PRs to update deps to latest |
| **When it runs** | On demand via `mw audit` (version-alignment auditor) | Weekly on Monday mornings |
| **Scope** | Cross-ecosystem alignment tracking | Per-repo dependency updates |
| **Who updates it** | Manual (human reviews, bumps targets) | Automated (PRs with changelogs) |

**Workflow:**

1. Renovate opens a PR to update `drizzle-orm` from 0.44.x to 0.46.x in ETD.
2. A human reviews the PR, runs tests, and merges.
3. After merging, the human updates `versions.json` if the new version should become the ecosystem canonical target.
4. `mw audit` then reports which other repos are behind the new canonical version.

Renovate handles the per-repo update mechanics. `versions.json` handles cross-ecosystem version alignment policy.

## Temporarily Ignoring or Pinning a Package

### Ignore a specific package in one repo

Add to the repo's `renovate.json`:

```json
{
  "packageRules": [
    {
      "matchPackageNames": ["problematic-package"],
      "enabled": false
    }
  ]
}
```

### Pin a specific version (prevent updates beyond a version)

```json
{
  "packageRules": [
    {
      "matchPackageNames": ["zod"],
      "allowedVersions": "<4.0.0"
    }
  ]
}
```

This is useful for repos still on Zod v3 that cannot upgrade until their schemas are migrated.

### Temporarily disable all updates for a repo

```json
{
  "enabled": false
}
```

### Skip a specific PR

Close the Renovate PR and add a comment: `@renovatebot ignore this dependency`. Renovate will not open a new PR for that specific update.

## Repo-to-Config Mapping

| Repo | Config | Package Manager |
|------|--------|-----------------|
| master-weaver-finder | renovate.finder.json | pnpm |
| master-weaver-finder-starter | renovate.finder.json | pnpm |
| master-weaver-ODYN | renovate.base.json | pnpm |
| master-weaver-ODYN-starter | renovate.base.json | pnpm |
| master-weaver-dashboard | renovate.base.json | pnpm |
| master-weaver-dashboard-starter | renovate.base.json | pnpm |
| master-weaver-crowds | renovate.base.json | pnpm |
| master-weaver-crowds-starter | renovate.finder.json | pnpm |
| master-weaver-ersatzteildrucken | renovate.base.json | pnpm |
| master-weaver-admin-starter | renovate.base.json | pnpm |
| master-weaver-feedback-starter | renovate.base.json | pnpm |
| master-weaver-devtools-manager | renovate.standalone.json | npm |

Note: `crowds-starter` uses the finder config because it shares the OpenMailer + OpenAccounting stack with the finder ecosystem.

## Adding a New Ecosystem-Specific Config

1. Create `renovate.<ecosystem>.json` in this directory.
2. Extend the base config: `"extends": ["local>master-weaver-master:templates/renovate/renovate.base.json"]`
3. Add ecosystem-specific `packageRules` for any unique dependency groups.
4. Update the repo-to-config mapping table in this README.
5. Add the config reference to the consuming repo's `renovate.json`.
