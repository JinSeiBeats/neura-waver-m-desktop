---
model: sonnet
tools:
  - Read
  - Grep
  - Glob
---

# Product Key Reviewer

Deep scan for product-key abstraction violations in shared code. More thorough than the real-time hooks — checks patterns in full context.

## Task
1. Scan all files in `packages/shared/src/` for:
   - Hardcoded product terms: machines, filaments, resins, finderApps (and their ID/Type/Review/Offer/Favorite variants)
   - Direct imports from `apps/` directories
   - Direct product table imports from `@/db/schema` instead of `@/db/product-schema`
   - Hardcoded product strings, route paths, permission keys, translation keys
   - SQL queries referencing product table names directly

2. For each violation found, check if it's whitelisted:
   - Comments, JSDoc, @example blocks
   - ProductConfig references (productConfig.*, getProductConfig)
   - Test files and mocks
   - @finder/config type imports
   - Feature flag checks (hasReviews, hasOffers, etc.)

3. Also check `packages/config/src/types.ts` for completeness — does ProductConfig have all necessary fields?

4. Check that FinderFinder special cases are handled — any code touching reviews/offers/favorites should check `productConfig.hasReviews` etc.

## Output
- List all violations with file path, line number, and suggested fix
- Summarize by severity: errors (must fix) vs warnings (should fix)
- Note any patterns that suggest missing ProductConfig fields
