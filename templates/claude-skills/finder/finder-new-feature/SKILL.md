# Feature Development Workflow

## Overview
Step-by-step guide for adding new features to the Finder ecosystem monorepo. The key decision is whether the feature belongs in shared code (packages/shared) or is app-specific (apps/<app>).

## Decision Tree: Shared vs App-Specific

```
Is this feature used by 2+ apps?
├── YES → packages/shared
│   ├── Does it reference product tables? → Use product-key abstraction
│   ├── Does it need product-specific UI? → Shared component with config props
│   └── Is it purely utility code? → packages/shared/src/lib/
│
└── NO → apps/<app>
    ├── Product-specific logic → apps/<app>/src/lib/
    ├── Product-specific pages → apps/<app>/src/app/[locale]/
    └── Product-specific components → apps/<app>/src/components/
```

## Shared Feature Workflow

### Step 1: Plan the Feature
- Identify which apps will use it
- Determine if it touches product tables (needs product-key abstraction)
- Check if translations are needed (shared + app-specific keys)
- Check if admin UI is needed
- Check if permissions are needed

### Step 2: Implement in packages/shared
```bash
# Create your feature files
# packages/shared/src/components/my-feature/
# packages/shared/src/lib/my-feature.ts
# packages/shared/src/db/queries/my-feature-queries.ts
```

Rules:
- NEVER import product-specific tables directly
- Use `@/db/product-schema` re-exports
- Use `@/lib/product-config` for display values
- Handle FinderFinder case (no reviews, no offers, no favorites)

### Step 3: Add Translations
```bash
# Shared translation keys (used by all apps)
# Edit: packages/shared/messages/en.json
# Add keys under appropriate namespace

# Run translation check
node tools/translation-sync/check-translations.js

# Auto-fix missing locales
node tools/translation-sync/fix-translations.js
```

### Step 4: Wire Up in Each App
If the feature needs app-specific configuration:
```bash
# Add route/page in each app that uses the feature
# apps/<app>/src/app/[locale]/my-feature/page.tsx

# Update product-config.ts if needed
# apps/<app>/src/lib/product-config.ts
```

### Step 5: Test All Apps
```bash
# CRITICAL: shared changes must pass for ALL apps
pnpm turbo test
pnpm turbo build
pnpm turbo typecheck
```

### Step 6: Deploy
```bash
git checkout dev
git merge feature-branch
git push origin dev
# Verify ALL apps on dev
# Then merge to main
```

## App-Specific Feature Workflow

### Step 1: Implement
```bash
# Work only in the target app directory
# apps/<app>/src/...
```

### Step 2: Add Translations (if needed)
```bash
# App-specific keys go in apps/<app>/messages/
# Edit: apps/<app>/messages/en.json
```

### Step 3: Test
```bash
# Only need to test the affected app
pnpm turbo test --filter=<app>
pnpm turbo build --filter=<app>
```

### Step 4: Deploy
```bash
git push origin dev
# Verify the specific app on dev
# Merge to main
```

## Feature Checklist

Before submitting a PR, verify:

### Code Quality
- [ ] TypeScript compiles without errors (`pnpm turbo typecheck`)
- [ ] Lint passes (`pnpm turbo lint`)
- [ ] Tests pass (`pnpm turbo test` for shared, `--filter=<app>` for app-specific)
- [ ] Build succeeds (`pnpm turbo build`)

### Translations
- [ ] English keys added (en.json)
- [ ] German keys added (de.json) if you have translations
- [ ] Translation check passes (`node tools/translation-sync/check-translations.js`)
- [ ] Product-specific keys use correct namespace (machines.*, filaments.*, resins.*, finders.*)

### Product Key Abstraction (shared features only)
- [ ] No hardcoded product names in shared code
- [ ] Uses product-schema.ts re-exports for table access
- [ ] Uses product-config.ts for display values and routes
- [ ] Handles FinderFinder case (no reviews/offers/favorites)
- [ ] Feature flags added to product-config if feature is optional

### Admin UI (if applicable)
- [ ] Admin page added under apps/<app>/src/app/[locale]/admin/
- [ ] Permission key defined and checked
- [ ] Sidebar entry added to sidebar-config.ts
- [ ] Admin-only routes protected by layout.tsx

### Database (if applicable)
- [ ] Schema changes in appropriate location (shared vs app-specific)
- [ ] Migration generated: `pnpm turbo db:generate --filter=<app>`
- [ ] Seed data updated if needed
- [ ] Indexes added for frequently queried columns

### Testing
- [ ] Unit tests for utility functions
- [ ] Component tests for UI elements
- [ ] Integration tests for server actions/API routes
- [ ] Edge cases: empty data, unauthorized access, invalid input

## Common Patterns

### Adding a New Shared Page
1. Create page component in `packages/shared/src/components/`
2. Create route in each app: `apps/<app>/src/app/[locale]/my-page/page.tsx`
3. Each app's page.tsx imports the shared component and passes app-specific config

### Adding a New Admin Feature
1. Shared admin component in `packages/shared/src/components/admin/`
2. App-specific admin page in `apps/<app>/src/app/[locale]/admin/my-feature/`
3. Permission key in `apps/<app>/src/lib/product-config.ts`
4. Sidebar entry in `apps/<app>/src/app/[locale]/admin/sidebar-config.ts`

### Adding a New Database Table
1. If shared: add to `packages/shared/src/db/base-schema.ts`
2. If app-specific: add to `apps/<app>/src/db/schema.ts`
3. Generate migration: `pnpm turbo db:generate --filter=<app>`
4. Add query functions in appropriate queries/ directory
5. Add server actions if needed

### Adding a New API Route
1. Create route handler in `apps/<app>/src/app/api/my-route/route.ts`
2. API routes are always app-specific (not shared)
3. Protect with auth if needed: `const session = await auth();`
4. Protect cron routes with CRON_SECRET
