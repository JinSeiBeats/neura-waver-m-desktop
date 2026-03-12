---
name: finder-pr-review
description: Code review for Finder PRs. Checks product-key compliance, cross-app impact, translation completeness, schema safety, and code quality. Run before pushing.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__serena__find_symbol
  - mcp__serena__find_referencing_symbols
  - mcp__serena__search_for_pattern
---

# Finder PR Review

Automated code review tailored for the Finder monorepo. Checks all the things that commonly break across apps.

## How to Use

- `/finder-pr-review` — Review all uncommitted changes
- `/finder-pr-review --staged` — Review only staged changes
- `/finder-pr-review --branch` — Review all changes on current branch vs main

## Step 1: Gather Changes

```bash
# Default: all changes (staged + unstaged)
git diff --name-only

# Or if --staged
git diff --cached --name-only

# Or if --branch
git diff --name-only main...HEAD
```

Categorize changed files:

| Category | Files matching |
|----------|---------------|
| Shared code | `packages/shared/**`, `packages/config/**` |
| App code | `apps/<app>/**` |
| Schema | `**/schema.ts`, `**/product-schema.ts` |
| Translations | `**/messages/*.json` |
| Config | `Dockerfile`, `railway.toml`, `start.sh`, `package.json` |
| Tests | `**/*.test.ts`, `**/*.test.tsx` |

## Step 2: Parallel Review Agents

Launch up to 4 review agents based on what changed:

### Agent 1: Product Key Compliance (if shared code changed)
Check every changed file in `packages/shared/` for:
- Hardcoded product terms (machines, filaments, resins, finderApps)
- Direct imports from `@/db/schema` instead of `@/db/product-schema`
- Missing FinderFinder handling (hasReviews, hasOffers, hasProductFavorites)

### Agent 2: Cross-App Impact (if shared code changed)
- List all apps that import the changed shared modules
- Check if the change is backward-compatible
- If breaking: list what needs updating in each app

### Agent 3: Translation Check (if messages changed)
```bash
node tools/translation-sync/check-translations.js
```
- Verify all 10 locales have the new keys
- Check for orphaned keys (removed from code but still in messages)

### Agent 4: Code Quality
For each changed file:
- Check for TypeScript `any` types (should be avoided)
- Check for missing error handling in server actions
- Check for console.log statements (remove before PR)
- Check for TODO/FIXME comments (should be tracked as issues)
- Check that new functions have corresponding tests

## Step 3: Schema Safety (if schema changed)

If any schema.ts or migration files changed:
- Is this a shared table? → All 4 apps need matching changes
- Is it additive (new column/table) or destructive (drop/rename)?
- Destructive changes need a migration strategy
- Run: `pnpm turbo db:generate --filter=<app>` to verify migration generates cleanly

## Step 4: Build & Test Verification

```bash
# If shared code changed
pnpm turbo typecheck
pnpm turbo test
pnpm turbo build

# If only one app changed
pnpm turbo typecheck --filter=<app>
pnpm turbo test --filter=<app>
pnpm turbo build --filter=<app>
```

## Output Format

```
PR Review Report
================

Files Changed: <N> files (<N> shared, <N> app-specific)
Apps Affected: <list>

Product Key Compliance:  PASS / <N violations>
Cross-App Compatibility: PASS / NEEDS_UPDATE (<apps>)
Translation Coverage:    PASS / MISSING (<locales>)
Schema Safety:           PASS / REVIEW_NEEDED
Code Quality:            PASS / <N issues>
Build:                   PASS / FAIL
Tests:                   PASS / FAIL (<N> passed, <N> failed)
Typecheck:               PASS / FAIL

Issues:
  [BLOCK] <must fix before merge>
  [WARN]  <should fix, not blocking>
  [INFO]  <nice to know>

Ready to Push: YES / NO (fix <N> blocking issues)
```

## Arguments

`$ARGUMENTS` — Optional flags: `--staged`, `--branch`, or empty for all changes
