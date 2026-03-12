---
name: new-finder
description: Scaffold a new Finder app from template. Creates app directory, configures database, translations, Docker, and Railway integration.
user_invocable: true
arguments:
  - name: name
    description: "Name of the new finder (e.g., 'laser' for LaserFinder)"
    required: true
  - name: color
    description: "Brand hex color (e.g., '#ef4444')"
    required: false
  - name: port
    description: "Dev server port (default: auto-assign next available)"
    required: false
---

# /new-finder — Scaffold a New Finder App

Creates a complete new Finder app from the existing template, ready for customization.

## Usage
- `/new-finder laser` — Create LaserFinder with auto-assigned port and color
- `/new-finder laser --color=#ef4444 --port=3004` — With specific settings

## Prerequisites
- Working monorepo setup (run `/finder-doctor` if unsure)
- Understanding of the product-key abstraction system

## Steps

### 1. Gather Information
Ask the user for (if not provided):
- **Product name** (singular): e.g., "laser" → LaserFinder
- **Product entity**: What does it catalog? (e.g., "laser cutters", "3D scanners")
- **Brand color**: Hex color for the app
- **Port**: Dev server port (suggest next available: 3004, 3005, etc.)
- **Domain**: e.g., laserfinder.org
- **Product fields**: Key fields for the product table (name, manufacturer, price, etc.)

### 2. Run Scaffolding Script
```bash
bash scripts/new-finder.sh <name> [--color=<hex>] [--port=<port>]
```

### 3. Customize Product Schema
Edit `apps/<name>-finder/src/db/schema.ts`:
- Define the product table with appropriate columns
- Add review, offer, and favorite tables if needed
- Create product-schema.ts re-export

### 4. Configure Product Config
Edit `apps/<name>-finder/src/lib/product-config.ts`:
- Set all ProductConfig fields
- Define feature flags (hasReviews, hasOffers, hasProductFavorites)
- Configure routes, labels, and admin settings

### 5. Set Up Translations
- Copy en.json from machine-finder as template
- Update product-specific translation keys
- Run `/finder-translation` to propagate to all 10 locales

### 6. Initialize Database
```bash
bash scripts/db-init.sh --filter=<name>-finder
```

### 7. Verify
1. `pnpm turbo build --filter=<package-name>` — Must build cleanly
2. `pnpm turbo dev --filter=<package-name>` — Must start on configured port
3. `pnpm turbo typecheck --filter=<package-name>` — Must pass type checks

### 8. Register in Documentation
Update CLAUDE.md app table, database rules, and deployment docs.

## Post-Scaffold Checklist
- [ ] Product schema defined with all needed columns
- [ ] Product config fully populated
- [ ] Translations for all 10 locales
- [ ] Seed data created
- [ ] Dockerfile builds successfully
- [ ] App starts and renders home page
- [ ] Admin panel accessible
- [ ] Railway service configured (if deploying)
