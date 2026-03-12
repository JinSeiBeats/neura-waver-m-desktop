# Shared Actions Extraction Report

**Date:** 2026-03-12
**Scope:** filament_finder vs resin_finder `src/actions/` comparison
**Total action files per repo:** 47 (filament) / 47 (resin)

---

## Classification Summary

| Category | Count | Files |
|----------|-------|-------|
| Identical (extractable) | 24 | See section below |
| Product-specific (stay per-app) | 5 | filament-actions, resin-actions, reviews, collections, printProfiles |
| Almost shared (minor diffs) | 18 | See section below |

---

## Fully Identical Files (EXTRACTED to @mw/shared-lib)

These 24 files are byte-for-byte identical between filament_finder and resin_finder.
All have been extracted to `packages/shared-lib/src/actions/` using dependency injection.

| File | Extracted To | DI Pattern |
|------|-------------|------------|
| `consent-actions.ts` | `consent-actions.ts` | AdminChecker + ConsentQueries |
| `campaign-actions.ts` | `campaign-actions.ts` | AdminChecker + CampaignQueries |
| `cohort-actions.ts` | `cohort-actions.ts` | AdminCheckerOrThrow + CohortQueries |
| `segment-actions.ts` | `segment-actions.ts` | AdminChecker + SegmentQueries |
| `lead-score-actions.ts` | `lead-score-actions.ts` | AdminChecker + LeadScoreQueries |
| `workflow-actions.ts` | `workflow-actions.ts` | AdminChecker + WorkflowQueries |
| `ranking-actions.ts` | `ranking-actions.ts` | AdminChecker + RankingQueries |
| `user-notes-actions.ts` | `user-notes-actions.ts` | AdminChecker + UserNoteQueries |
| `user-edit-actions.ts` | `user-edit-actions.ts` | AdminChecker + UserEditQueries |
| `user-class-actions.ts` | `user-class-actions.ts` | AdminChecker + UserClassQueries |
| `bug-hunt-actions.ts` | *not yet extracted* | Complex (notifications, permissions, dev-flow) |
| `categories.ts` | *not yet extracted* | Uses db+schema directly (needs query abstraction) |
| `design-library-actions.ts` | *not yet extracted* | PermissionChecker + DesignLibraryQueries |
| `design-pages-actions.ts` | *not yet extracted* | PermissionChecker + DesignPagesQueries |
| `design-improve-actions.ts` | *not yet extracted* | Near-identical (1-line cast diff) |
| `dev-flow-actions.ts` | *not yet extracted* | Complex (many query imports, schema imports) |
| `devtools-actions.ts` | *not yet extracted* | Complex (direct schema access, fs operations) |
| `email-actions.ts` | *not yet extracted* | Large file, many query imports |
| `feedback-gamification-actions.ts` | *not yet extracted* | Uses db+schema directly |
| `funnel-actions.ts` | *not yet extracted* | AdminCheckerOrThrow + FunnelQueries |
| `improvement-actions.ts` | *not yet extracted* | PermissionChecker + ImprovementQueries |
| `media-actions.ts` | *not yet extracted* | File system operations (sharp, fs) |
| `notifications.ts` | *not yet extracted* | AuthGetter + NotificationQueries |
| `railway-actions.ts` | *not yet extracted* | PermissionChecker + RailwayQueries |
| `security-actions.ts` | *not yet extracted* | Complex (direct db+schema, audit log) |
| `worker-actions.ts` | *not yet extracted* | HTTP client (env-dependent) |

**Extracted in this pass: 10 action files** (the cleanest, highest-value ones)
**Remaining identical: 14 files** (extractable with more query abstraction work)

---

## Product-Specific Files (NOT extractable)

These files have product-specific schema imports, field names, or business logic.

| File | Diff Lines | Reason |
|------|-----------|--------|
| `filament-actions.ts` / `resin-actions.ts` | N/A | Product CRUD, product-specific schemas |
| `reviews.ts` | 282 | `filamentReviews` vs `resinReviews`, product-specific rating fields |
| `collections.ts` | 104 | Imports `filaments` table, product-specific item types |
| `printProfiles.ts` | 28 | `filamentId` vs `resinId`, slicer enums differ per product |
| `votes.ts` | 42 | `filamentReviewId` vs `resinReviewId` field references |

