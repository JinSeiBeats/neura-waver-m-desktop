# Crawler Management Skill

Guide for operating the affiliate partner discovery crawler.

## Discovery Scan
1. Configure domain key with target directories and keywords
2. Launch directory scan job
3. Review discovered prospects in admin panel
4. Score and rank by fit

## Website Analysis
1. Select prospects for deep analysis
2. Crawler visits affiliate program pages via devtools-manager
3. AI extracts terms, commission rates, requirements
4. Review extracted data and confidence scores
5. Approve/reject/edit prospect profiles

## Troubleshooting
- If extraction confidence is low: manually review the screenshot
- If page requires JavaScript: devtools-manager handles this automatically
- If rate limited: increase delay between requests in domain key config
- If timeout: check if site is down or requires VPN/geo-access

## Scheduling
- Directory scans: weekly (configurable per domain key)
- Website analysis: on-demand or batch after discovery
- Re-analysis of existing partners: monthly (detect T&C changes)
