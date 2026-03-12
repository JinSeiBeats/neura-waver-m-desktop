# FinderFinder Special Cases

FinderFinder is the meta-aggregator app that catalogs Finder apps themselves (not physical products).

## Key Differences from Other Apps
- Primary entity: `finderApps` table (not machines/filaments/resins)
- **No reviews table** — finderApps has no associated review table
- **No offers table** — no product offers/pricing
- **No product favorites** — only `collectionFavorites` exists
- **No manufacturer role** — roles are: `["user", "moderator", "admin"]`
- **No super_admin role** — auto-promote uses `"admin"`
- **Categorization**: uses `category` field (not type-based like other apps)
- **Brand color**: #f97316 (orange)
- **Domain**: finderfinder.org
- **DB name**: finderfinder.db

## Shared Code Impact
Any shared code that references reviews, offers, product favorites, or manufacturers MUST handle the FinderFinder case:
- Return empty arrays/null for reviews/offers
- Skip manufacturer-related logic
- Use productConfig.hasReviews, hasOffers, hasProductFavorites feature flags
