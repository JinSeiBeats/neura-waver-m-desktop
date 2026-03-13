# Affiliate Finder Migration Guide

Migration plan for transitioning finder repos from duplicated partnership code to `@mw/affiliate-*` shared packages.

## Migration Order

1. **finder_finder** (most complete partnership implementation)
2. **filament_finder**
3. **resin_finder**
4. **machine_finder**

## Pre-Migration Checklist

- [ ] All `@mw/affiliate-*` packages build successfully
- [ ] Affiliate-manager starter runs end-to-end (discover -> extract -> approve -> sync)
- [ ] Schema tables match between finder's existing tables and `@mw/affiliate-core`
- [ ] Finder repo has a git tag before migration starts (e.g., `pre-affiliate-migration`)

## Step-by-Step Migration (per finder repo)

### Step 1: Add Dependencies

```bash
# In finder repo root
pnpm add @mw/affiliate-core@file:../master-weaver-master/packages/affiliate-core
pnpm add @mw/affiliate-actions@file:../master-weaver-master/packages/affiliate-actions
pnpm add @mw/affiliate-ui@file:../master-weaver-master/packages/affiliate-ui
```

### Step 2: Replace Schema Imports

**Before (duplicated):**
```typescript
// src/db/schema.ts
export const affiliatePartners = sqliteTable("affiliate_partners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  // ... 20+ columns duplicated across 4 repos
});
```

**After (shared):**
```typescript
// src/db/schema.ts
export {
  affiliatePartners,
  partnerSiteAssignments,
  partnerEmailTemplates,
  partnerOutreach,
  partnerActivityLog,
  affiliateNetworks,
  affiliateProducts,
  impactDeals,
  impactPromoCodes,
  impactAds,
  campaigns,
  campaignAdGroups,
  campaignMetrics,
  clickTracking,
  promotions,
  campaignTemplates,
  performanceAlerts,
} from "@mw/affiliate-core";

// Keep finder-specific tables here (products, reviews, etc.)
```

### Step 3: Replace Query Imports

**Before:**
```typescript
// src/db/queries/partnerships.ts
import { affiliatePartners } from "../schema";
export async function getPartners(db, options) { ... }
```

**After:**
```typescript
// src/db/queries/partnerships.ts
// DELETE THIS FILE -- use @mw/affiliate-core directly
export {
  getPartners,
  getPartnerById,
  createPartner,
  updatePartner,
  deletePartner,
  getPartnersByStatus,
  getPartnershipDashboardStats,
  getEmailTemplates,
  createEmailTemplate,
  getOutreachByPartner,
  createOutreach,
} from "@mw/affiliate-core";
```

### Step 4: Replace Server Actions

**Before:**
```typescript
// src/actions/partnership-actions.ts
"use server";
import { db } from "@/db";
import { affiliatePartners } from "@/db/schema";
// ... 200+ lines of duplicated action code
```

**After:**
```typescript
// src/actions/partnership-actions.ts
"use server";
import { db } from "@/db";
import {
  createPartnershipActions,
  createSiteAssignmentActions,
  createOutreachActions,
} from "@mw/affiliate-actions";

const config = { db, siteKeys: ["filament"] }; // or ["resin"], ["machine"]

export const partnerActions = createPartnershipActions(config);
export const siteActions = createSiteAssignmentActions(config);
export const outreachActions = createOutreachActions(config);
```

### Step 5: Replace Admin UI Components

**Before:**
```typescript
// src/app/[locale]/admin/partnerships/page.tsx
// 500+ lines of hand-built partnership admin UI
```

**After:**
```typescript
import {
  PartnerListClient,
  PartnershipsDashboard,
  PipelineView,
  PartnerForm,
  OutreachComposer,
  PromotionCalendar,
  AlertList,
} from "@mw/affiliate-ui";
```

### Step 6: Verify & Clean Up

```bash
# Run type checks
pnpm tsc --noEmit

# Run tests
pnpm test

# Verify the admin partnership pages still work
pnpm dev
# Navigate to /admin/partnerships and test all operations

# Remove old files
rm -rf src/db/queries/partnerships.ts
rm -rf src/db/queries/impact.ts
rm -rf src/db/queries/affiliate-networks.ts
```

### Step 7: Update Relations

If the finder repo uses Drizzle relations, re-export from `@mw/affiliate-core`:

```typescript
// src/db/relations.ts
export { partnerRelations, campaignRelations } from "@mw/affiliate-core";

// Add cross-package relations (finder products <-> affiliate products)
export const finderProductRelations = relations(products, ({ one }) => ({
  affiliateProduct: one(affiliateProducts, {
    fields: [products.affiliateProductId],
    references: [affiliateProducts.id],
  }),
}));
```

## Files to Delete After Migration

Per finder repo, these files become redundant:

| File Pattern | Replacement |
|---|---|
| `src/db/schema.ts` (partnership tables only) | `@mw/affiliate-core` schema |
| `src/db/queries/partnerships.ts` | `@mw/affiliate-core` queries |
| `src/db/queries/impact.ts` | `@mw/affiliate-core` queries |
| `src/db/queries/affiliate-networks.ts` | `@mw/affiliate-core` queries |
| `src/db/queries/affiliate-products.ts` | `@mw/affiliate-core` queries |
| `src/db/queries/campaigns.ts` | `@mw/affiliate-core` queries |
| `src/actions/partnership-*.ts` (bulk of it) | `@mw/affiliate-actions` factories |
| `src/app/[locale]/admin/partnerships/` components | `@mw/affiliate-ui` components |

## Estimated Effort

| Repo | Effort | Notes |
|---|---|---|
| finder_finder | Large (2-3 sessions) | Most complete, reference migration |
| filament_finder | Medium (1-2 sessions) | Copy pattern from finder_finder |
| resin_finder | Medium (1-2 sessions) | Same pattern |
| machine_finder | Medium (1-2 sessions) | Same pattern |

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Schema column mismatch | `@mw/affiliate-core` schema matches original finder schema exactly |
| Drizzle version mismatch | All repos use Drizzle ORM 0.33+ |
| Import path breaks | Use re-export barrel files during transition |
| Runtime behavior change | Run existing tests before and after |

## Sync Decision

After migration, each finder repo can either:

**Option A: Keep local DB (recommended initially)**
- Continue using own DB for partnership data
- No dependency on affiliate-manager running
- Migrate to Option B later when affiliate-manager is proven

**Option B: Affiliate-manager as source of truth**
- Partnership data managed centrally
- Finder repos receive data via sync layer
- Requires affiliate-manager crawler-worker running
- Better for cross-site partner management
