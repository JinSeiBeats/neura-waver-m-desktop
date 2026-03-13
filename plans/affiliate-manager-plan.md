# master-weaver-affiliate-manager — Implementation Plan

## Decisions Summary

| Decision | Choice |
|---|---|
| Scope | Standalone starter repo + shared @mw/* packages |
| Fork model | Per business vertical + per affiliate network (finder-style domain keys) |
| Crawler | Hybrid: directory scraping + website analysis via devtools-manager |
| V1 features | All: CRM + outreach, network integration + products, campaign management |
| Start phase | Phase 1 — extract shared packages from finder |
| Database | Own DB + sync layer to push partner data into finder DBs |

---

## Phase 1 — Shared Packages (extract from finder)

Extract duplicated partnership code from filament_finder / finder_finder / resin_finder / machine_finder into reusable @mw/* packages.

### 1.1 @mw/affiliate-core

**Source:** `finder/src/db/schema.ts` (partnership tables) + `finder/src/db/queries/`

**Contents:**
- Schema definitions (Drizzle ORM) for all 12+ partnership tables:
  - `affiliatePartners` — core partner registration
  - `partnerSiteAssignments` — multi-site junction (generic `siteKey`)
  - `partnerEmailTemplates` — outreach email templates
  - `partnerOutreach` — communication tracking
  - `partnerActivityLog` — audit trail
  - `affiliateNetworks` — external platform credentials
  - `affiliateProducts` — product import/approval pipeline
  - `impactDeals`, `impactPromoCodes`, `impactAds` — Impact.com sync
  - `campaigns`, `campaignAdGroups`, `campaignMetrics` — campaign tracking
  - `clickTracking` — affiliate click analytics
- Query functions (DI pattern — accept `db` instance as parameter):
  - Partnership CRUD + dashboard stats
  - Partner site assignment queries
  - Affiliate product queries + bulk operations
  - Network management queries
  - Campaign queries + metrics
  - Click/sales analytics
- Zod validators for all input schemas
- TypeScript types + enums (partner status, type, network, etc.)
- Relations definitions for Drizzle

**DI Pattern:**
```typescript
// All query functions accept db as first parameter
export function getPartners(db: DrizzleDB, options: GetPartnersOptions) { ... }
export function createPartner(db: DrizzleDB, data: NewPartner) { ... }

// Schema exported as plain Drizzle table definitions
export { affiliatePartners, partnerSiteAssignments, ... } from './schema'

// Types exported for consumers
export type { AffiliatePartner, PartnerSiteAssignment, ... } from './types'
```

**Build:** tsup, dual ESM/CJS, @mw/tsconfig library preset

### 1.2 @mw/affiliate-ui

**Source:** `finder/src/app/[locale]/admin/partnerships/`

**Contents:**
- Admin components (all accept data/callbacks via props, no server imports):
  - `PartnerListClient` — paginated list with search, filter, sort
  - `PartnerForm` — create/edit form with validation
  - `PartnerRow` — individual partner display row
  - `PartnerDetail` — full detail view with tabs
  - `PartnershipsDashboard` — KPI cards + quick actions
  - `PartnershipTabs` — tab navigation
  - `PipelineView` — Kanban-style pipeline by status stage
  - `BulkActions` — bulk status change, delete, export
  - `OutreachComposer` — email editor with template selection
  - `DirectoryList` — affiliate program directory browser
- Each component is self-contained (uses @mw/ui-base primitives)
- No `@/` imports, no `next/navigation` in shared components
- Page-level wiring stays in consuming repos

**Build:** tsup, ESM only (React components), external react/next

### 1.3 @mw/affiliate-actions

**Source:** `finder/src/actions/partnership-*.ts`

**Contents:**
- Server action factories (DI — accept db + config):
  - `createPartnershipActions(db, config)` → CRUD actions
  - `createBulkActions(db, config)` → bulk operations
  - `createOutreachActions(db, mailer)` → email sending
  - `createSiteAssignmentActions(db, config)` → site management
  - `createPublicActions(db, config)` → partner application form
  - `createAffiliateProductActions(db, config)` → product approval pipeline
- Config parameter defines site keys, available networks, email settings
- All actions return consistent `{ success, data?, error? }` shape

### 1.4 @mw/affiliate-networks

**Source:** `finder/src/db/queries/impact.ts` + `affiliate-networks.ts`

**Contents:**
- Network adapter interface:
  ```typescript
  interface AffiliateNetworkAdapter {
    slug: string
    name: string
    syncProducts(credentials: NetworkCredentials): Promise<AffiliateProduct[]>
    syncDeals?(credentials: NetworkCredentials): Promise<Deal[]>
    syncPromoCodes?(credentials: NetworkCredentials): Promise<PromoCode[]>
    getMarketplacePrograms?(query: DiscoveryQuery): Promise<ProgramListing[]>
  }
  ```
- Built-in adapters:
  - `ImpactAdapter` — Impact.com API (deals, promo codes, ads, marketplace)
  - `AwinAdapter` — AWIN API (product feed, marketplace directory)
  - `AmazonAdapter` — Amazon Product Advertising API
  - `DirectAdapter` — manual/CSV/XML feed import
- Adapter registry with plugin support for custom networks
- Sync orchestrator: schedule, deduplicate, error handling

### 1.5 @mw/affiliate-crawler (greenfield)

**Contents:**
- Directory scrapers (per network marketplace):
  - AWIN merchant directory scraper
  - Impact.com marketplace scraper
  - ShareASale merchant search scraper
  - Generic affiliate directory scraper (configurable selectors)
- Website analyzer (uses @mw/devtools-manager):
  - Navigate to partner website
  - Screenshot key pages (affiliate program page, T&Cs, pricing)
  - Extract structured data via Claude:
    - Commission rates and tiers
    - Cookie duration
    - Payment terms and thresholds
    - Product feed availability (API, CSV, XML)
    - Program requirements (min traffic, content type)
    - Contact information
    - Geographic restrictions
  - Score and rank prospects by fit
- Pipeline orchestrator:
  ```
  Discovery → Extraction → Enrichment → Dedup → Scoring → Review Queue
  ```
- Export: structured partner prospect records ready for CRM import

**Integration with devtools-manager:**
```typescript
import { DevToolsManagerClient } from '@mw/devtools-manager'

const client = new DevToolsManagerClient({ baseUrl: 'http://localhost:3050' })

// Use Chrome pool for JS-heavy affiliate program pages
const result = await client.executeTask({
  steps: [
    { type: 'navigate', url: partnerUrl },
    { type: 'screenshot', name: 'affiliate-page' },
    { type: 'extract', selector: 'body', format: 'text' },
  ]
})

// Feed extracted text to Claude for structured data extraction
const partnerProfile = await extractWithAI(result.extractions[0].content)
```

---

## Phase 2 — Starter Repo

### 2.1 Repository Structure

```
master-weaver-affiliate-manager/
├── apps/
│   ├── affiliate-app/                # Next.js 15 admin + public
│   │   ├── src/
│   │   │   ├── app/[locale]/
│   │   │   │   ├── admin/
│   │   │   │   │   ├── partnerships/     # Partner CRM (uses @mw/affiliate-ui)
│   │   │   │   │   ├── networks/         # Network management
│   │   │   │   │   ├── campaigns/        # Campaign dashboard
│   │   │   │   │   ├── discovery/        # Crawler results + review queue
│   │   │   │   │   ├── analytics/        # Performance dashboards
│   │   │   │   │   └── settings/         # Domain key config, sync settings
│   │   │   │   ├── become-partner/       # Public application form
│   │   │   │   └── page.tsx              # Landing/overview
│   │   │   ├── actions/                  # Wired server actions (thin wrappers)
│   │   │   ├── db/
│   │   │   │   ├── index.ts              # DB connection
│   │   │   │   ├── schema.ts             # Re-export @mw/affiliate-core schema
│   │   │   │   └── queries/              # App-specific queries (if any)
│   │   │   └── lib/
│   │   │       ├── affiliate-key.ts      # Current domain key config
│   │   │       └── sync.ts               # Sync layer to push data to finder DBs
│   │   ├── drizzle/                      # Migrations
│   │   ├── messages/                     # i18n (en, de, ...)
│   │   └── next.config.ts
│   │
│   └── crawler-worker/                   # Express background worker
│       ├── src/
│       │   ├── index.ts                  # Express server + job queue
│       │   ├── jobs/
│       │   │   ├── directory-scan.ts     # Scrape network marketplaces
│       │   │   ├── website-analyze.ts    # Deep-analyze partner websites
│       │   │   ├── enrich-prospect.ts    # Cross-reference + score
│       │   │   └── sync-to-finder.ts     # Push approved partners to finder DBs
│       │   └── lib/
│       │       ├── ai-extractor.ts       # Claude API for T&C extraction
│       │       └── scoring.ts            # Prospect fit scoring algorithm
│       └── package.json
│
├── packages/
│   └── affiliate-config/                 # Domain key registry
│       ├── src/
│       │   ├── index.ts
│       │   ├── schema.ts                 # Zod schema for affiliate key config
│       │   ├── registry.ts               # EntityRegistry<AffiliateConfig>
│       │   └── keys/                     # Domain key definitions
│       │       ├── 3dprinting-awin.ts
│       │       ├── 3dprinting-impact.ts
│       │       ├── electronics-amazon.ts
│       │       └── index.ts              # Registry of all keys
│       └── package.json
│
├── docker-compose.yml                    # App + worker + DB + devtools-manager
├── turbo.json
├── package.json                          # Turborepo root
└── .claude/                              # Claude Code config (from templates)
```

### 2.2 Domain Key Abstraction

```typescript
// packages/affiliate-config/src/schema.ts
import { z } from 'zod'

export const AffiliateKeySchema = z.object({
  slug: z.string(),                              // "3dprinting-awin"
  vertical: z.string(),                          // "3d-printing"
  network: z.string(),                           // "awin"
  displayName: z.string(),                       // "3D Printing Partners (AWIN)"

  networkConfig: z.object({
    adapter: z.string(),                         // "awin" | "impact" | "amazon" | "direct"
    apiEndpoint: z.string().url().optional(),
    credentials: z.record(z.string()).optional(), // env var references
    marketplaceCategories: z.array(z.string()),
  }),

  crawlerConfig: z.object({
    directoryUrls: z.array(z.string().url()),
    verticalKeywords: z.array(z.string()),
    excludeDomains: z.array(z.string()).default([]),
    maxProspectsPerScan: z.number().default(100),
    scanIntervalHours: z.number().default(168),   // weekly
  }),

  extractionConfig: z.object({
    focusFields: z.array(z.string()),             // what AI should extract
    verticalTerms: z.array(z.string()),           // domain-specific terminology
    scoringWeights: z.object({
      commissionRate: z.number().default(0.3),
      cookieDuration: z.number().default(0.2),
      apiAvailability: z.number().default(0.25),
      brandFit: z.number().default(0.25),
    }).optional(),
  }),

  sites: z.array(z.string()),                    // ["filament", "resin", "machine"]

  syncConfig: z.object({
    targetDatabases: z.array(z.object({
      name: z.string(),                           // "filament_finder"
      connectionEnvVar: z.string(),               // "FILAMENT_DB_URL"
      siteKey: z.string(),                        // "filament"
    })),
    syncIntervalMinutes: z.number().default(60),
    syncFields: z.array(z.string()).default(['partners', 'products', 'campaigns']),
  }),

  theme: z.object({
    primaryColor: z.string().optional(),
    logo: z.string().optional(),
  }).optional(),
})

export type AffiliateKey = z.infer<typeof AffiliateKeySchema>
```

### 2.3 Sync Layer

The affiliate-manager owns partner data and pushes to finder DBs:

```
affiliate-manager DB (source of truth)
    |
    ├── sync → filament_finder DB (partners for siteKey="filament")
    ├── sync → resin_finder DB (partners for siteKey="resin")
    ├── sync → machine_finder DB (partners for siteKey="machine")
    └── sync → finder_finder DB (partners for all siteKeys)
```

Sync mechanism:
- **Push-based**: crawler-worker runs periodic sync jobs
- **Incremental**: tracks `lastSyncedAt` per target DB, only syncs changes
- **Conflict resolution**: affiliate-manager always wins (it's the source of truth)
- **What syncs**: approved partners, active site assignments, affiliate products, campaign data
- **What doesn't sync**: crawler prospects, outreach drafts, internal notes

### 2.4 Docker Compose

```yaml
services:
  affiliate-app:
    build: ./apps/affiliate-app
    ports: ["3060:3000"]
    depends_on: [db, crawler-worker]
    environment:
      DATABASE_URL: postgresql://...
      DEVTOOLS_MANAGER_URL: http://devtools-control:3050

  crawler-worker:
    build: ./apps/crawler-worker
    depends_on: [db, devtools-control]
    environment:
      DATABASE_URL: postgresql://...
      DEVTOOLS_MANAGER_URL: http://devtools-control:3050
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}

  db:
    image: postgres:16
    volumes: [pgdata:/var/lib/postgresql/data]
    ports: ["5460:5432"]

  devtools-control:
    # From @mw/devtools-manager
    build: ../master-weaver-devtools-manager
    ports: ["3050:3050"]
    volumes: [/var/run/docker.sock:/var/run/docker.sock]
```

---

## Phase 3 — Crawler Pipeline (detail)

### 3.1 Discovery Stage

```
Job: directory-scan
Input: AffiliateKey.crawlerConfig
Output: RawProspect[]

Steps:
1. For each directoryUrl in config:
   a. Use devtools-manager to navigate + render page
   b. Extract merchant listings (name, URL, category, commission preview)
   c. Paginate through all results
2. Deduplicate by domain
3. Filter by verticalKeywords match
4. Store as RawProspect records (status: "discovered")
```

### 3.2 Extraction Stage

```
Job: website-analyze
Input: RawProspect (with websiteUrl)
Output: EnrichedProspect

Steps:
1. Find affiliate program page:
   a. Check common paths: /affiliate, /partners, /partnerprogramm, /referral
   b. Search page for "affiliate" / "partner" links
   c. Use devtools-manager to navigate + screenshot
2. Extract page content (text + structure)
3. Send to Claude with vertical-specific extraction prompt:
   "Extract the following from this affiliate program page:
    - Commission rate(s) and tier structure
    - Cookie duration
    - Payment terms (threshold, frequency, methods)
    - Product feed availability (API, CSV, XML, none)
    - Program requirements (min traffic, content restrictions)
    - Contact email for affiliate managers
    - Geographic restrictions
    - {verticalTerms from config}"
4. Parse Claude response into structured AffiliateTerms object
5. Confidence score per field (high/medium/low based on extraction clarity)
6. Store as EnrichedProspect (status: "extracted")
```

### 3.3 Scoring Stage

```
Job: enrich-prospect
Input: EnrichedProspect
Output: ScoredProspect

Scoring formula (configurable per domain key):
  score = (commissionRate × w1) + (cookieDuration × w2) + (apiAvailability × w3) + (brandFit × w4)

Where:
  - commissionRate: normalized 0-1 (e.g., 10% = 1.0, 1% = 0.1)
  - cookieDuration: normalized (90 days = 1.0, 1 day = 0.03)
  - apiAvailability: 1.0 for REST/GraphQL, 0.7 for CSV/XML, 0.3 for scrape, 0.0 for none
  - brandFit: AI-scored relevance to vertical keywords (0-1)

Additional signals:
  - Already a partner in another fork? (+bonus)
  - Known network with existing adapter? (+bonus)
  - Negative signals: restrictive T&Cs, high minimum payout, geo-restrictions

Output: ScoredProspect (status: "scored", score: 0-100)
```

### 3.4 Review Queue

Admin panel page `/admin/discovery`:
- Sorted by score (highest first)
- Each prospect card shows:
  - Company name, website, network
  - AI-extracted terms summary
  - Confidence indicators per field
  - Score breakdown
  - Screenshots from crawl
  - One-click actions: Approve → Partner, Reject, Snooze, Edit terms
- Approve action: creates AffiliatePartner record with pre-filled data from extraction
- Bulk approve/reject for batch processing

---

## Phase 4 — Campaign Optimization Engine

Beyond just tracking campaigns, the system should help plan optimal promotions:

### 4.1 Promotion Calendar
- Visualize all partner promotions on a timeline
- Detect overlapping/conflicting campaigns
- Suggest optimal timing based on historical performance
- Holiday/seasonal awareness (Black Friday, Prime Day, etc.)

### 4.2 Campaign Templates
- Pre-built campaign structures per network
- Auto-generate UTM parameters from affiliate key config
- Budget allocation suggestions based on past ROAS

### 4.3 Performance Alerts
- Automated alerts when campaigns underperform thresholds
- Partner response rate tracking (outreach effectiveness)
- Commission payout reconciliation checks

---

## Phase 5 — Finder Migration

Once packages are stable and tested in the affiliate-manager:

1. Add `@mw/affiliate-core` as dependency to each finder repo
2. Replace duplicated schema tables with imports from `@mw/affiliate-core`
3. Replace query functions with `@mw/affiliate-core` query factories
4. Replace admin partnership pages with `@mw/affiliate-ui` components
5. Replace server actions with `@mw/affiliate-actions` wired actions
6. Remove old duplicated files
7. Point finder repos' partnership data to affiliate-manager sync (optional — can keep local DB but source from affiliate-manager)

Migration order: finder_finder first (most complete), then filament_finder, resin_finder, machine_finder.

---

## Ecosystem Integration

### ecosystem.json Entry
```json
{
  "affiliate-manager": {
    "type": "starter",
    "path": "master-weaver-affiliate-manager",
    "stack": ["next15", "drizzle", "postgres", "turborepo", "express"],
    "features": ["affiliate-crm", "network-integration", "crawler", "campaigns", "sync"],
    "sharedPackages": [
      "@mw/affiliate-core",
      "@mw/affiliate-ui",
      "@mw/affiliate-actions",
      "@mw/affiliate-networks",
      "@mw/affiliate-crawler",
      "@mw/ui-base",
      "@mw/ui-auth",
      "@mw/tsconfig",
      "@mw/test-utils",
      "@mw/devtools-manager"
    ],
    "ecosystems": ["finder"]
  }
}
```

### New Shared Packages (registered in ecosystem.json)
```json
{
  "@mw/affiliate-core": { "tier": 2, "consumers": ["affiliate-manager", "filament_finder", "finder_finder", "resin_finder", "machine_finder"] },
  "@mw/affiliate-ui": { "tier": 3, "consumers": ["affiliate-manager", "filament_finder", "finder_finder", "resin_finder", "machine_finder"] },
  "@mw/affiliate-actions": { "tier": 3, "consumers": ["affiliate-manager", "filament_finder", "finder_finder", "resin_finder", "machine_finder"] },
  "@mw/affiliate-networks": { "tier": 2, "consumers": ["affiliate-manager"] },
  "@mw/affiliate-crawler": { "tier": 2, "consumers": ["affiliate-manager"] }
}
```

### Templates
```
templates/
  claude-hooks/affiliate/       # Pre-bash safety, damage-control
  claude-rules/affiliate/       # DB safety, crawler rate-limiting, sync conventions
  claude-skills/affiliate/      # Partner onboarding, campaign setup, crawler management
  claude-agents/affiliate/      # discovery-agent, sync-agent, campaign-optimizer
```

---

## Implementation Order

| Step | What | Effort |
|------|------|--------|
| 1 | Create `packages/affiliate-core/` in master-weaver-master | Medium |
| 2 | Extract schema + queries + types from finder_finder | Medium |
| 3 | Create `packages/affiliate-ui/` — extract components | Large |
| 4 | Create `packages/affiliate-actions/` — extract actions | Medium |
| 5 | Create `packages/affiliate-networks/` — extract adapters | Medium |
| 6 | Register all packages in ecosystem.json | Small |
| 7 | Scaffold master-weaver-affiliate-manager repo | Medium |
| 8 | Wire affiliate-app with @mw/* packages | Medium |
| 9 | Build crawler-worker with devtools-manager | Large |
| 10 | Build @mw/affiliate-crawler package | Large |
| 11 | Build discovery admin panel (review queue) | Medium |
| 12 | Build sync layer (affiliate-manager → finder DBs) | Medium |
| 13 | Add domain key system + first keys | Small |
| 14 | Add templates to master-weaver-master | Small |
| 15 | Test end-to-end: discover → extract → approve → sync | Large |
| 16 | Migrate finder_finder to consume @mw/affiliate-* | Large |
