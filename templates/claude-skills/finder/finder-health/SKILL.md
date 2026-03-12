---
name: finder-health
description: Cross-app health dashboard. Checks database status, build health, deployment status, translation coverage, and schema consistency across all 4 Finder apps.
user_invocable: true
arguments:
  - name: focus
    description: "Focus area: all (default), db, build, deploy, translations, schema"
    required: false
---

# /finder-health — Cross-App Health Dashboard

Get a unified view of all 4 Finder apps' health status in one place.

## Usage
- `/finder-health` — Full health check across all apps
- `/finder-health db` — Database status only
- `/finder-health build` — Build status only
- `/finder-health deploy` — Deployment status (requires Railway MCP)
- `/finder-health translations` — Translation coverage
- `/finder-health schema` — Schema consistency

## Steps

### 1. Run Health Check Script
```bash
bash tools/health-dashboard/check-health.sh [focus]
```

### 2. Database Health (focus=db or all)
For each app (FF, FiF, MF, RF):
- Check if database file exists
- Check file size (proxy for whether tables exist)
- Check if migrations are up to date
- Report table counts

### 3. Build Health (focus=build or all)
Launch 4 parallel subagents:
- Each runs `pnpm turbo build --filter=<app>` and reports pass/fail
- Collect build times for performance comparison

### 4. Deployment Health (focus=deploy or all)
Use Railway MCP to check:
- Latest deployment status per app
- Active service health
- Recent deploy events

### 5. Translation Coverage (focus=translations or all)
For each app, for each of 10 locales:
- Count keys in en.json vs locale file
- Calculate coverage percentage
- Flag any locale below 90%

### 6. Schema Consistency (focus=schema or all)
Compare shared table definitions across all 4 apps:
- Parse schema.ts files for shared table names
- Flag any differences in column definitions

### 7. Generate Dashboard Output
Print a formatted table:

```
Cross-App Health Dashboard
═══════════════════════════════════════════════════════════
App              DB    Build  Deploy  i18n   Schema
───────────────────────────────────────────────────────────
FinderFinder     OK    OK     OK      98%    OK
FilamentFinder   OK    OK     OK      95%    OK
MachineFinder    OK    FAIL   OK      100%   OK
ResinFinder      OK    OK     OK      92%    WARN
───────────────────────────────────────────────────────────
```

### 8. Recommendations
If any check fails, suggest the relevant skill:
- DB issue → `/finder-database`
- Build fail → `/finder-debug`
- Deploy issue → `/finder-deploy`
- Translation gap → `/finder-translation`
- Schema drift → `/finder-sync-check`
