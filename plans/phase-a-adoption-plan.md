# @mw/* Phase A Adoption Rollout Plan

**Date:** 2026-03-13
**Goal:** Systematic adoption of `@mw/*` shared packages across ecosystem repos via `file:` references

---

## Current State

| Metric | Value |
|--------|-------|
| Total @mw/* packages | 37 |
| Packages with `dist/` (build-ready) | 7 (affiliate-actions, affiliate-crawler, affiliate-ui, devtools-manager, ui, ui-consent, ui-seo) |
| Packages with tsup build config | ~15 (auth-nextauth, product-config, test-utils, ui-base, worker-core, affiliate-core, affiliate-networks + above 7) |
| Packages consumed via `file:` refs | 1 (devtools-manager only) |
| Source-first packages (no build step) | ~20 (config, shared-lib, tsconfig, most UI packages) |

---

## Strategy

### Phase A-1: Build Infrastructure (prerequisite)

Every package needs a working `npm run build` before it can be consumed via `file:` refs.

**Already build-ready (have tsup + dist/):** 7 packages
**Need tsup added:** ~15 packages (source-first)
**Skip (no code/types-only):** `@mw/tsconfig` (JSON only)

Priority order for adding builds:
1. **Tier 1** (highest consumer count): openmailer-core, openmailer-db, openmailer-email, openmailer-queue, openaccounting
2. **Tier 2** (cross-ecosystem): shared-lib, config, ui-shared, ui-auth, ui-tracking, auth-nextauth
3. **Tier 3** (ecosystem-specific): ui-fluent, ui-material, ui-swiss, ui-layouts, ui-generator, ui-3d, ui-atoms, ui-admin, ui-crowds, ui-dashboard, ui-dev-tools, design-context

**Build config template:**
```json
{
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "@mw/tsconfig": "file:../tsconfig"
  }
}
```

```ts
// tsconfig.json
{ "extends": "@mw/tsconfig/library.json" }
```

### Phase A-2: Reference Installation (per ecosystem)

Each consuming repo adds `file:` references to its package.json(s).

**Reference format:**
```json
{
  "dependencies": {
    "@mw/ui-base": "file:../master-weaver-master/packages/ui-base"
  }
}
```

---

## Per-Ecosystem Rollout

### Wave 1: finder-starter (reference implementation)

**Already has:** Internal `@finder/*` packages that overlap with `@mw/*`
**Strategy:** Add `@mw/*` alongside existing packages, gradually migrate imports

| @mw/* Package | Replaces | Files to Update |
|---------------|----------|-----------------|
| `@mw/ui-base` | `@finder/ui` components | ~20 component imports |
| `@mw/ui-seo` | `@finder/seo` | ~8 JSON-LD imports |
| `@mw/ui-auth` | `@finder/auth-ui` | ~5 auth component imports |
| `@mw/ui-consent` | `@finder/consent` | ~3 consent imports |
| `@mw/ui-tracking` | `@finder/tracking` | ~4 tracking imports |
| `@mw/auth-nextauth` | `@finder/auth` | ~6 auth config imports |
| `@mw/product-config` | `@finder/config` (partial) | ~12 config imports |
| `@mw/test-utils` | `@finder/test-utils` | ~15 test files |
| `@mw/config` | `@finder/config` (partial) | ~8 shared config imports |

**Steps:**
1. Add all `file:` references to root `package.json`
2. Create `@mw/*` → `@finder/*` adapter layer (re-exports) for gradual migration
3. Update turbo.json to build `@mw/*` packages
4. Migrate one app at a time (start with filament-finder)
5. Remove `@finder/*` duplicates once all apps use `@mw/*`

**Estimated effort:** 4-6 hours
**Risk:** Medium (many import paths to update)

### Wave 2: ETD (ersatzteildrucken)

**Already has:** Direct imports from local packages
**Strategy:** Direct replacement (no adapter layer needed, single app)

| @mw/* Package | Status |
|---------------|--------|
| `@mw/openmailer-core` | Replace local openmailer-core |
| `@mw/openmailer-db` | Replace local openmailer-db |
| `@mw/openmailer-email` | Replace local openmailer-email |
| `@mw/openmailer-queue` | Replace local openmailer-queue |
| `@mw/openaccounting` | Replace local openaccounting |
| `@mw/ui-base` | New addition |
| `@mw/ui-seo` | New addition |
| `@mw/auth-nextauth` | New addition |

**Prerequisite:** Zod v4 migration (see zod-v4-migration-guide.md)
**Estimated effort:** 2-3 hours (after Zod migration)

### Wave 3: crowds-starter

| @mw/* Package | Status |
|---------------|--------|
| `@mw/openmailer-core` | Replace local |
| `@mw/ui-base` | New addition |
| `@mw/ui-crowds` | Already extracted |
| `@mw/ui-auth` | New addition |
| `@mw/auth-nextauth` | New addition |

**Estimated effort:** 2-3 hours

### Wave 4: ODYN-starter

| @mw/* Package | Status |
|---------------|--------|
| `@mw/ui-auth` | New addition |
| `@mw/auth-nextauth` | New addition |
| `@mw/ui-dev-tools` | New addition |
| `@mw/design-context` | New addition |

**Estimated effort:** 1-2 hours (fewer packages, no OpenMailer)

### Wave 5: dashboard-starter

| @mw/* Package | Status |
|---------------|--------|
| `@mw/ui-base` | New addition |
| `@mw/ui-dashboard` | Already extracted |
| `@mw/config` | New addition |
| `@mw/test-utils` | New addition |

**Estimated effort:** 1-2 hours

### Wave 6: feedback-starter, affiliate-manager, design-starter

These are smaller/newer repos and can adopt during their next feature cycle.

**Estimated effort:** 1 hour each

---

## Verification Checklist (per repo)

- [ ] All `file:` references resolve correctly (`pnpm install` succeeds)
- [ ] `pnpm turbo build` passes (all packages build)
- [ ] `pnpm turbo typecheck` passes (no type errors from @mw/* imports)
- [ ] `pnpm turbo test` passes (no broken imports in tests)
- [ ] No duplicate package installations (check `node_modules/@mw/` exists)
- [ ] Hot reload works in dev mode (`tsup --watch`)

## Risk Mitigation

1. **Git tag before migration:** `git tag pre-mw-adoption-{ecosystem}` in each repo
2. **Adapter layer:** For finder (Wave 1), create re-export adapters to avoid big-bang migration
3. **Incremental:** Migrate one app/package at a time, verify before moving to next
4. **Rollback plan:** Revert `file:` refs and restore local packages if builds break

## Phase B Preview

Once Phase A is stable across all ecosystems:
1. Set up GitHub Packages (or npm) registry
2. Configure `changesets` for version management
3. Add CI publish workflow (`mw publish`)
4. Update consuming repos from `file:` to `@mw/X@^1.0.0`

---

## Timeline

| Wave | Ecosystem | Prerequisite | Estimated Effort |
|------|-----------|-------------|-----------------|
| 0 | Build infrastructure (tsup for all packages) | None | 3-4 hours |
| 1 | finder-starter | Wave 0 | 4-6 hours |
| 2 | ETD | Wave 0 + Zod v4 | 2-3 hours |
| 3 | crowds-starter | Wave 0 | 2-3 hours |
| 4 | ODYN-starter | Wave 0 | 1-2 hours |
| 5 | dashboard-starter | Wave 0 | 1-2 hours |
| 6 | feedback + affiliate + design | Wave 0 | 3 hours |
| **Total** | | | **~18-23 hours** |
