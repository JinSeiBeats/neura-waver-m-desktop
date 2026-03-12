---
name: dashboard-new
description: Scaffold a new dashboard from template. Walks through template selection, data sources, auth, theming, and multi-tenant configuration.
user_invocable: true
---

# Dashboard New

Create a new dashboard project from a template.

## Steps
1. Run `bash scripts/new-dashboard.sh` to launch the interactive scaffolder
2. The scaffolder will prompt for: name, template type (Next.js/Grafana/Astro), data sources, multi-tenant, auth, theme, brand color, port
3. Template is copied from master-weaver-dashboard repo and placeholders are replaced
4. After scaffolding, run `pnpm install` then `pnpm turbo dev --filter={name}`
5. Verify the dashboard loads at the configured port

## Usage
```
/dashboard-new
/dashboard-new analytics-panel
```
