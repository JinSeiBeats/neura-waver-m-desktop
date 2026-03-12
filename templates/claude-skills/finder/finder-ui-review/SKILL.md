---
name: finder-ui-review
description: Visual UI review using Chrome DevTools MCP. Takes screenshots, checks accessibility, runs Lighthouse audits, and compares across apps. Start the dev server first.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Agent
  - AskUserQuestion
  - mcp__chrome-devtools__take_screenshot
  - mcp__chrome-devtools__take_snapshot
  - mcp__chrome-devtools__navigate_page
  - mcp__chrome-devtools__list_pages
  - mcp__chrome-devtools__select_page
  - mcp__chrome-devtools__new_page
  - mcp__chrome-devtools__lighthouse_audit
  - mcp__chrome-devtools__evaluate_script
  - mcp__chrome-devtools__list_console_messages
  - mcp__chrome-devtools__resize_page
---

# Finder UI Review

Visual verification of Finder app pages using Chrome DevTools MCP. Checks rendering, accessibility, performance, and cross-app consistency.

## Prerequisites

A dev server must be running. If not:
```bash
pnpm turbo dev --filter=<app>
```

App URLs:
- FinderFinder: http://localhost:3011
- FilamentFinder: http://localhost:3012
- MachineFinder: http://localhost:3013
- ResinFinder: http://localhost:3014
- FinderAuth: http://localhost:3010

## How to Use

- `/finder-ui-review http://localhost:3013/en/machines` — Review a specific page
- `/finder-ui-review /en/collections across all apps` — Compare a page across apps
- `/finder-ui-review lighthouse http://localhost:3012` — Run performance audit
- `/finder-ui-review mobile http://localhost:3011/en` — Check mobile responsiveness
- `/finder-ui-review after my changes` — Screenshot current state of changed pages

## Review Modes

### Single Page Review
1. Navigate to the URL
2. Take a full-page screenshot
3. Check for console errors
4. Report visual issues

### Cross-App Comparison
For shared pages (collections, community, admin), compare rendering across all 4 apps:
1. Open each app's version of the page in parallel (use subagents)
2. Take screenshots of each
3. Report differences in layout, styling, or functionality

### Lighthouse Audit
1. Run `lighthouse_audit` on the target URL
2. Report scores: Performance, Accessibility, Best Practices, SEO
3. Flag any score below 80
4. List top 3 improvement suggestions

### Mobile Responsiveness
1. Resize page to mobile (375x812 — iPhone dimensions)
2. Take screenshot
3. Resize to tablet (768x1024)
4. Take screenshot
5. Report any layout issues

### Post-Change Review
1. Parse git diff to find changed component files
2. Determine which pages render those components
3. Navigate to each affected page
4. Take before/after screenshots (if a previous screenshot exists)

## Review Checklist

For each page reviewed, check:

- [ ] **Renders without errors** — No console errors, no blank screens
- [ ] **Brand color correct** — Uses the app's brand color (orange/cyan/blue/purple)
- [ ] **Navigation works** — Header, sidebar, links functional
- [ ] **Text readable** — No overflow, no truncation, proper contrast
- [ ] **Responsive** — Works at mobile, tablet, and desktop widths
- [ ] **Loading states** — Spinners/skeletons show during data fetch
- [ ] **Empty states** — Graceful handling when no data exists
- [ ] **Dark mode** — If supported, check both light and dark

## Output Format

```
UI Review: <page URL>
========================

Screenshot: [taken]
Console Errors: <none / list>
Lighthouse: Perf <score> | A11y <score> | BP <score> | SEO <score>

Issues Found:
  1. <issue description + screenshot reference>
  2. <issue description>

Verdict: PASS / NEEDS_FIXES
```

## Arguments

`$ARGUMENTS` — URL to review, or review mode (lighthouse, mobile, cross-app)
