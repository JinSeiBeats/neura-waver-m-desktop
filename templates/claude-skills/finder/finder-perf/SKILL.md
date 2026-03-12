---
name: finder-perf
description: Performance audit for Finder apps. Analyzes bundle size, Lighthouse scores, database query performance, and server action timing. Finds bottlenecks and suggests fixes.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__chrome-devtools__lighthouse_audit
  - mcp__chrome-devtools__navigate_page
  - mcp__chrome-devtools__performance_start_trace
  - mcp__chrome-devtools__performance_stop_trace
  - mcp__chrome-devtools__performance_analyze_insight
  - mcp__chrome-devtools__evaluate_script
  - mcp__serena__find_symbol
  - mcp__serena__get_symbols_overview
---

# Finder Performance Audit

Comprehensive performance analysis for Finder apps. Covers build output, bundle size, runtime performance, and database queries.

## How to Use

- `/finder-perf machine-finder` — Full audit of one app
- `/finder-perf bundle machine-finder` — Bundle size analysis only
- `/finder-perf lighthouse http://localhost:3013/en` — Lighthouse audit
- `/finder-perf queries apps/resin-finder/src/db/queries/` — Analyze DB query efficiency
- `/finder-perf compare` — Compare performance metrics across all 4 apps

## Audit Phases

### Phase 1: Build Analysis (Agent 1)

```bash
# Build the app and capture output
pnpm turbo build --filter=<app> 2>&1

# Check output sizes
ls -la apps/<app>/.next/static/chunks/ | sort -k5 -rn | head -20
```

Report:
- Total build time
- Largest chunks (flag any >250KB)
- Number of pages generated
- Any build warnings

### Phase 2: Lighthouse Audit (Agent 2)

Run Lighthouse on key pages:
- Homepage (`/en`)
- Product listing page
- Single product page
- Collections page (`/en/collections`)

Report scores and top issues for each.

### Phase 3: Code Analysis (Agent 3)

Search for common performance anti-patterns:

```
Patterns to find:
- Components missing React.memo or useMemo where needed
- Server components accidentally importing client-only code
- Large imports that could be dynamically loaded
- Database queries without proper indexes
- N+1 query patterns in server actions
- Missing Suspense boundaries for async components
```

### Phase 4: Database Query Analysis

For each query file in `apps/<app>/src/db/queries/`:
- Check for missing WHERE clauses on large tables
- Check for JOINs without indexes
- Check for SELECT * patterns (should select specific columns)
- Check for missing LIMIT on list queries

## Output Format

```
Performance Audit: <app-name>
==============================

Build:
  Time:          <X>s
  Total Size:    <X>MB
  Largest Chunk: <filename> (<size>)
  Warnings:      <count>

Lighthouse (homepage):
  Performance:    <score>/100
  Accessibility:  <score>/100
  Best Practices: <score>/100
  SEO:            <score>/100

Code Issues:
  [HIGH]   <description> — <file:line>
  [MEDIUM] <description> — <file:line>
  [LOW]    <description> — <file:line>

DB Queries:
  [WARN] <query file> — Missing index on <column>
  [OK]   <query file> — Properly optimized

Recommendations:
  1. <highest impact fix>
  2. <second priority>
  3. <third priority>
```

## Arguments

`$ARGUMENTS` — App name, audit mode (bundle/lighthouse/queries/compare), or specific path
