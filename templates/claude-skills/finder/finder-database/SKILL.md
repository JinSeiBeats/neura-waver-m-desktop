# Database Operations

## Overview
Each Finder app has its own SQLite database. There is no cross-app querying. Shared table definitions live in packages/shared, while product-specific tables are defined per-app. Drizzle ORM is used for schema definition, migrations, and queries.

## Database Architecture

### Per-App Databases
| App | DB File Name | Railway Volume Path |
|-----|-------------|-------------------|
| FinderFinder | finderfinder.db | /app/data/finderfinder.db |
| FilamentFinder | filamenthub.db | /app/data/filamenthub.db |
| MachineFinder | machinefinder.db | /app/data/machinefinder.db |
| ResinFinder | resinhub.db | /app/data/resinhub.db |

Each app sets `DATABASE_URL` to its DB file path. Local development uses a local SQLite file; Railway uses a persistent volume at `/app/data`.

### Schema File Locations

```
packages/shared/src/db/
  ├── base-schema.ts        # Shared table definitions (users, posts, etc.)
  ├── queries/              # Shared query functions
  │   ├── user-queries.ts
  │   ├── post-queries.ts
  │   ├── collection-queries.ts
  │   └── ...
  └── index.ts              # DB client setup

apps/<app>/src/db/
  ├── schema.ts             # All tables (imports base + adds product tables)
  ├── product-schema.ts     # Re-exports product tables as generic names
  ├── queries/              # App-specific query functions
  │   ├── product-queries.ts
  │   └── ...
  └── index.ts              # App DB client
```

## Shared Tables
These tables exist in ALL 4 apps with identical definitions:

- **users** — User accounts (id, name, email, role, image, etc.)
- **accounts** — OAuth accounts linked to users
- **sessions** — Active user sessions
- **verificationTokens** — Email verification tokens
- **posts** — Community posts
- **comments** — Comments on posts
- **votes** — Upvotes/downvotes on posts and comments
- **collections** — User-created collections
- **collectionItems** — Items within collections
- **collectionFavorites** — Users who favorited a collection
- **userClasses** — Dynamic permission groups
- **userClassPermissions** — Permissions assigned to user classes
- **userClassAssignments** — Users assigned to user classes
- **emailContacts** — Contact/newsletter emails
- **partnerOutreach** — Partner outreach tracking
- **railwayDeployEvents** — Railway deployment webhook events
- **scraperLogs** — Scraper execution logs

## App-Specific Tables

### FinderFinder
- **finderApps** — name, slug, url, description, category, status, logoUrl, screenshotUrl

### FilamentFinder
- **filaments** — name, slug, manufacturer, filamentType, diameter, material, colors, etc.
- **filamentReviews** — User reviews of filaments
- **filamentOffers** — Price/availability from shops
- **filamentFavorites** — User favorites
- **shopSources** — Shop configuration for scraping

### MachineFinder
- **machines** — name, slug, manufacturer, type, buildVolume, technology, etc.
- **machineReviews** — User reviews of machines
- **machineOffers** — Price/availability from shops
- **machineFavorites** — User favorites
- **shopSources** — Shop configuration for scraping

### ResinFinder
- **resins** — name, slug, manufacturer, resinType, viscosity, wavelength, etc.
- **resinReviews** — User reviews of resins
- **resinOffers** — Price/availability from shops
- **resinFavorites** — User favorites
- **shopSources** — Shop configuration for scraping

## Migration Workflow

### Generate a Migration
After changing schema files:
```bash
# For a specific app
pnpm turbo db:generate --filter=<app>

# Example: MachineFinder
pnpm turbo db:generate --filter=machine-finder
```

This creates a SQL migration file in `apps/<app>/drizzle/` with a timestamp prefix.

### Apply Migrations
Migrations are applied automatically on container startup via `start.sh`:
```bash
# start.sh runs:
npx drizzle-kit migrate
```

For local development, migrations are also auto-applied on dev server start.

### Push Schema (Development Only)
For quick iteration without generating migration files:
```bash
pnpm turbo db:push --filter=<app>
```

WARNING: `db:push` should NOT be used in production. Always use proper migrations.

## Seeding

### Development Seeding
```bash
# Run dev seed script
pnpm turbo db:seed --filter=<app>
```
Uses `drizzle/seed.ts` which creates sample data for local development.

### Production Seeding
`ensure-seed.cjs` runs on every container start (idempotent):
- Creates admin user if none exists
- Requires `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` env vars
- Does NOT create fake/sample data

## Query Patterns

### Shared Queries
```typescript
// packages/shared/src/db/queries/user-queries.ts
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getUserById(id: string) {
  return db.query.users.findFirst({ where: eq(users.id, id) });
}
```

### Product Queries (App-Specific)
```typescript
// apps/<app>/src/db/queries/product-queries.ts
import { db } from "@/db";
import { products } from "@/db/product-schema";
import { eq } from "drizzle-orm";

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({ where: eq(products.slug, slug) });
}
```

## Backup and Recovery

### Manual Backup
```bash
# Run backup script
bash tools/db-tools/db-backup.sh
```

### Railway Volume Backup
Railway volumes persist across deploys but NOT across service deletion. For critical data:
1. Use Railway's volume snapshot feature
2. Or download the DB file via Railway CLI: `railway run cat /app/data/<dbname>.db > backup.db`

## Best Practices
1. **Never cross-query between apps** -- Each app has its own isolated database
2. **Always use Drizzle relations** -- Define relations in schema.ts for type-safe joins
3. **Add indexes for query performance** -- Especially on slug, userId, createdAt columns
4. **Use transactions for multi-table writes** -- `db.transaction(async (tx) => { ... })`
5. **Handle FK cascades carefully** -- Use `onDelete: "cascade"` where parent deletion should cascade
6. **Test migrations on dev first** -- Never push untested migrations to production
7. **Keep ensure-seed.cjs idempotent** -- It runs on every container start
8. **Use `eq()`, `and()`, `or()`, `like()`** from drizzle-orm for type-safe queries
