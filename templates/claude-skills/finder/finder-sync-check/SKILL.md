# Cross-App Consistency Checker

## Overview
Verify consistency across all 4 Finder apps. The ecosystem shares ~70% of code via packages/shared; this skill helps detect drift, missing features, and configuration mismatches.

## Quick Consistency Check
Run these commands to get a full ecosystem health report:

```bash
# 1. Build all apps (catches compile errors from shared changes)
pnpm turbo build

# 2. Test all apps
pnpm turbo test

# 3. Type check all apps
pnpm turbo typecheck

# 4. Validate translations
node tools/translation-sync/check-translations.js

# 5. Check cross-app translation consistency
node tools/translation-sync/check-cross-translations.js
```

## Product Config Comparison
Compare `src/lib/product-config.ts` across all 4 apps to ensure they export the same interface shape:

```bash
# List all product-config files
find apps/*/src/lib/product-config.ts -type f

# Check exported keys match across apps
for app in finder-finder filament-finder machine-finder resin-finder; do
  echo "=== $app ==="
  grep -E "export (const|function)" apps/$app/src/lib/product-config.ts
done
```

Key fields to verify in each app's product-config.ts:
- `productName` — singular name (e.g., "Machine", "Filament", "Resin", "Finder App")
- `productNamePlural` — plural name
- `productSlug` — URL slug for product pages
- `productRoute` — base route path
- `seoBasePath` — SEO-friendly path
- `permissionKey` — e.g., "management.machines", "management.finders"
- `hasReviews` — true for all except FinderFinder
- `hasOffers` — true for all except FinderFinder
- `hasManufacturerRole` — true for all except FinderFinder

## Schema Drift Detection
Compare database schemas across apps to find drift:

```bash
# Compare shared table definitions
for app in finder-finder filament-finder machine-finder resin-finder; do
  echo "=== $app: tables ==="
  grep "export const " apps/$app/src/db/schema.ts | sort
done
```

Shared tables that MUST be identical across apps:
- users, accounts, sessions, verificationTokens
- posts, comments, votes
- collections, collectionItems, collectionFavorites
- userClasses, userClassPermissions, userClassAssignments
- emailContacts, partnerOutreach
- railwayDeployEvents

App-specific tables (expected to differ):
- Product table: machines, filaments, resins, finderApps
- productReviews (absent in FinderFinder)
- productOffers (absent in FinderFinder)
- productFavorites (absent in FinderFinder)
- shopSources (absent in FinderFinder)

## Translation Validation
```bash
# Check that all shared translation keys exist in all locales
node tools/translation-sync/check-translations.js

# Check cross-app consistency (app-specific keys follow conventions)
node tools/translation-sync/check-cross-translations.js

# Auto-fix missing translations (generates placeholders)
node tools/translation-sync/fix-translations.js
```

## Railway Health Check
Verify all services are running:

```bash
# Check health endpoints for all production apps
for domain in finderfinder.org filamentfinder.org machinefinder.org resinfinder.org; do
  echo "=== $domain ==="
  curl -s "https://www.$domain/api/health" | head -5
done

# Check dev environment health
for app in finder-finder filament-finder machine-finder resin-finder; do
  echo "=== $app (dev) ==="
  curl -s "https://$app-dev.up.railway.app/api/health" | head -5
done
```

## Feature Matrix
Track which features exist in which apps:

| Feature | FinderFinder | FilamentFinder | MachineFinder | ResinFinder |
|---------|-------------|----------------|---------------|-------------|
| Product catalog | Yes | Yes | Yes | Yes |
| Product reviews | No | Yes | Yes | Yes |
| Product offers | No | Yes | Yes | Yes |
| Product favorites | No | Yes | Yes | Yes |
| Collections | Yes | Yes | Yes | Yes |
| Collection favorites | Yes | Yes | Yes | Yes |
| Community posts | Yes | Yes | Yes | Yes |
| Admin panel | Yes | Yes | Yes | Yes |
| Manufacturer role | No | Yes | Yes | Yes |
| Shop sources | No | Yes | Yes | Yes |
| Scrapers | No | Yes | Yes | Yes |
| Lighthouse audits | Yes | Yes | Yes | Yes |
| Railway monitoring | Yes | Yes | Yes | Yes |

## Dependency Sync
Check that shared dependency versions match:

```bash
# Compare key dependency versions across apps
for app in finder-finder filament-finder machine-finder resin-finder; do
  echo "=== $app ==="
  jq '.dependencies | to_entries[] | select(.key | test("next|drizzle|next-auth")) | "\(.key): \(.value)"' apps/$app/package.json -r
done
```

## Reporting
After running all checks, compile a report noting:
1. Build failures (which app, which error)
2. Test failures (which app, which test)
3. Schema drift (which tables differ unexpectedly)
4. Missing translations (which keys, which locales)
5. Health check failures (which services are down)
6. Dependency version mismatches
