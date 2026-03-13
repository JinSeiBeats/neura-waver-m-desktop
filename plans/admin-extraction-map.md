# Admin Domain Extraction Map

> **Status: IMPLEMENTED** — Phase A complete (2026-03-13)
> Coordinated with parallel Prompt 1 (OpenSoftware) and Prompt 2 (FinderAuth).

## Audit Summary

### Admin-Starter Inventory
- **135+ routes** across 18 modules
- **90+ DB tables** in a single schema.ts (3743 lines)
- **68 permission keys** across 15 groups
- **10 toggleable modules** (2 enabled, 8 disabled)
- **8 core (always-on) modules**

### Finder App Admin Panels
- **Filament**: 27 sections (unique: scrapers, image pipeline, manufacturer verification)
- **Resin**: 27 sections (no scrapers/image pipeline)
- **Machine**: 27 sections (same as resin)
- **Finder (meta)**: 31 sections (unique: auth, community admin, legal, networks, paid ads, sales leaderboard, expanded devtools 13→15)

---

## Extraction Categories

### A. MOVED TO opensoftware-starter (Prompt 1 handles)

| Module | Routes | DB Tables | Toggle Key |
|--------|--------|-----------|------------|
| Email | 1 (parameterized) | 5 (emailAccounts, emailThreads, emailMessages, emailReadStatus, emailAttachments) | Core (no toggle) |
| Accounting | 20 | 9 (acctCustomers, acctSuppliers, acctInvoices, acctInvoiceItems, acctTransactions, acctMatches, acctKonten, acctBookingEntries, acctDocuments) | `accounting` |
| Legal | 10 | 11 (legalProjects, legalRiskAnalyses, legalDocuments, legalDocumentVersions, legalTemplates, legalReviewRequests, legalReviewComments, legalExternalReviewers, legalMessages, legalMonitoringSources, legalMonitoringAlerts, legalAuditLog) | `legal` |
| SEO | 8 | 3 (seoAudits, seoPagespeedResults, semrushSnapshots) | `analytics` (shared) |
| Analytics | 7 | 3 (seoRankSnapshots, seoCompetitors, seoCompetitorRanks) | `analytics` (shared) |
| **Totals** | **46 routes** | **31 tables** | |

**Action**: Remove these modules from admin-starter. Disabled modules show "Available in OpenSoftware" message.

---

### B. STAYS IN admin-starter (Core)

| Module | Routes | DB Tables | Toggle | Reason |
|--------|--------|-----------|--------|--------|
| Dashboard | 1 | — | Core | Entry point for all admin |
| Users | 3 | 8 (users, accounts, sessions, verificationTokens, userClasses, userClassPermissions, userClassAssignments, adminPermissions) | Core | Fundamental RBAC |
| Security | 10 | 3 (securityEvents, featureFlags, railwayDeployEvents) | Core | Required for all deployments |
| Settings | 2 | 1 (siteSettings) | Core | Global configuration |
| Moderation | 1 | 1 (reports) | Core | Content governance |
| Feedback | 1 | 1 (notifications) | Core | User feedback loop |
| Consent/GDPR | 2 | — | `consent` | Legal compliance |
| Finders | 1 | 4 (finderApps, finderRequests, finderRequestVotes, crossAppEvents, userFinderStats) | `finders` | Ecosystem management |
| Community | 1 | 18 (posts, comments, votes, follows, groups, etc.) | `community` | Tightly coupled to user system |
| DevTools | 18 | 5 (aiUsageLog, devFlowWebhookEvents, railwayDeployEvents, featureFlags, siteSettings) | Core | Required for admin operations |
| Content | 1 | — | Core | Static/legal pages |
| Auth | 2 | — | Core | Auth configuration |
| **Totals** | **43 routes** | **41 tables** | | |

---

### C. DECISION: Fork vs. Keep as Module

#### 1. Marketing & Design — EXTRACT to `master-weaver-admin-marketing`

**Verdict: EXTRACT** (14 routes, own schema, 5 DB tables, loosely coupled)

| Section | Routes |
|---------|--------|
| Design hub | 1 |
| Design/branding | 1 |
| Design/pages + editor | 3 |
| Design/library | 1 |
| Design/experiments | 2 |
| Design/improve (AI) | 1 |
| Banners + placements | 4 |
| Media library | 1 |
| **Total** | **14** |

DB Tables: `adBanners`, `bannerTracking`, `bannerPageConfig`, `bannerSlotAssignments`, `mediaFiles`

