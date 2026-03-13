---
name: crowds-database
description: Database operations for the crowds platform. Drizzle schema inspection, migration management, and PostgreSQL query helpers.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Write
  - Glob
  - Grep
---

# Crowds Database

Manage PostgreSQL schema, Drizzle migrations, and database health for the crowds platform.

## Usage
- `/crowds-database` — Show database status and recent migrations
- `/crowds-database migrate` — Run pending migrations
- `/crowds-database schema <table>` — Inspect a table schema
- `/crowds-database seed` — Run seed scripts
- `/crowds-database reset` — Drop and recreate dev database (dev only)

## Check Database Status

```bash
# Verify PostgreSQL connection
npx drizzle-kit check 2>&1

# List applied migrations
ls -la src/db/migrations/ | sort

# Show pending migrations
npx drizzle-kit status
```

## Run Migrations

```bash
# Generate migration from schema changes
npx drizzle-kit generate

# Apply pending migrations
npx drizzle-kit migrate

# Verify migration applied
npx drizzle-kit status
```

## Inspect Schema

```bash
# Read the target table schema file
find src/db/schema -name "*.ts" | head -20

# Show all tables
grep -r "pgTable\|mysqlTable" src/db/schema/ --include="*.ts" -l
```

## Common Operations

```bash
# Connect to PostgreSQL directly (dev)
psql "$DATABASE_URL" -c "\dt"

# Count rows in key tables
psql "$DATABASE_URL" -c "SELECT relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC;"

# Check for long-running queries
psql "$DATABASE_URL" -c "SELECT pid, query_start, state, query FROM pg_stat_activity WHERE state != 'idle' ORDER BY query_start;"
```

## Drizzle Conventions

- Schema files live in `src/db/schema/` — one file per domain
- Use `pgTable` from `drizzle-orm/pg-core`
- Timestamps: `createdAt` / `updatedAt` using `timestamp()` with `defaultNow()`
- Foreign keys: explicit `references(() => table.id)` — no implicit relations
- Run `npx drizzle-kit generate` after every schema change before committing

## Arguments

`$ARGUMENTS` — Optional scope: `migrate`, `schema <table>`, `seed`, `reset`, or empty for status
