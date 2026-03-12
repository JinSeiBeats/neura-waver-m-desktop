# Version Alignment Report

**Generated:** 2026-03-12
**Scope:** All Master Weaver ecosystem repos

---

## Version Matrix

Legend:
- Repos with monorepo structure show the **app-level** versions (where dependencies actually live)
- `--` = dependency not used in that repo
- Values in **bold** indicate divergence from the canonical target

### Core Framework Dependencies

| Dependency | Canonical | filament_finder | machine_finder | resin_finder | finder_finder | finder-starter (apps) | ODYN (apps) | ETD (app) | feedback-app | devtools-mgr |
|---|---|---|---|---|---|---|---|---|---|---|
| next | ^16.1.6 | ^16.1.6 | ^16.1.6 | ^16.1.6 | ^16.1.6 | ^16.1.6 | **^15.3.0** | ^16.1.6 | **^16.0.0** | -- |
| react | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | **^19.0.0** | ^19.2.4 | **^19.1.0** | -- |
| react-dom | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | ^19.2.4 | **^19.0.0** | ^19.2.4 | **^19.1.0** | -- |
| typescript | ^5.9.3 | ^5.9.3 | ^5.9.3 | ^5.9.3 | ^5.9.3 | ^5.9.3 | ^5.9.3 | ^5.9.3 | **^5.8.0** | ^5.9.3 |
| tailwindcss | ^4.2.1 | ^4.2.1 | ^4.2.1 | ^4.2.1 | ^4.2.1 | ^4.2.1 | ^4.2.1 | ^4.2.1 | -- | -- |
| postcss | ^8.5.8 | ^8.5.8 | ^8.5.8 | ^8.5.8 | ^8.5.8 | ^8.5.8 | ^8.5.8 | ^8.5.8 | -- | -- |

### Database & ORM

| Dependency | Canonical | filament_finder | machine_finder | resin_finder | finder_finder | finder-starter (apps) | ODYN (@odyn/db) | ETD (app) | feedback-app | devtools-mgr |
|---|---|---|---|---|---|---|---|---|---|---|
| drizzle-orm | ^0.45.1 | ^0.45.1 | ^0.45.1 | ^0.45.1 | ^0.45.1 | ^0.45.1 | **^0.36.0** | **^0.44.2** | **^0.39.0** | -- |
| drizzle-kit | ^0.31.9 | ^0.31.9 | ^0.31.9 | ^0.31.9 | ^0.31.9 | ^0.31.9 | **^0.30.0** | **^0.31.1** | **^0.30.0** | -- |
| better-sqlite3 | ^12.6.2 | ^12.6.2 | ^12.6.2 | ^12.6.2 | ^12.6.2 | ^12.6.2 | **^11.0.0** | **^11.9.1** | **^11.8.0** | -- |

### Schema & State

| Dependency | Canonical | filament_finder | machine_finder | resin_finder | finder_finder | finder-starter (apps) | ODYN (apps) | ETD (app) | feedback-app | feedback-worker |
|---|---|---|---|---|---|---|---|---|---|---|
| zod | ^4.3.6 | ^4.3.6 | ^4.3.6 | ^4.3.6 | ^4.3.6 | ^4.3.6 | -- | **^3.24.0** | **^3.24.0** | **^3.24.0** |
| zustand | ^5.0.11 | ^5.0.11 | ^5.0.11 | ^5.0.11 | ^5.0.11 | ^5.0.11 | -- | **^5.0.5** | -- | -- |

### Auth & i18n

| Dependency | Canonical | filament_finder | machine_finder | resin_finder | finder_finder | finder-starter (apps) | ODYN (apps) | ETD (app) | feedback-app |
|---|---|---|---|---|---|---|---|---|---|
| next-auth | ^5.0.0-beta.30 | ^5.0.0-beta.30 | ^5.0.0-beta.30 | ^5.0.0-beta.30 | ^5.0.0-beta.30 | ^5.0.0-beta.30 | -- | **^5.0.0-beta.25** | -- |
| next-intl | ^4.8.3 | ^4.8.3 | ^4.8.3 | ^4.8.3 | ^4.8.3 | ^4.8.3 | -- | ^4.8.3 | -- |
| lucide-react | ^0.576.0 | ^0.576.0 | ^0.576.0 | ^0.576.0 | ^0.576.0 | ^0.576.0 | -- | ^0.576.0 | -- |

### Dev Tooling

| Dependency | Canonical | filament_finder | machine_finder | resin_finder | finder_finder | finder-starter (root) | ODYN (root) | ETD (root) | feedback (root) | devtools-mgr |
|---|---|---|---|---|---|---|---|---|---|---|
| eslint | ^9.39.3 | ^9.39.3 | ^9.39.3 | ^9.39.3 | ^9.39.3 | -- | -- | -- | -- | -- |
| prettier | ^3.5.0 | -- | -- | -- | -- | ^3.5.0 | ^3.5.0 | ^3.5.0 | -- | -- |
| vitest | ^3.2.4 | ^3.2.4 | ^3.2.4 | ^3.2.4 | ^3.2.4 | ^3.2.4 | **^3.0.0** | ^3.2.4 | -- | -- |
| turbo | ^2.5.0 | -- | -- | -- | -- | ^2.5.0 | ^2.5.0 | ^2.5.0 | ^2.5.0 | -- |

---

## Repos Behind Target

### ODYN-starter (CRITICAL - 8 skews)

The ODYN ecosystem has the most version skew of any repo, across all major dependency categories:

