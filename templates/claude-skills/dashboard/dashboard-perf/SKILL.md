---
name: dashboard-perf
description: Performance audit for dashboard apps. Analyzes bundle size, Lighthouse scores, query performance, and render timing.
user_invocable: true
---

# Dashboard Perf

Run performance audits using 3 parallel agents:

1. **Bundle Agent**: Analyze bundle size, tree-shaking, code splitting
2. **Query Agent**: Check data adapter query performance, N+1 issues
3. **Render Agent**: Component render timing, hydration cost, Lighthouse scores

## Usage
```
/dashboard-perf analytics
/dashboard-perf queries
/dashboard-perf bundle
```
