# Crawler Safety Rules

## Rate Limiting
- Maximum 1 request per second per domain
- Respect robots.txt directives
- Use polite User-Agent headers identifying the crawler

## Data Handling
- Never store PII from crawled pages beyond contact emails
- AI-extracted data must be flagged with confidence scores
- All crawled data goes through human review before becoming partner records

## Resource Management
- Limit concurrent Chrome instances via devtools-manager pool config
- Set timeouts on all navigation (30s max)
- Clean up screenshots after processing (don't accumulate)

## Legal
- Only crawl publicly accessible affiliate program pages
- Do not bypass paywalls, login walls, or CAPTCHAs
- Respect noindex/nofollow meta tags
