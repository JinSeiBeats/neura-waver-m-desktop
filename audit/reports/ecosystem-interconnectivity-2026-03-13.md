# Ecosystem Interconnectivity & Reusability Audit

**Generated:** 2026-03-13
**Scope:** All Master Weaver ecosystem repos (14 ecosystems, 25 repos, 41 @mw/* packages)
**Auditor:** Manual + automated analysis

---

## Executive Summary

The Master Weaver ecosystem has grown to **14 ecosystems** spanning **25 repos** with **41 shared @mw/* packages** and **51 assigned ports**. While the architecture is ambitious and the meta-repo orchestration is strong, the audit reveals significant version drift, phantom package consumers, low template sync adoption, and schema duplication that threaten long-term maintainability.

**Key Metrics:**
- Ecosystems: 14 (up from 10 in February)
- Repos: 25 (23 git submodules + 2 references)
- @mw/* packages: 37 in master (+ 4 in finderauth workspace, + 3 in devtools workspace)
- Package adoption: **6/37 with real consumers** (all affiliate-*); 31/37 have zero imports
- Phantom consumer declarations in ecosystem.json: ~120+
- Port assignments: 51 (zero conflicts)
- Template sync adoption: 5/15 repos (33%)
- Starter scores: Range from 0 to 100 (average ~40)

**Health Score: 4.8/10** — Strong architecture, but package strategy is aspirational not operational. Only the affiliate ecosystem has successfully adopted shared packages.

---

## Critical Findings

### ECO-ZOD-SPLIT — Zod v3/v4 Split

**Severity:** CRITICAL
**Impact:** Type incompatibility across package boundaries

```yaml
finding: ECO-ZOD-SPLIT
severity: critical
description: >
  Ecosystem is split between Zod v3.24 and v4.3.6. Packages built with v4
  schemas cannot be safely consumed by repos on v3.
affected:
  zod_v4:
    - finder (canonical: ^4.3.6)
    - finder-starter (^4.3.6)
  zod_v3:
    - etd (^3.24.0)
    - feedback (^3.24.0)
    - affiliate-manager (^3.24.0 via @mw/affiliate-actions)
  no_zod:
    - odyn (uses TypeScript types only)
    - devtools (Node.js backend)
risk: >
  @mw/affiliate-actions uses zod v3 for schema validation. If finder imports
  affiliate-actions (declared consumer), type inference will break.
recommendation: >
  Migrate ETD, feedback, and affiliate-manager to zod v4. Update
  @mw/affiliate-actions schemas to zod v4. Estimated effort: 2-3 days.
```

### ECO-DRIZZLE-DRIFT — Drizzle ORM Version Spread

**Severity:** CRITICAL
**Impact:** Schema migration incompatibilities, API differences

```yaml
finding: ECO-DRIZZLE-DRIFT
severity: critical
description: >
  Drizzle ORM versions span 0.36.0 to 0.45.1 — a 9-minor-version gap.
  The relational query API changed significantly between 0.36 and 0.43.
versions:
  "0.45.1": [finder, finder-starter, opensoftware]
  "0.44.2": [etd]
  "0.43.0": [affiliate-manager]
  "0.39.0": [feedback]
  "0.38.0": [dashboard, crowds]
  "0.36.0": [odyn]
canonical: "^0.45.1"
risk: >
  Shared packages (@mw/openmailer-db, @mw/affiliate-core) must work across
  all Drizzle versions. API differences in relational queries, aggregate
  functions, and type inference may cause subtle runtime errors.
recommendation: >
  Prioritize ODYN upgrade (0.36 → 0.45) as it's the furthest behind.
  Then feedback (0.39 → 0.45), ETD (0.44 → 0.45), affiliate (0.43 → 0.45).
  Estimated effort: 1-2 days per repo.
```

### ECO-PHANTOM-CONSUMERS — 31/37 Packages Have Zero Verified Consumers

**Severity:** CRITICAL
**Impact:** ecosystem.json is fiction; dependency graph is unreliable

```yaml
finding: ECO-PHANTOM-CONSUMERS
severity: critical
description: >
  Automated import scan across all 27 master-weaver-* repos reveals that
  only 6 of 37 packages in master-weaver-master/packages/ have any real
  consumers. The remaining 31 packages have zero verified imports anywhere.
  ecosystem.json contains ~120+ phantom consumer declarations.
verified_consumers:  # The ONLY packages with real file: links + source imports
  "@mw/affiliate-core":     { consumers: [affiliate-manager (27×), affiliate (13×)] }
  "@mw/affiliate-crawler":  { consumers: [affiliate-manager (7×), affiliate (6×)] }
  "@mw/affiliate-ui":       { consumers: [affiliate-manager (4×), affiliate (4×)] }
  "@mw/affiliate-networks": { consumers: [affiliate-manager (4×), affiliate (3×)] }
  "@mw/affiliate-actions":  { consumers: [affiliate-manager (3×), affiliate (2×)] }
  "@mw/tsconfig":           { consumers: [affiliate-manager (devDep), affiliate (devDep)] }
zero_consumer_packages:  # 31 packages with NO imports from master-weaver-master
  tier_1: ["openmailer-core", "openmailer-db", "openmailer-email", "openmailer-queue", "openaccounting", "auth-core"]
  tier_2: ["shared-lib", "ui-admin", "ui-base", "ui-seo", "ui-auth", "ui-consent", "ui-tracking", "ui-shared", "auth-nextauth", "config", "product-config", "worker-core", "devtools-manager", "test-utils", "feedback-core"]
  tier_3: ["ui", "ui-crowds", "ui-3d", "ui-fluent", "ui-material", "ui-swiss", "ui-layouts", "ui-generator", "ui-dev-tools", "design-context", "ui-dashboard", "ui-atoms"]
key_anomalies:
  scope_collision: >
    @mw/auth-core, @mw/finderauth-*, @mw/devtools-types live in their
    respective repos' workspaces, NOT in master-weaver-master. The @mw/
    scope is reused across independent repos (60+ distinct names).
  finder_phantom: >
    ecosystem.json declares finder as consumer of openmailer-*, openaccounting,
    affiliate-core, etc. In reality, finder has local copies of these schemas
    in its own packages/ dirs — it never imports from master-weaver-master.
  devtools_phantom: >
    @mw/devtools-manager in master-weaver-master is never imported by the
    devtools-manager repo. That repo uses its own workspace @mw/devtools-types.
impact: >
  The entire @mw/* package strategy is aspirational, not operational. Only the
  affiliate ecosystem has successfully adopted shared packages. All other
  "consumers" maintain local copies. This means package changes in
  master-weaver-master have zero propagation to the broader ecosystem.
recommendation: >
  1. Update ecosystem.json: mark all non-affiliate consumers as status=planned
  2. Add CI check: `mw audit --type consumer-verification`
  3. Prioritize Phase A for tier-1 packages (openmailer-*, tsconfig)
  4. Resolve @mw/ scope collision: centralize or use sub-scopes
```

---

## High Findings

### ECO-SYNC-GAP — Low Template Sync Adoption

**Severity:** HIGH

```yaml
finding: ECO-SYNC-GAP
severity: high
description: >
  Only 5/15 ecosystem repos have .claude-sync.json, meaning 67% of repos
  don't receive template updates from master-weaver-master.
synced:
  - dashboard-starter
  - feedback-starter
  - design-starter
  - finderauth
  - opensoftware-starter
not_synced:
  - finder-starter (flagship!)
  - ODYN-starter
  - crowds / crowds-starter
  - ersatzteildrucken / ersatzteildrucken-starter
  - admin-starter
  - affiliate-manager
  - roadmap-starter
  - finance
risk: >
  Template drift accumulates silently. Claude Code configs, hooks, and
  rules diverge across repos. Finder-starter (the flagship) missing
  sync is particularly concerning.
recommendation: >
  Add .claude-sync.json to finder-starter and ODYN-starter first (highest
  traffic repos). Then roll out to remaining repos. Effort: 30 min/repo.
```

### ECO-NEXTJS-SPLIT — Next.js 15 vs 16

**Severity:** HIGH

```yaml
finding: ECO-NEXTJS-SPLIT
severity: high
description: >
  Four repos still on Next.js 15 while the canonical target is ^16.1.6.
  Next.js 16 has significant middleware and caching changes.
repos_on_15:
  - odyn: "^15.3.0"
  - dashboard: "^15.1.0"
  - affiliate-manager: "^15.0.0"
  - crowds: "15.5.9"          # exact pin, not caret
repos_on_16:
  - finder, finder-starter, etd, admin, opensoftware: "^16.1.6"
  - design: "16.1.2"          # exact pin
  - feedback, finance, finderauth: "^16.0.0"
risk: >
  Shared components and auth packages must support both Next.js versions.
  The middleware API differences affect @mw/auth-nextauth behavior.
recommendation: >
  Upgrade ODYN and affiliate-manager to Next.js 16. ODYN upgrade blocked
  by firmware SDK compatibility — needs testing. Effort: 1-2 days each.
```

### ECO-STARTER-SCORES — Most Starters Below Threshold

**Severity:** HIGH

```yaml
finding: ECO-STARTER-SCORES
severity: high
description: >
  Starter repos are scored against a 45-point checklist. Most score poorly.
scores:
  finder-starter: 100
  design-starter: 100
  dashboard-starter: 82
  ODYN-starter: 78
  feedback-starter: 54
  admin-starter: 45
  affiliate-manager: 23
  roadmap-starter: 0
  finance: 0
  crowds-starter: 0
  etd-starter: 0
  opensoftware-starter: 0
  finderauth: 0
below_45: 7/13 starters score 0
risk: >
  Starters with score 0 are not ready for junior onboarding. They may lack
  setup scripts, seed data, env templates, or CI configuration.
recommendation: >
  Audit each 0-score starter against templates/starter-checklist.yaml.
  Prioritize affiliate-manager (just built, 35 → 60+ achievable) and
  ODYN-starter (78, close to graduation).
```

---

## Medium Findings

### ECO-SCHEMA-DUPLICATION — Replicated Table Definitions

**Severity:** MEDIUM

```yaml
finding: ECO-SCHEMA-DUPLICATION
severity: medium
description: >
  Drizzle schema tables are defined in multiple locations. The openmailer
  tables exist in @mw/openmailer-db AND in consuming repos' local schemas.
  Similarly, openaccounting tables are duplicated.
examples:
  openmailer_tables:
    canonical: "@mw/openmailer-db/src/schema"
    duplicated_in: ["finder/packages/openmailer-core", "etd/packages/openmailer", "crowds/packages/db"]
  openaccounting_tables:
    canonical: "@mw/openaccounting/src/schema"
    duplicated_in: ["finder/packages/openaccounting", "admin/packages/openaccounting"]
estimated_duplicated_tables: 22
risk: >
  Schema changes in canonical packages don't propagate to duplicated
  definitions. Migration scripts may create conflicting table structures.
recommendation: >
  Migrate repos to import tables from @mw/* packages instead of
  maintaining local copies. This is a Phase B adoption prerequisite.
```

### ECO-NO-API-CONTRACTS — Missing Shared API Types

**Severity:** MEDIUM

```yaml
finding: ECO-NO-API-CONTRACTS
severity: medium
description: >
  No @mw/* package defines shared API request/response types. Each repo
  defines its own API shapes, making cross-repo API calls type-unsafe.
affected_integrations:
  - "affiliate-manager ↔ finder (product sync)"
  - "crowds ↔ finder (crowd data)"
  - "roadmap ↔ all ecosystems (roadmap API)"
  - "devtools ↔ all ecosystems (browser pool)"
recommendation: >
  Create @mw/api-types package with shared Zod schemas for cross-repo
  API contracts. Start with the affiliate→finder sync API.
```

### ECO-PHASE-A-STALE — All Packages on file: References

**Severity:** MEDIUM

```yaml
finding: ECO-PHASE-A-STALE
severity: medium
description: >
  All @mw/* package consumption uses file: references pointing to local
  checkout of master-weaver-master. No package has been published to npm
  or GitHub Packages for production use.
impact: >
  - New developers must clone master-weaver-master alongside their target repo
  - CI/CD must handle the file: reference or fail
  - Version pinning is impossible (always uses latest local)
  - GitHub Actions publish workflow exists but is unused
plan_reference: "plans/phase-a-adoption-plan.md"
recommendation: >
  Execute Phase A adoption plan. Publish tier-1 packages first
  (@mw/tsconfig, @mw/openmailer-*), then tier-2 (@mw/config, @mw/auth-*).
```

### ECO-PACKAGE-DEAD-WEIGHT — 31/37 Packages Have Zero Consumers

**Severity:** HIGH (upgraded from medium)

```yaml
finding: ECO-PACKAGE-DEAD-WEIGHT
severity: high
description: >
  31 of 37 packages in master-weaver-master/packages/ have zero verified
  consumers anywhere in the ecosystem. Only the 5 affiliate-* packages
  and @mw/tsconfig (devDep only) are actually used.
zero_consumer_packages:
  tier_1: [openmailer-core, openmailer-db, openmailer-email, openmailer-queue, openaccounting, auth-core]
  tier_2: [shared-lib, ui-admin, ui-base, ui-seo, ui-auth, ui-consent, ui-tracking, ui-shared, auth-nextauth, config, product-config, worker-core, devtools-manager, test-utils, feedback-core]
  tier_3: [ui, ui-crowds, ui-3d, ui-fluent, ui-material, ui-swiss, ui-layouts, ui-generator, ui-dev-tools, design-context, ui-dashboard, ui-atoms]
why_zero: >
  Consuming repos (finder, etd, crowds, etc.) maintain LOCAL COPIES of
  schemas and utilities in their own packages/ directories. They never
  import from master-weaver-master. The @mw/* packages were built as
  canonical sources but Phase A adoption never completed.
recommendation: >
  1. Do NOT archive — these are the canonical definitions needed for Phase A
  2. Prioritize actual adoption: pick one repo (e.g., etd) and migrate its
     local openmailer copy to import from @mw/openmailer-*
  3. Track adoption progress per-package in ecosystem.json
  4. Consolidate the 12 ui-* packages into fewer, more useful bundles
```

---

## Package Consumption Matrix

```yaml
# Declared consumers (D) vs Verified consumers (V) vs Phantom (P)
# VERIFIED = has file: link in package.json AND source imports from @mw/*
# PHANTOM = declared in ecosystem.json but zero imports found
# Note: Repos like finder/etd/crowds have LOCAL COPIES of schemas,
#       they do NOT import from master-weaver-master packages.

tier_1:
  "@mw/openmailer-core":    { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/openmailer-db":      { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/openmailer-email":   { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/openmailer-queue":   { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/openaccounting":     { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/tsconfig":           { D: [finder, etd, crowds, odyn, dashboard], V: [affiliate-manager (devDep)], P: [finder, etd, crowds, odyn, dashboard] }

tier_2:
  "@mw/shared-lib":         { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/ui-admin":           { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-base":            { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/ui-seo":             { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-auth":            { D: [finder, etd, odyn, crowds], V: [], P: [finder, etd, odyn, crowds] }
  "@mw/ui-consent":         { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/ui-tracking":        { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-shared":          { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/auth-nextauth":      { D: [finder, etd, odyn, crowds], V: [], P: [finder, etd, odyn, crowds] }
  "@mw/config":             { D: [finder, etd, odyn, dashboard, crowds], V: [], P: [finder, etd, odyn, dashboard, crowds] }
  "@mw/product-config":     { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/worker-core":        { D: [feedback, finder, odyn, crowds], V: [], P: [feedback, finder, odyn, crowds] }
  "@mw/devtools-manager":   { D: [devtools, feedback, odyn, finder, crowds, dashboard], V: [], P: all }
  "@mw/test-utils":         { D: [finder, etd, odyn, dashboard, crowds, feedback], V: [], P: all }
  "@mw/feedback-core":      { D: [feedback, finder, odyn, crowds, dashboard], V: [], status: planned }
  "@mw/affiliate-core":     { D: [affiliate-manager, finder], V: [affiliate-manager (27×), affiliate (13×)], P: [finder] }
  "@mw/affiliate-networks": { D: [affiliate-manager], V: [affiliate-manager (4×), affiliate (3×)] }
  "@mw/affiliate-crawler":  { D: [affiliate-manager], V: [affiliate-manager (7×), affiliate (6×)] }
  "@mw/affiliate-actions":  { D: [affiliate-manager, finder], V: [affiliate-manager (3×), affiliate (2×)], P: [finder] }

tier_3:
  "@mw/ui":                 { D: [finder, etd, odyn], V: [], P: [finder, etd, odyn] }
  "@mw/ui-crowds":          { D: [crowds], V: [], P: [crowds] }
  "@mw/ui-3d":              { D: [finder, etd, odyn], V: [], P: [finder, etd, odyn] }
  "@mw/ui-fluent":          { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-material":        { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-swiss":           { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-layouts":         { D: [finder, etd, dashboard], V: [], P: [finder, etd, dashboard] }
  "@mw/ui-generator":       { D: [finder, etd], V: [], P: [finder, etd] }
  "@mw/ui-dev-tools":       { D: [finder, etd, odyn, dashboard, crowds], V: [], P: all }
  "@mw/design-context":     { D: [finder, etd, odyn, dashboard], V: [], P: all }
  "@mw/ui-dashboard":       { D: [dashboard], V: [], P: [dashboard] }
  "@mw/ui-atoms":           { D: [finder, etd, crowds], V: [], P: [finder, etd, crowds] }
  "@mw/affiliate-ui":       { D: [affiliate-manager, finder], V: [affiliate-manager (4×), affiliate (4×)], P: [finder] }

finderauth_packages:  # These live in finderauth repo workspace, NOT master-weaver-master
  "@mw/auth-core":            { D: [finderauth, finder, etd, odyn, crowds], V: [finderauth (workspace)], P: [finder, etd, odyn, crowds] }
  "@mw/finderauth-nextauth":  { D: [finderauth, finder, etd, odyn, crowds], V: [finderauth (workspace)], P: [finder, etd, odyn, crowds] }
  "@mw/finderauth-react":     { D: [finderauth, finder, etd, odyn, crowds], V: [finderauth (workspace)], P: [finder, etd, odyn, crowds] }
  "@mw/finderauth-admin-sdk": { D: [finderauth], V: [finderauth (workspace)] }

summary:
  total_packages: 37
  with_verified_consumers: 6    # All affiliate-* + tsconfig
  with_zero_consumers: 31
  phantom_declarations: "~120+"
  only_real_adoption: "affiliate ecosystem"
```

---

## Stack Consistency Matrix

```yaml
# Canonical versions vs actual per-repo
# ✓ = matches canonical, value = divergent version

dependency_versions:
  next:
    canonical: "^16.1.6"
    finder: ✓
    finder-starter: ✓
    odyn: "^15.3.0"          # CRITICAL
    etd: ✓
    feedback: "^16.0.0"
    dashboard: "^15.1.0"     # Behind
    affiliate: "^15.0.0"     # CRITICAL
    crowds: "15.5.9"         # Exact pin, not caret
    admin: ✓
    design: "16.1.2"         # Exact pin
    finance: "^16.0.0"
    finderauth: "^16.0.0"
    opensoftware: ✓

  drizzle-orm:
    canonical: "^0.45.1"
    finder: ✓
    odyn: "^0.36.0"          # CRITICAL: 9 minor versions behind
    etd: "^0.44.2"
    feedback: "^0.39.0"
    affiliate: "^0.43.0"
    dashboard: "^0.38.0"     # Also behind
    crowds: "^0.38.0"        # Also behind (NestJS API)
    opensoftware: ✓

  zod:
    canonical: "^4.3.6"
    finder: ✓
    etd: "^3.24.0"           # CRITICAL: major version behind
    feedback: "^3.24.0"
    affiliate: "^3.24.0"

  react:
    canonical: "^19.2.4"
    finder: ✓
    odyn: "^19.0.0"
    feedback: "^19.1.0"

  better-sqlite3:
    canonical: "^12.6.2"
    finder: ✓
    odyn: "^11.0.0"          # Major version behind
    etd: "^11.9.1"
    feedback: "^11.8.0"

  typescript:
    canonical: "^5.9.3"
    finder: ✓
    odyn: ✓
    etd: ✓
    feedback: "^5.8.0"
```

---

## Per-Ecosystem Scorecard

```yaml
# Score: 0-10 based on version alignment, sync adoption, starter readiness,
# package consumption, and CI/CD maturity

ecosystems:
  finder:
    score: 9
    strengths: [canonical versions, full package consumption, starter score 100, CI/CD]
    gaps: [no .claude-sync.json on starter]

  odyn:
    score: 5
    strengths: [good starter score 78, Claude configs]
    gaps: [Next.js 15, Drizzle 0.36, no sync, limited package consumption]

  dashboard:
    score: 5
    strengths: [sync adopted, starter score 82, multiple templates]
    gaps: [Next.js 15.1, Drizzle 0.38, low package consumption verification]

  crowds:
    score: 5
    strengths: [full stack, openmailer integration, recent security audit]
    gaps: [Next.js 15.5 exact pin, Drizzle 0.38, no sync, starter score 0, complex dual-repo setup]

  etd:
    score: 6
    strengths: [full package consumption, openmailer, recent audit]
    gaps: [Drizzle 0.44 drift, Zod v3, starter score 0, no sync]

  admin:
    score: 5
    strengths: [clean starter template]
    gaps: [starter score 45, no sync, limited packages]

  affiliate-manager:
    score: 5
    strengths: [comprehensive @mw packages (5 dedicated), test suite added]
    gaps: [Next.js 15, Zod v3, next-intl v3, starter score 23, no sync]

  feedback:
    score: 4
    strengths: [sync adopted]
    gaps: [Drizzle 0.39, Zod v3, Next.js ~16.0, React 19.1, TS 5.8]

  design:
    score: 7
    strengths: [sync adopted, starter score 100, rich app portfolio (6 apps)]
    gaps: [Tailwind v3 (not v4), limited @mw consumption]

  devtools:
    score: 5
    strengths: [unique architecture, standalone Node.js]
    gaps: [no starter pair, phantom consumer declarations, not a Next.js app]

  roadmap:
    score: 4
    strengths: [ambitious multi-fork architecture]
    gaps: [starter score 0, no sync, complex setup, no tests]

  finance:
    score: 3
    strengths: [clean rebuild as starter-style]
    gaps: [starter score 0, no sync, no tests, no packages]

  finderauth:
    score: 6
    strengths: [sync adopted, adapter pattern, dedicated packages (4)]
    gaps: [starter score 0, no consumers besides self]

  opensoftware:
    score: 4
    strengths: [sync adopted, 4 apps]
    gaps: [starter score 0, no @mw consumption, early stage]

  admin-marketing:
    score: 3
    strengths: [registered in ecosystem]
    gaps: [brand new, no tests, no packages, no sync]

average_score: 5.1
```

---

## Actionable Recommendations

### Priority 1 — Package Adoption Reality Check (effort: 3 days)

1. **Update ecosystem.json** — Remove or mark as `status: planned` all 120+ phantom consumer declarations
2. **Resolve @mw/ scope collision** — Decide whether finderauth/devtools packages belong in master-weaver-master or use sub-scopes
3. **Pilot real adoption with ETD** — Migrate ETD's local openmailer copy to import from @mw/openmailer-*. This proves the Phase A workflow end-to-end.

### Priority 2 — Version Alignment (effort: 1 week)

4. **Upgrade ODYN to Next.js 16 + Drizzle 0.45** — Largest version gap, blocks shared package compatibility
5. **Migrate ETD + feedback + affiliate to Zod v4** — Blocks cross-package type safety
6. **Upgrade affiliate-manager, dashboard, crowds to Next.js 16** — Dashboard/crowds also on 15, affiliate on ^15.0.0
7. **Upgrade dashboard + crowds to Drizzle 0.45** — Both on 0.38, 7 versions behind

### Priority 3 — Template Sync Rollout (effort: 2-3 days)

8. **Add .claude-sync.json to finder-starter** — Flagship repo, highest impact
9. **Add .claude-sync.json to ODYN-starter** — Second most active repo
10. **Roll out sync to remaining 8 repos** — 30 min each

### Priority 4 — Starter Quality (effort: 2 weeks)

11. **Score all starters against checklist** — Identify specific gaps for each 0-score starter
12. **Add tests to affiliate-manager, roadmap, finance** — Test coverage is the fastest quality win
13. **Create setup.sh scripts** — Many starters lack automated setup

### Priority 5 — Package Consolidation (effort: 1 week)

14. **Consolidate 12 ui-* packages** — Too granular; merge into 2-3 bundles (ui-core, ui-theme, ui-components)
15. **Publish tier-1 packages** — Start with @mw/tsconfig and @mw/openmailer-* after ETD pilot proves the workflow
16. **Create @mw/api-types** — Shared Zod schemas for cross-repo API contracts

---

## Appendix: Port Registry Status

```
Total assigned: 51 ports
Conflicts: 0
Utilization by ecosystem:
  finder:     8/50 ports (16%)
  devtools:   3/10 ports (30%)
  system:     2/10 ports (20%)
  crowds:     6/10 ports (60%)
  etd:        4/10 ports (40%)
  admin:      1/10 ports (10%)
  affiliate:  2/10 ports (20%)
  design:     7/10 ports (70%)
  odyn:       3/10 ports (30%)
  feedback:   2/10 ports (20%)
  dashboard:  1/10 ports (10%)
  roadmap:   11/100 ports (11%)
  finance:    2/10 ports (20%)
  finderauth: 1/10 ports (10%)
  opensoftware: 4/20 ports (20%)
  admin-marketing: 1/10 ports (10%)
```
