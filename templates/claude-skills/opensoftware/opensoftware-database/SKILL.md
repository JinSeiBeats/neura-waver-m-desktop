---
name: opensoftware-database
description: Database operations for OpenSoftware apps. Schema changes, migrations, seeding, and per-app DB management.
user_invocable: true
---

# OpenSoftware Database

## Operations

- **Push all schemas**: `pnpm db:push`
- **Generate all migrations**: `pnpm db:generate`
- **Push single app**: `cd apps/openmailer && pnpm db:push`
- **Open Drizzle Studio**: `cd apps/<app> && pnpm drizzle-kit studio`

## Schema Architecture

Schemas are in `packages/db/src/`:
- `shared.schema.ts` — users, accounts, sessions (NextAuth)
- `openmailer.schema.ts` — emailAccounts, emailThreads, emailMessages, emailReadStatus, emailAttachments
- `openaccounting.schema.ts` — acctCustomers, acctKonten, acctBookingEntries, acctInvoices, acctTransactions, acctDocuments, acctMatches, acctSuppliers
- `openlawyer.schema.ts` — legalProjects, legalDocuments, legalReviewRequests, legalMonitoringSources, legalTemplates, legalAuditLog
- `openseo.schema.ts` — seoAudits, seoPagespeedResults, seoKeywords, trackingEvents, trackingSessions, funnelDefinitions, webVitalsReports

Each app re-exports its schemas in `apps/<app>/src/db/schema.ts`.

## Schema Change Workflow

1. Modify the schema in `packages/db/src/<app>.schema.ts`
2. Run `cd apps/<app> && pnpm drizzle-kit generate`
3. Review generated SQL in `apps/<app>/drizzle/`
4. Push to dev: `cd apps/<app> && pnpm drizzle-kit push`
5. Test the app, then commit both schema and migration files

## Safety Rules

- Never modify existing migration files — create a new one
- Never run `drizzle-kit push` on production — use migrations
- Shared schema changes affect ALL apps — test each one
- Each app has its own SQLite file — no cross-app DB access

## Arguments

`$ARGUMENTS` — Optional: `push [app]`, `generate [app]`, `studio [app]`, or empty for all
