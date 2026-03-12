# Scraper Development

## Overview
Product scrapers fetch pricing and availability data from online shops and affiliate networks. Scrapers are app-specific (each app scrapes different product types from different sources). FinderFinder has NO scrapers since it catalogs other Finder apps, not purchasable products.

## Architecture

### File Structure
```
apps/<app>/src/
  ├── lib/scrapers/
  │   ├── index.ts              # Scraper registry and orchestration
  │   ├── base-scraper.ts       # Shared scraper base class/utilities
  │   ├── igo3d-scraper.ts      # igo3D shop scraper
  │   ├── amazon-scraper.ts     # Amazon product scraper
  │   ├── awin-scraper.ts       # Awin affiliate network
  │   ├── impact-scraper.ts     # Impact affiliate network
  │   └── <source>-scraper.ts   # Additional source-specific scrapers
  └── app/api/cron/
      ├── scrape-igo3d/route.ts
      ├── scrape-amazon/route.ts
      ├── scrape-awin/route.ts
      └── scrape-<source>/route.ts
```

### Which Apps Have Scrapers
| App | Sources | Products |
|-----|---------|----------|
| FilamentFinder | igo3D, Amazon, Awin, Impact, Sunlu, Colorfabb | Filaments |
| MachineFinder | igo3D, Amazon, Awin, Impact | 3D Printers |
| ResinFinder | igo3D, Amazon, Awin, Impact | Resins |
| FinderFinder | None | N/A |

## Cron Route Pattern
Each scraper has a corresponding cron API route:

```typescript
// apps/<app>/src/app/api/cron/scrape-<source>/route.ts
import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET(request: Request) {
  // Authenticate cron request
  const headersList = await headers();
  const cronSecret = headersList.get("x-cron-secret");

  if (cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runScraper("source-name");
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Scraper error:", error);
    return NextResponse.json({ error: "Scraper failed" }, { status: 500 });
  }
}
```

### Triggering Scrapers
Scrapers are triggered via cron (Railway cron jobs or external cron service):
```bash
# Manual trigger for testing
curl -H "x-cron-secret: $CRON_SECRET" https://<app-domain>/api/cron/scrape-<source>

# Railway cron job configuration (in Railway dashboard)
# Schedule: 0 */6 * * *  (every 6 hours)
# Command: curl -H "x-cron-secret: $CRON_SECRET" $APP_URL/api/cron/scrape-<source>
```

## Building a New Scraper

### Step 1: Define the Source
Add shop source configuration to the `shopSources` table:
```typescript
// Insert into shopSources table
{
  name: "New Shop",
  slug: "new-shop",
  baseUrl: "https://newshop.com",
  affiliateNetwork: "awin", // or "impact", "direct", null
  affiliateId: "12345",
  isActive: true,
}
```

### Step 2: Create the Scraper Module
```typescript
// apps/<app>/src/lib/scrapers/new-shop-scraper.ts
import { db } from "@/db";
import { products } from "@/db/product-schema";
import { productOffers, shopSources } from "@/db/schema";
import { eq } from "drizzle-orm";
import { rateLimit } from "@/lib/rate-limit";

export async function scrapeNewShop() {
  const source = await db.query.shopSources.findFirst({
    where: eq(shopSources.slug, "new-shop"),
  });

  if (!source || !source.isActive) {
    return { skipped: true, reason: "Source not active" };
  }

  const results = { created: 0, updated: 0, errors: 0 };

  // Fetch product listings from the source
  // Rate limit requests to be respectful
  await rateLimit("new-shop", { maxRequests: 10, windowMs: 60000 });

  const listings = await fetchListings(source.baseUrl);

  for (const listing of listings) {
    try {
      // Match listing to existing product
      const product = await matchProduct(listing);
      if (!product) continue;

      // Upsert offer
      await upsertOffer({
        productId: product.id,
        shopSourceId: source.id,
        price: listing.price,
        currency: listing.currency,
        url: listing.url,
        inStock: listing.inStock,
        lastScraped: new Date(),
      });

      results.updated++;
    } catch (error) {
      results.errors++;
      console.error(`Error scraping listing: ${listing.url}`, error);
    }
  }

  // Log scraper run
  await logScraperRun("new-shop", results);

  return results;
}
```

### Step 3: Create the Cron Route
```typescript
// apps/<app>/src/app/api/cron/scrape-new-shop/route.ts
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { scrapeNewShop } from "@/lib/scrapers/new-shop-scraper";

export async function GET() {
  const headersList = await headers();
  const cronSecret = headersList.get("x-cron-secret");

  if (cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await scrapeNewShop();
  return NextResponse.json(result);
}
```

### Step 4: Register in Scraper Index
```typescript
// apps/<app>/src/lib/scrapers/index.ts
import { scrapeNewShop } from "./new-shop-scraper";

export const scrapers = {
  "new-shop": scrapeNewShop,
  // ... existing scrapers
};

export async function runScraper(name: string) {
  const scraper = scrapers[name];
  if (!scraper) throw new Error(`Unknown scraper: ${name}`);
  return scraper();
}
```

## Shared Patterns

### Rate Limiting
All scrapers use the shared rate limiter to avoid overwhelming sources:
```typescript
import { rateLimit } from "@/lib/rate-limit";

// Limit to 10 requests per minute per source
await rateLimit(`scraper:${sourceName}`, {
  maxRequests: 10,
  windowMs: 60000,
});
```

### Error Handling and Logging
Scraper runs are logged to the `scraperLogs` table:
```typescript
import { scraperLogs } from "@/db/schema";

await db.insert(scraperLogs).values({
  scraperName: "new-shop",
  status: results.errors > 0 ? "partial" : "success",
  productsCreated: results.created,
  productsUpdated: results.updated,
  errors: results.errors,
  duration: Date.now() - startTime,
  metadata: JSON.stringify({ details: "..." }),
  createdAt: new Date(),
});
```

### Product Matching
Scrapers must match external listings to existing products in the database. Common strategies:
1. **Exact slug match** -- Compare normalized product names/slugs
2. **EAN/UPC match** -- Match by barcode if available
3. **Fuzzy name match** -- Levenshtein distance on product names (use with caution)
4. **Manual mapping** -- shopSources table can store product ID mappings

## Environment Variables
Required env vars for scraper operation:
- `CRON_SECRET` -- Authentication for cron routes
- `AWIN_API_KEY` -- Awin affiliate network API key
- `IMPACT_API_KEY` -- Impact affiliate network API key
- `AMAZON_ACCESS_KEY` -- Amazon Product Advertising API
- `AMAZON_SECRET_KEY` -- Amazon Product Advertising API

## Testing Scrapers
```bash
# Run scraper tests
pnpm turbo test --filter=<app> -- --grep "scraper"

# Test a scraper manually (local dev)
curl -H "x-cron-secret: dev-secret" http://localhost:3012/api/cron/scrape-new-shop

# Check scraper logs in admin panel
# Navigate to: /admin/scrapers (or /admin/devtools/scrapers)
```

## Best Practices
1. **Always rate limit** -- Be respectful of source servers
2. **Log every run** -- Track success/failure/counts in scraperLogs
3. **Handle network errors gracefully** -- Retry with exponential backoff
4. **Match products carefully** -- False matches create bad data
5. **Validate prices** -- Reject obviously wrong prices (negative, zero, extremely high)
6. **Set timeouts** -- Don't let scraper hang indefinitely (30s per request max)
7. **Use the CRON_SECRET** -- Never expose scraper endpoints publicly
8. **Test on dev first** -- Run against dev environment before production
