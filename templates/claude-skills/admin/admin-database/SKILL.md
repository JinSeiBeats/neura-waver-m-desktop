---
name: admin-database
description: Database operations for admin apps. Schema changes, migrations, seeding, and safe data management.
user_invocable: true
---

# Admin Database

## Operations

- **Generate migration**: `pnpm drizzle-kit generate`
- **Push to dev DB**: `pnpm drizzle-kit push`
- **Run migrations**: `pnpm db:migrate`
- **Seed data**: `pnpm db:seed`
- **Open Drizzle Studio**: `pnpm drizzle-kit studio`

## Schema Change Workflow

1. Modify the schema file in `src/db/schema/`
2. Generate migration: `pnpm drizzle-kit generate`
3. Review the generated SQL in `drizzle/` before applying
4. Push to dev: `pnpm drizzle-kit push`
5. Test the app, then commit both schema and migration files

## Safety Rules

- Never modify existing migration files — create a new one instead
- Never run `drizzle-kit push` directly on production — use the migration runner
- Audit log tables are append-only — never add `DELETE` or `TRUNCATE` operations against them
- When adding a column to the `users` table, also update the `UserProfile` type and any RBAC checks

## Seeding

```bash
# Seed roles and permissions (idempotent)
pnpm db:seed roles

# Seed test users (dev only)
pnpm db:seed users

# Full seed
pnpm db:seed
```

## Usage

```
/admin-database generate
/admin-database seed roles
/admin-database studio
```

## Arguments

`$ARGUMENTS` — Optional: `generate`, `push`, `migrate`, `seed [target]`, `studio`
