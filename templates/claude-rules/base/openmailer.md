---
globs: apps/openmailer*/**,packages/openmailer*/**
---

# OpenMailer (Email Marketing)

Shared email marketing platform for all 4 Finder apps.

## Architecture
- **API**: Hono.js REST service (`apps/openmailer-api`, port 3020)
- **Worker**: BullMQ job processor (`apps/openmailer-worker`, port 3021)
- **Database**: PostgreSQL (shared, via Railway plugin) — NOT SQLite
- **Queue**: Redis + BullMQ (via Railway plugin)
- **Auth**: Logto JWKS validation (no separate login — uses Finder SSO)
- **Multi-tenancy**: One workspace per Finder app (4 workspaces)

## Packages
- `@finder/openmailer-core` — Zod schemas, types, constants
- `@finder/openmailer-db` — Drizzle + PostgreSQL schema (17 tables)
- `@finder/openmailer-queue` — BullMQ queue definitions and job types
- `@finder/openmailer-email` — Email template rendering

## API Client
`packages/shared/src/lib/openmailer-client.ts` — Typed client used by all 4 Finder apps. Auto-attaches auth tokens and `X-Workspace-ID` headers.

## Key Env Vars
- `OPENMAILER_DATABASE_URL` — PostgreSQL connection (API + Worker)
- `REDIS_URL` — Redis connection (API + Worker)
- `OPENMAILER_API_URL` — API URL for Finder apps
- `OPENMAILER_WORKSPACE_ID` — Workspace ID per Finder app
- `LOGTO_ISSUER` — Logto OIDC issuer URL
- `CORS_ORIGINS` — Allowed CORS origins (comma-separated)
