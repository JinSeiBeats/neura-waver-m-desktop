# OpenSoftware Monorepo Conventions

## App Isolation

- Each app is standalone — it MUST be runnable independently with `pnpm dev --filter=<app>`
- Apps do NOT import from each other — only from shared packages (`@opensoftware/*`)
- Each app has its own SQLite database file — no cross-app DB queries
- Each app has its own `drizzle.config.ts` pointing to its specific schema exports

## Shared Packages

- `@opensoftware/config` — Ports, locales, env helpers. Source of truth for app configuration.
- `@opensoftware/db` — Drizzle schemas. Shared auth tables + per-app domain tables.
- `@opensoftware/ui` — Shared UI components (AppShell, Sidebar, PageHeader, DataTable, StatusBadge, EmptyState)
- `@opensoftware/tsconfig` — Base and Next.js TypeScript configurations

## Schema Ownership

- Shared tables (users, accounts, sessions) live in `packages/db/src/shared.schema.ts`
- App-specific tables live in `packages/db/src/<app>.schema.ts`
- Each app re-exports only its own + shared schemas in `apps/<app>/src/db/schema.ts`
- NEVER put app-specific tables in the shared schema

## Port Registry

- OpenMailer: 4160
- OpenAccounting: 4162
- OpenLawyer: 4164
- OpenSEO: 4166
- Range: 4160-4179 (opensoftware block)
- NEVER hardcode ports — use `process.env.PORT || <default>`

## i18n

- 10 locales: cs, de, en, es, fr, it, nl, pl, pt, sv
- Default locale: de
- Message files in `apps/<app>/messages/<locale>.json`
- App name (brand) is NOT translated — only `app.description` and UI strings
- Technical terms (BWA, SKR03, Semrush, PageSpeed) stay in original language

## Auth

- Auth is optional — apps work in dev mode without any auth configuration
- Production auth uses NextAuth v5 + Logto OIDC
- Dev mode auto-creates a mock admin session
- Auth config lives in `apps/<app>/src/lib/auth.ts`