| Dependency | Current | Target | Severity |
|---|---|---|---|
| next | ^15.3.0 | ^16.1.6 | **CRITICAL** - major version behind |
| react | ^19.0.0 | ^19.2.4 | MEDIUM - minor behind |
| react-dom | ^19.0.0 | ^19.2.4 | MEDIUM - minor behind |
| drizzle-orm | ^0.36.0 | ^0.45.1 | **HIGH** - 9 minor versions behind |
| drizzle-kit | ^0.30.0 | ^0.31.9 | MEDIUM |
| better-sqlite3 | ^11.0.0 | ^12.6.2 | **HIGH** - major version behind |
| vitest | ^3.0.0 | ^3.2.4 | LOW - minor behind |
| @types/node | ^22.0.0 | ^25.3.0 | LOW - types only |

### feedback-starter (HIGH - 7 skews)

| Dependency | Current | Target | Severity |
|---|---|---|---|
| next | ^16.0.0 | ^16.1.6 | LOW - minor behind |
| react | ^19.1.0 | ^19.2.4 | LOW - minor behind |
| react-dom | ^19.1.0 | ^19.2.4 | LOW - minor behind |
| typescript | ^5.8.0 | ^5.9.3 | MEDIUM - minor behind |
| drizzle-orm | ^0.39.0 | ^0.45.1 | **HIGH** - 6 minor versions behind |
| drizzle-kit | ^0.30.0 | ^0.31.9 | MEDIUM |
| better-sqlite3 | ^11.8.0 | ^12.6.2 | **HIGH** - major version behind |
| zod | ^3.24.0 | ^4.3.6 | **CRITICAL** - major version behind |

### ETD / ersatzteildrucken (MEDIUM - 6 skews)

| Dependency | Current | Target | Severity |
|---|---|---|---|
| drizzle-orm | ^0.44.2 | ^0.45.1 | LOW - minor behind |
| drizzle-kit | ^0.31.1 | ^0.31.9 | LOW - patch behind |
| better-sqlite3 | ^11.9.1 | ^12.6.2 | **HIGH** - major version behind |
| zod | ^3.24.0 | ^4.3.6 | **CRITICAL** - major version behind |
| zustand | ^5.0.5 | ^5.0.11 | LOW - patch behind |
| next-auth | ^5.0.0-beta.25 | ^5.0.0-beta.30 | MEDIUM - beta iterations behind |

### Standalone Repos (filament/machine/resin/finder_finder)

These legacy standalone repos are **fully aligned** with canonical versions. They mirror the finder-starter monorepo apps exactly.

---

## Zod v3 vs v4 - Major Version Split

This is the most impactful divergence in the ecosystem. Zod v4 is a breaking change with different API surface.

| Repo | Zod Version | Status |
|---|---|---|
| filament_finder | ^4.3.6 | Current |
| machine_finder | ^4.3.6 | Current |
| resin_finder | ^4.3.6 | Current |
| finder_finder | ^4.3.6 | Current |
| finder-starter (all apps) | ^4.3.6 | Current |
| ETD (ersatzteildrucken app) | **^3.24.0** | Behind |
| feedback-app | **^3.24.0** | Behind |
| feedback-worker | **^3.24.0** | Behind |
| @feedback/config | **^3.24.0** | Behind |

**Impact:** Zod v4 has breaking schema API changes. Repos on v3 cannot share schemas with repos on v4 without compatibility shims.

---

## Priority Fixes

### P0 - Critical (do first)

1. **ODYN: Upgrade Next.js 15 to 16** - Major version gap. This blocks shared component extraction and SSR consistency across ecosystems. Requires React 19.2.x as well.

2. **Zod v3 to v4 migration** in ETD, feedback-starter, and feedback-config. This blocks cross-ecosystem schema sharing via `@mw/*` packages.

### P1 - High

3. **ODYN: Upgrade drizzle-orm 0.36 to 0.45** - 9 minor versions behind. Schema APIs have changed significantly. Must coordinate with `@odyn/db` package.

4. **better-sqlite3 v11 to v12** across ODYN, ETD, and feedback-starter. Native addon major version; requires rebuild.

5. **feedback-starter: Upgrade drizzle-orm 0.39 to 0.45** - 6 minor versions behind.

### P2 - Medium

6. **feedback-starter: Bump typescript ^5.8 to ^5.9** - May expose new type errors.

7. **ETD: Bump next-auth beta.25 to beta.30** - 5 beta iterations behind; check changelog for breaking changes.

8. **ETD: Bump zustand 5.0.5 to 5.0.11** - Minor/patch; low risk.

### P3 - Low

9. **feedback-starter: Bump next ^16.0.0 to ^16.1.6, react/react-dom ^19.1.0 to ^19.2.4** - Minor bumps, low risk.

10. **ODYN: Bump vitest ^3.0.0 to ^3.2.4** - Test runner minor bump.

---

## Recommended Upgrade Order

For each repo that needs updating, the recommended sequence is:

1. **typescript** first (catches type issues early)
2. **react + react-dom** (peer dependency for everything)
3. **next** (depends on react)
4. **drizzle-orm + drizzle-kit + better-sqlite3** (database layer together)
5. **zod** (schema layer - most breaking, do last)
6. **All other deps** (zustand, next-auth, vitest, etc.)

---

## Version Manifest

The canonical version manifest is maintained at:
`packages/config/versions.json`

This file is consumed by `mw upgrade` and `mw audit` to detect version skew automatically.
