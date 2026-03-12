# Product Key Abstraction Guide

## Overview
The Product Key System is the architectural foundation that allows 4 different Finder apps to share ~70% of their code. It abstracts away product-specific details (table names, field names, labels, routes) behind a unified interface, so shared code never references any specific product type directly.

## Why It Exists
Without product-key abstraction, shared code would be littered with:
```typescript
// BAD: hardcoded product references
import { machines } from "@/db/schema";
const results = await db.select().from(machines);
```

Instead, every app re-exports its product table under a generic name:
```typescript
// GOOD: product-key abstraction
import { products } from "@/db/product-schema";
const results = await db.select().from(products);
```

## The Two Key Files (Per App)

### 1. `apps/<app>/src/lib/product-config.ts`
Central configuration object defining app-specific values:

```typescript
export const productConfig = {
  productName: "Machine",           // Singular display name
  productNamePlural: "Machines",    // Plural display name
  productSlug: "machines",          // URL segment
  productRoute: "/machines",        // Base route
  seoBasePath: "machines",          // SEO path prefix
  permissionKey: "management.machines",
  hasReviews: true,
  hasOffers: true,
  hasManufacturerRole: true,
  brandColor: "#3b82f6",
  // ... more fields
};
```

### 2. `apps/<app>/src/db/product-schema.ts`
Re-exports the actual product table as generic names:

```typescript
// MachineFinder example
import { machines } from "./schema";
export const products = machines;
export type Product = typeof machines.$inferSelect;
export type NewProduct = typeof machines.$inferInsert;

// Also re-exports reviews, offers, favorites if they exist
import { machineReviews, machineOffers, machineFavorites } from "./schema";
export const productReviews = machineReviews;
export const productOffers = machineOffers;
export const productFavorites = machineFavorites;
```

## Per-App Values

| Field | FinderFinder | FilamentFinder | MachineFinder | ResinFinder |
|-------|-------------|----------------|---------------|-------------|
| productName | "Finder App" | "Filament" | "Machine" | "Resin" |
| productSlug | "finders" | "filaments" | "machines" | "resins" |
| permissionKey | "management.finders" | "management.filaments" | "management.machines" | "management.resins" |
| hasReviews | false | true | true | true |
| hasOffers | false | true | true | true |
| hasManufacturerRole | false | true | true | true |
| DB table | finderApps | filaments | machines | resins |
| Categorization | category | filamentType | type | resinType |

## Rules for Shared Code (packages/shared)

### NEVER DO:
```typescript
// NEVER import product tables directly in shared code
import { machines } from "@/db/schema";
import { filaments } from "../../apps/filament-finder/src/db/schema";

// NEVER hardcode product names
const title = "Browse Machines";
const route = "/machines";

// NEVER assume reviews/offers exist
const reviews = await getProductReviews(productId); // Will fail in FinderFinder
```

### ALWAYS DO:
```typescript
// ALWAYS import via product-schema re-exports
import { products, type Product } from "@/db/product-schema";

// ALWAYS use productConfig for display values
import { productConfig } from "@/lib/product-config";
const title = `Browse ${productConfig.productNamePlural}`;
const route = productConfig.productRoute;

// ALWAYS check feature flags before using optional features
import { productConfig } from "@/lib/product-config";
if (productConfig.hasReviews) {
  const { productReviews } = await import("@/db/product-schema");
  // ... use reviews
}
```

## FinderFinder Special Handling
FinderFinder is the exception in the ecosystem. Its product-schema.ts looks different:

```typescript
// FinderFinder: NO reviews, NO offers, NO product favorites
import { finderApps } from "./schema";
export const products = finderApps;
export type Product = typeof finderApps.$inferSelect;
export type NewProduct = typeof finderApps.$inferInsert;

// These are intentionally NOT exported:
// export const productReviews = ...  (doesn't exist)
// export const productOffers = ...   (doesn't exist)
// export const productFavorites = ... (doesn't exist)
```

Shared code that references reviews, offers, or favorites MUST:
1. Guard with `if (productConfig.hasReviews)` before importing
2. Return empty arrays/null when the feature doesn't exist
3. Hide UI elements when the feature is disabled

## Common Mistakes and Fixes

### Mistake: Direct table import in shared component
```typescript
// BAD
import { machines } from "@/db/schema";
```
**Fix:** Import from `@/db/product-schema` instead.

### Mistake: Hardcoded route in shared navigation
```typescript
// BAD
<Link href="/machines">Browse</Link>
```
**Fix:** Use `productConfig.productRoute`.

### Mistake: Assuming all apps have reviews
```typescript
// BAD
const count = await db.select({ count: sql`count(*)` }).from(productReviews);
```
**Fix:** Check `productConfig.hasReviews` first, or use conditional imports.

### Mistake: Using product-specific field names in shared queries
```typescript
// BAD
.where(eq(products.machineType, "FDM"))
```
**Fix:** Use the generic categorization field, or make the field name configurable via productConfig.

## Adding a New Product-Keyed Feature
1. Add the feature to the product table in each app's schema.ts
2. Update product-schema.ts re-exports in each app
3. Add a feature flag to product-config.ts (e.g., `hasNewFeature: boolean`)
4. In shared code, check the flag before using the feature
5. Handle the FinderFinder case (usually: return empty/null, hide UI)