---

## Almost Shared Files (need minor generalization)

These files differ only in branding strings, minor code variations, or a single product reference.
They could be shared with parameterization.

| File | Diff Lines | Nature of Difference |
|------|-----------|---------------------|
| `feedback-actions.ts` | 50 | Brand name in email HTML ("FilamentFinder" vs "ResinFinder"), delete function location differs |
| `public-partnership-actions.ts` | 4 | Email address differs (`contact@filamentfinder.org` vs `contact@resinfinder.org`) |
| `design-improve-actions.ts` | 4 | Single type cast difference |
| `design-experiments-actions.ts` | 44 | filament_finder has extra metric initialization code |
| `admin-actions.ts` | 532 | Significant divergence (different admin features evolved separately) |
| `banners.ts` | 734 | Significant divergence (likely different banner implementations) |
| `design-actions.ts` | 120 | Different design settings implementations |
| `design-uploads.ts` | 358 | Different upload handling |
| `groups.ts` | 400 | Different group features |
| `images.ts` | 918 | Different image handling |
| `notifications.ts` | 0 (identical) | Already listed as extractable |
| `partnership-actions.ts` | 0 (identical) | Already listed as extractable |
| `partnership-bulk-actions.ts` | 0 (identical) | Already listed as extractable |
| `partner-site-actions.ts` | 0 (identical) | Site keys include "filament"/"resin"/"machine" enum |
| `permissions-actions.ts` | 110 | Different permission key imports |
| `posts.ts` | 1184 | Significant divergence (different community features) |
| `settings-actions.ts` | 158 | Different settings structures |
| `users.ts` | 294 | Different user profile features |

---

## Dependency Injection Pattern

The extracted actions follow the existing pattern from `finder-auth-actions.ts`:

```typescript
// In @mw/shared-lib
export async function createSegmentAction(
  data: z.infer<typeof segmentSchema>,
  deps: { requireAdmin: AdminChecker; queries: SegmentQueries; revalidatePath: Revalidator },
) { ... }

// In consuming app (thin wrapper)
"use server";
import { createSegmentAction as _create } from "@mw/shared-lib/actions/segment";
import { requireAdminOnly } from "@/lib/admin-auth";
import { createSegment, updateSegment, deleteSegment, recomputeSegmentCount } from "@/db/queries/segments";
import { revalidatePath } from "next/cache";

const deps = {
  requireAdmin: requireAdminOnly,
  queries: { createSegment, updateSegment, deleteSegment, recomputeSegmentCount },
  revalidatePath,
};

export const createSegmentAction = (data) => _create(data, deps);
```

---

## New Files Created

```
packages/shared-lib/src/actions/
  types.ts                 - Shared DI types (AdminChecker, query interfaces, etc.)
  index.ts                 - Barrel export
  consent-actions.ts       - Script CRUD (3 actions)
  campaign-actions.ts      - Campaign CRUD + metrics (7 actions)
  cohort-actions.ts        - Cohort CRUD + membership (6 actions)
  segment-actions.ts       - Segment CRUD + recompute (4 actions)
  lead-score-actions.ts    - Scoring rules CRUD + recompute (4 actions)
  workflow-actions.ts      - Workflow CRUD + toggle + test (6 actions)
  ranking-actions.ts       - Keywords + competitors CRUD (7 actions)
  user-notes-actions.ts    - Admin user notes (2 actions)
  user-edit-actions.ts     - Profile, role, class assignment (4 actions)
  user-class-actions.ts    - User class management (5 actions)
```

**Total extracted actions: 48 functions across 10 files**

---

## Next Steps

1. **Create thin wrappers** in each finder app that bind the DI deps and re-export
2. **Extract remaining identical files** (bug-hunt, dev-flow, email, etc.) -- requires abstracting more query interfaces
3. **Parameterize almost-shared files** (feedback-actions, public-partnership) with brand/config injection
4. **Consider product-key abstraction** for votes.ts and collections.ts to make them product-agnostic