**Reasoning**: 14 routes with its own schema. Design system, banner A/B testing, and media library are independent concerns. Loosely coupled to core admin (only shares user auth).

#### 2. Campaigns & Automation — EXTRACT to `master-weaver-admin-marketing`

**Verdict: MERGE into admin-marketing** (10 routes, 7 DB tables)

| Section | Routes |
|---------|--------|
| Campaigns | 4 |
| Automation/lead-scoring | 1 |
| Automation/workflows | 3 |
| Automation/segments | 1 |
| **Total** | **10** |

DB Tables: `automationWorkflows`, `workflowExecutions`, `leadScoreRules`, `leadScores`, `leadScoreHistory`, `userSegments`

**Reasoning**: Campaigns + automation are natural companions to marketing/design. Together they form a 24-route marketing suite with 12 DB tables.

#### 3. Paid Ads — EXTRACT to `master-weaver-admin-marketing`

**Verdict: MERGE into admin-marketing** (6 routes, 10+ DB tables)

| Section | Routes |
|---------|--------|
| Paid Ads dashboard | 1 |
| Campaigns | 3 |
| Tracking | 1 |
| Payments | 1 |
| **Total** | **6** |

DB Tables: `paidAdsAccounts`, `paidAdsIntegrations`, `paidAdsCampaigns`, `paidAdsAdGroups`, `paidAdsAds`, `paidAdsConversions`, `paidAdsConversionEvents`, `paidAdsKeywords`, `paidAdsPlacement`

**Reasoning**: Paid ads naturally belongs with marketing. Combined, admin-marketing gets 30 routes, 22+ DB tables — a substantial standalone app.

#### 4. Partnerships & Sales — KEEP as toggleable module in admin-starter

**Verdict: KEEP** (16 routes, 12 DB tables, tightly coupled to affiliate ecosystem)

**Reasoning**: Partnerships module is deeply integrated with the affiliate ecosystem and finder apps. It references `shopSources`, `affiliatePartners`, `impactDeals` — all tied to the finder product pipeline. Extracting would create circular dependencies. The `partnerships` toggle already works. Sales dashboard/leaderboard are lightweight views over partnership data.

#### 5. Community — KEEP as toggleable module

**Verdict: KEEP** (1 admin route, 18 DB tables, core user dependency)

**Reasoning**: Community is deeply coupled to users (follows, badges, points, notifications). The gamification system (pointTransactions, badges, userBadges) spans the entire app. Extraction would fracture user identity.

#### 6. DevTools — KEEP as core module

**Verdict: KEEP** (18 routes, 5 tables, needed for all deployments)

**Reasoning**: DevTools is diagnostic tooling required by every admin deployment. AI usage, dev flow, railway integration, feature flags — all operational. No reason to extract.

---

## Final Extraction Plan

### Repos After Extraction

| Repo | Routes | DB Tables | Status |
|------|--------|-----------|--------|
| **admin-starter** (slimmed) | ~59 | ~59 | Existing, modified |
| **opensoftware-starter** | ~46 | ~31 | New (Prompt 1) |
| **admin-marketing** | ~30 | ~22 | **New** |

### admin-marketing Module Composition

```
master-weaver-admin-marketing/
  apps/admin-marketing/
    src/app/[locale]/admin/
      design/           # 9 routes (branding, pages, library, experiments, improve)
      banners/          # 4 routes (list, new, edit, placements)
      media/            # 1 route
      campaigns/        # 4 routes (list, new, detail, metrics)
      automation/       # 4 routes (hub, lead-scoring, workflows, segments)
      paid-ads/         # 6 routes (dashboard, campaigns, tracking, payments)
    src/db/
      schema.ts         # 22+ tables (banners, media, campaigns, automation, paid ads)
    src/actions/
      design-actions.ts
      banner-actions.ts
      campaign-actions.ts
      automation-actions.ts
      paid-ads-actions.ts
```

### Port Assignments

| Repo | Port Range |
|------|------------|
| Admin Marketing | 4190-4199 |

### modules.config.ts After Extraction

```typescript
export const ENABLED_MODULES = {
  community: true,
  finders: false,
  partnerships: false,   // Stays — toggle for sales/affiliate
  consent: true,
  // REMOVED: accounting → OpenSoftware
  // REMOVED: legal → OpenSoftware
  // REMOVED: campaigns → admin-marketing
  // REMOVED: paidAds → admin-marketing
  // REMOVED: analytics → OpenSoftware
  // REMOVED: marketing → admin-marketing
} as const;
```

