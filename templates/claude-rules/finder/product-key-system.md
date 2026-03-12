# Product Key Abstraction Rules

## Core Rule
Shared code in `packages/shared/` MUST NOT contain hardcoded product terms.

## Correct Patterns
- Product table: `import { products } from "@/db/product-schema"`
- Product config: `import { getProductConfig } from "@/lib/product-config"`
- Product types: `import type { ProductConfig } from "@finder/config"`
- Feature flags: `productConfig.hasReviews`, `productConfig.hasOffers`, `productConfig.hasProductFavorites`

## Banned Terms in Shared Code
- `machines`, `filaments`, `resins`, `finderApps` (use `products`)
- `machineId`, `filamentId`, `resinId`, `finderAppId` (use `productConfig.productIdColumn`)
- `machineType`, `materialType`, `resinType` (use `productConfig.typeField`)
- `machineReviews`, `filamentReviews`, `resinReviews` (use `productReviews`)
- Direct imports from `@/db/schema` for product tables (use `@/db/product-schema`)

## Per-App Files (allowed to use product terms)
- `apps/<app>/src/lib/product-config.ts` — defines the mapping
- `apps/<app>/src/db/product-schema.ts` — re-exports as `products`
- `apps/<app>/src/db/schema.ts` — actual table definitions
- `packages/config/src/types.ts` — ProductConfig interface definition
