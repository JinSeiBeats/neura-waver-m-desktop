---
name: dashboard-health
description: Cross-dashboard health check. Verifies build, test, type check, and dependency status for all dashboard apps.
user_invocable: true
---

# Dashboard Health

Run parallel health checks across all dashboard apps:

## Checks Per App
- Build: `pnpm turbo build --filter={app}`
- Test: `pnpm turbo test --filter={app}`
- Typecheck: `pnpm turbo typecheck --filter={app}`
- Dependencies: up to date, no vulnerabilities

## Usage
```
/dashboard-health
```
