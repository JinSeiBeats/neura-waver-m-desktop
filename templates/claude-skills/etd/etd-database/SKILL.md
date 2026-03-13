---
name: etd-database
description: Database operations for ETD (Ersatzteildrucken). Drizzle schema changes, migrations, and seeding for the marketplace database.
user_invocable: true
---

# ETD Database

## Operations

- **Generate migration**: `pnpm drizzle-kit generate`
- **Push to dev**: `pnpm drizzle-kit push`
- **Run migrations**: `pnpm db:migrate`
- **Seed**: `pnpm db:seed`
- **Studio**: `pnpm drizzle-kit studio`

## Schema Notes

Key tables and their constraints:

| Table | Notes |
|-------|-------|
| `listings` | `status` is a string — only valid values from `ORDER_STATES` |
| `orders` | `priceCents` is `integer` — never `real` or `text` |
| `model_files` | `storagePath` uses opaque ID, not original filename |
| `print_parameters` | `layerHeightMm` is `real`, temperatures are `integer` |

## Schema Change Workflow

1. Edit the schema in `src/db/schema/`
2. `pnpm drizzle-kit generate` — review the SQL
3. `pnpm drizzle-kit push` on dev
4. Test order flow and listing creation
5. Commit schema + migration together

## Safety

- `priceCents` columns must use `integer` type — never `real`
- `status` columns must use string constants from `src/lib/order-states.ts`
- Never truncate `orders` or `audit_logs` tables
- Listings table changes require verifying the `draft → listed` transition guard still works

## Seeding

```bash
# Seed materials and print parameter presets
pnpm db:seed materials

# Seed test listings and users
pnpm db:seed demo

# Full seed
pnpm db:seed
```

## Arguments

`$ARGUMENTS` — Optional: `generate`, `push`, `migrate`, `seed [target]`, `studio`
