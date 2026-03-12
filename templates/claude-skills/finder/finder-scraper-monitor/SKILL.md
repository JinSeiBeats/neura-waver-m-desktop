---
name: finder-scraper-monitor
description: Monitor scraper health across Finder apps. Shows last run times, success rates, data freshness, and error logs.
user_invocable: true
arguments:
  - name: app
    description: "App to check: all (default), filament, machine, resin"
    required: false
---

# /finder-scraper-monitor — Scraper Monitoring Dashboard

Monitor the health and status of product data scrapers across Finder apps.

## Usage
- `/finder-scraper-monitor` — Check all scrapers
- `/finder-scraper-monitor filament` — Check FilamentFinder scrapers only
- `/finder-scraper-monitor machine` — Check MachineFinder scrapers only

## Context
- FinderFinder has NO scrapers (manual data entry via admin)
- FilamentFinder, MachineFinder, ResinFinder each have scrapers for product data
- Scrapers populate the shopSources table and product tables
- Scraper logs may be in Railway logs or local log files

## Steps

### 1. Check Data Freshness
For each app with scrapers, query the database:
- Count total products
- Find the most recently updated product (last modified timestamp)
- Count products updated in last 24h, 7d, 30d
- Flag if no updates in >7 days (stale data warning)

### 2. Check ShopSources Health
For each app:
- Count total shop sources
- Count active vs inactive sources
- Check last successful scrape timestamp per source
- Flag sources that haven't been scraped in >7 days

### 3. Check Scraper Logs
Look for scraper-related files:
- `apps/<app>/src/lib/scraper*` or `apps/<app>/src/actions/scraper*`
- `apps/<app>/scripts/scrape*`
- Check Railway logs if MCP is available

### 4. Check Error Patterns
Search recent logs for:
- HTTP errors (403, 429, 500)
- Timeout errors
- Parse errors
- Rate limiting warnings

### 5. Generate Report

```
Scraper Monitor
═══════════════════════════════════════════════════
App              Products  Fresh(<7d)  Sources  Status
───────────────────────────────────────────────────
FilamentFinder   1,234     98%         12/15    OK
MachineFinder    567       45%         8/10     WARN
ResinFinder      890       92%         9/9      OK
───────────────────────────────────────────────────
```

### 6. Recommendations
- Stale data → suggest re-running scrapers
- Failed sources → suggest checking source URLs
- High error rate → suggest rate limit adjustments
- Missing scrapers → link to `/finder-scraper` skill for development
