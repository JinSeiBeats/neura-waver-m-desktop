# Turbo Config Templates

Canonical turbo.json configurations for the Master Weaver ecosystem. Since turbo.json does not support an `extends` mechanism, repos should copy the appropriate base file and customize as needed.

---

## Template Selection Guide

| Ecosystem | Start From | Notes |
|-----------|-----------|-------|
| **Finder** (filament, machine, resin, finder_finder) | `turbo.base.json` | Full config. Uses OpenMailer, Redis, i18n messages. |
| **Finder Starter** | `turbo.base.json` | Same feature set as finder repos. |
| **Dashboard Starter** | `turbo.base.json` | Uses i18n messages, Logto auth. Remove `OPENMAILER_*` and `REDIS_URL` if unused. |
| **ODYN** (hub, maker) | `turbo.base.json` | Remove `OPENMAILER_*`. Add device-specific tasks as needed. |
| **ETD** (Ersatzteildrucken) | `turbo.base.json` | Same as finder. |
| **Feedback Starter** | `turbo.minimal.json` | No i18n, no OpenMailer, no Logto. Add `REDIS_URL` if worker queue is active. |
| **DevTools Manager** | `turbo.minimal.json` | No Next.js, no i18n. Pure Express + Docker. Remove `NEXT_PUBLIC_*`. |

---

## Task Reference

### Required Tasks (every repo)

| Task | Purpose | Cacheable |
|------|---------|-----------|
| `build` | Production build (Next.js .next + library dist) | Yes |
| `dev` | Local development server | No (persistent) |
| `lint` | ESLint across all packages | Yes |
| `typecheck` | TypeScript compiler check (no emit) | Yes |

### Recommended Tasks

| Task | Purpose | Cacheable | When to include |
|------|---------|-----------|-----------------|
| `test` | Run vitest test suites | No | Repos with test coverage |
| `test:watch` | Vitest in watch mode | No (persistent) | Local dev convenience |
| `db:generate` | Drizzle schema generation | No | Repos with a database |
| `db:push` | Push schema to dev DB | No | Repos with a database |
| `db:migrate` | Run production migrations | No | Repos with a database |

### Optional Tasks

| Task | Purpose | Cacheable | When to include |
|------|---------|-----------|-----------------|
| `db:seed` | Seed database with test data | No | Repos with seed scripts |
| `check-deps` | Dependency audit / freshness check | Yes | Repos using `mw audit` integration |

### Ecosystem-Specific Tasks (add as needed)

These are not in the base templates but can be added per-repo:

| Task | Ecosystem | Purpose |
|------|-----------|---------|
| `cad:render` | ODYN | Render CAD models for preview |
| `firmware:validate` | ODYN | Validate firmware binaries |
| `worker:build` | Feedback | Build the Express worker separately |
| `e2b:deploy` | Crowds | Deploy E2B sandbox definitions |
| `templates:validate` | Dashboard | Validate dashboard template schemas |

---

## Environment Variables

Env vars in turbo.json control cache invalidation. If a build depends on an env var, it MUST be listed or Turbo may serve stale cached output.

### Core (every repo)

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Database connection string |
| `NEXT_PUBLIC_*` | All client-side Next.js env vars (wildcard) |
| `NODE_ENV` | Build mode (development/production) |

### Authentication (repos with Logto)

| Variable | Purpose |
|----------|---------|
| `AUTH_SECRET` | NextAuth/Auth.js secret |
| `AUTH_*` | Wildcard for additional auth config |
| `LOGTO_ISSUER` | Logto OIDC issuer URL |
| `LOGTO_CLIENT_ID` | Logto application client ID |
| `LOGTO_*` | Wildcard for additional Logto config |

### OpenMailer (repos with email)

| Variable | Purpose |
|----------|---------|
| `OPENMAILER_DATABASE_URL` | OpenMailer's own DB connection |
| `OPENMAILER_API_URL` | OpenMailer API endpoint |
| `OPENMAILER_WORKSPACE_ID` | OpenMailer workspace identifier |

### Worker / Queue (repos with background jobs)

| Variable | Purpose |
|----------|---------|
| `REDIS_URL` | Redis connection for job queues |

---

## Build Inputs

The `inputs` array tells Turbo which files to watch for cache invalidation.

| Input | Included In | Why |
|-------|-------------|-----|
| `src/**` | Both templates | Application source code |
| `public/**` | Both templates | Static assets (images, fonts) |
| `next.config.ts` | Both templates | Next.js configuration affects build output |
| `tsconfig.json` | Both templates | TypeScript config affects compilation |
| `package.json` | Both templates | Dependency changes require rebuild |
| `messages/**` | Base only | i18n translation files (next-intl) |
| `tests/**` | Both (test task) | Test files alongside vitest.config.ts |
| `*.config.*` | Both (lint task) | ESLint, PostCSS, Tailwind configs |

---

## Customization Checklist

When copying a template to a new repo:

1. Pick the right template (base vs minimal) per the selection guide above
2. Remove unused env vars (do not keep `OPENMAILER_*` if repo has no email)
3. Remove unused tasks (do not keep `db:*` if repo has no database)
4. Add ecosystem-specific tasks if needed
5. Verify `inputs` match your actual file structure (some repos use `next.config.mjs` instead of `.ts`)
6. Run `turbo run build --dry` to verify the task graph resolves correctly
