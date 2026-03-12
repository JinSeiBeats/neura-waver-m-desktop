---
name: dashboard-database
description: Database operations for dashboard apps. Schema changes, migrations, seeding.
user_invocable: true
---

# Dashboard Database

## Operations
- **Generate**: `pnpm turbo db:generate --filter={app}`
- **Push**: `pnpm turbo db:push --filter={app}`
- **Seed**: Create or update seed data
- **Schema changes**: Modify Drizzle schema, generate migration

## Safety
- Never modify existing migration files
- Shared tables must match across dashboards that share the same DB type

## Usage
```
/dashboard-database generate analytics
/dashboard-database seed status-page
```
