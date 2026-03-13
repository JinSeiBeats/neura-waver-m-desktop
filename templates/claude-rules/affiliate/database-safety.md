# Affiliate Database Safety

## Schema
- Partnership tables are defined in @mw/affiliate-core — do NOT duplicate schema definitions
- Migrations must be generated via `drizzle-kit generate` from the shared schema
- Never modify schema tables directly in consuming repos

## Sync Layer
- The affiliate-manager DB is the source of truth for all partnership data
- Finder DBs receive data via push sync — never write partnership data directly to finder DBs
- Sync is incremental (lastSyncedAt tracking) — do not truncate and reload

## Queries
- All query functions use DI pattern (db as first parameter)
- Never import a global db instance in shared packages
- Use transactions for multi-table mutations
