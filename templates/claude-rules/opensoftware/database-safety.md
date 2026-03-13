# OpenSoftware Database Safety

## SQLite Rules

- Each app uses its own SQLite file — NEVER share a database between apps
- WAL mode is enabled by default in `packages/db/src/create-db.ts` — do NOT disable it
- Foreign keys are enforced via `PRAGMA foreign_keys = ON` — do NOT bypass this

## Migration Safety

- NEVER modify existing migration files — create a new migration
- NEVER run `drizzle-kit push` on production databases — use migration runner
- Always review generated SQL before applying
- Run `drizzle-kit check` to verify schema/migration consistency

## Schema Changes

- Changes to `shared.schema.ts` affect ALL apps — test every app after modifying
- When adding columns to existing tables, always provide a default value or make them nullable
- When removing columns, first verify no app code references them (grep across all apps)
- Audit log tables (`legalAuditLog`) are append-only — NEVER add DELETE operations

## Accounting-Specific

- Booking entries (`acctBookingEntries`) are immutable — use reversal entries instead of updates
- Invoice number sequences must be gap-free (German fiscal requirements)
- Financial amounts use INTEGER cents — NEVER use floating point for money