---

## Cross-Reference: Finder Apps vs Admin-Starter

### Features in Finder Apps NOT in Admin-Starter

| Feature | Finder App | Recommendation |
|---------|------------|----------------|
| Scrapers management | filament_finder | Stays in finder (domain-specific) |
| Image Pipeline (6-step) | filament_finder | Stays in finder (domain-specific) |
| Manufacturer verification | filament_finder | Stays in finder (domain-specific) |
| Setup MFA page | finder_finder | Add to admin-starter as core |
| Product CRUD (filaments/resins/machines) | all finders | Stays in finders (product-key specific) |

### Features in Admin-Starter NOT in Any Finder

| Feature | Recommendation |
|---------|----------------|
| Accounting (20 routes) | Moving to OpenSoftware |
| Full Legal suite | Moving to OpenSoftware |
| Agent Prompt editor | Keep in admin-starter DevTools |

### Shared Features (present in both)

All core modules (users, security, settings, moderation, feedback, consent, devtools, design, banners, campaigns, partnerships, SEO, analytics, email) exist in both admin-starter and finder apps. The finder apps are downstream consumers that were scaffolded from admin-starter templates.

---

## Implementation Status

### Completed (Prompt 3 — this session)

1. **modules.config.ts created** for all 4 finder apps (filament, resin, machine, finder_finder)
   - 11 toggleable modules with `@extracted` annotations
   - `EXTRACTED_MODULE_INFO` map for "Available in X" messages
   - `isModuleEnabled()` function for runtime filtering
2. **sidebar-config.ts updated** in all 4 finder apps
   - Migrated from hardcoded `SIDEBAR_CONFIG` to `ALL_SIDEBAR_ENTRIES` + filter pattern
   - Each entry tagged with `module?: ModuleName` for toggle-based filtering
   - Normalized devtools paths (resin/machine had inconsistent bug-hunt/dev-flow paths)
   - Preserved all domain-specific items (filaments/resins/machines, scrapers, image-pipeline, auth, finders)
3. **admin-starter modules.config.ts updated** with extraction annotations + `EXTRACTED_MODULE_INFO`
4. **ecosystem.json updated** — `admin-marketing` ecosystem registered (port 4190-4199)

### In Progress (Prompt 1 — parallel session)
- OpenSoftware turborepo scaffold (4 apps: OpenMailer, OpenAccounting, OpenLawyer, OpenSEO)
- Extracting code from admin-starter into opensoftware apps

### In Progress (Prompt 2 — parallel session)
- FinderAuth infrastructure (auth-core, auth-nextauth, auth-react, auth-admin)
- Adapter pattern with Logto primary, Keycloak secondary, credentials fallback

### Remaining (post-integration)
1. Create `admin-marketing` repo scaffold (Next.js 16, same stack as admin-starter)
2. Extract marketing/campaigns/paid-ads routes + schema from admin-starter to admin-marketing
3. Clean up DB schema in admin-starter — move extracted tables to separate files
4. Add Setup MFA to admin-starter core (currently only in finder_finder)
5. Create templates in master-weaver-master for opensoftware, finderauth, admin-marketing
6. Add git submodules for new repos

## Files Changed

### filament_finder
- `src/modules.config.ts` — **NEW** (module toggle system)
- `src/app/[locale]/admin/sidebar-config.ts` — **REWRITTEN** (module filtering)

### resin_finder
- `src/modules.config.ts` — **NEW** (module toggle system)
- `src/app/[locale]/admin/sidebar-config.ts` — **REWRITTEN** (module filtering)

### machine_finder
- `src/modules.config.ts` — **NEW** (module toggle system)
- `src/app/[locale]/admin/sidebar-config.ts` — **REWRITTEN** (module filtering)

### finder_finder
- `src/modules.config.ts` — **NEW** (module toggle system)
- `src/app/[locale]/admin/sidebar-config.ts` — **REWRITTEN** (module filtering, preserved auth/community/legal/paid-ads/networks entries)

### master-weaver-admin-starter
- `apps/admin/src/modules.config.ts` — **UPDATED** (added extraction annotations + EXTRACTED_MODULE_INFO)

### master-weaver-master
- `ecosystem.json` — **UPDATED** (added admin-marketing ecosystem + port range)
- `plans/admin-extraction-map.md` — **THIS FILE**
