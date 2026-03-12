---
name: finder-refactor
description: Safe cross-app refactoring with impact analysis. Moves code to shared, renames symbols, updates re-exports, and verifies all 4 apps still build. Uses parallel verification.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__serena__find_symbol
  - mcp__serena__get_symbols_overview
  - mcp__serena__find_referencing_symbols
  - mcp__serena__rename_symbol
  - mcp__serena__replace_symbol_body
  - mcp__serena__insert_after_symbol
  - mcp__serena__search_for_pattern
---

# Finder Safe Refactor

Cross-app refactoring with impact analysis and parallel verification. Ensures changes don't break any of the 4 apps.

## How to Use

- `/finder-refactor move formatDate from machine-finder to shared`
- `/finder-refactor rename getUserById to findUserById in shared`
- `/finder-refactor extract ProductCard component to shared`
- `/finder-refactor deduplicate collection queries across apps`

## Step 1: Impact Analysis

Before any changes, understand the blast radius:

**Agent 1: Find All References**
Use Serena's `find_referencing_symbols` to find every file that uses the target symbol.

**Agent 2: Check Cross-App Usage**
Search all 4 apps for the symbol:
```bash
grep -r "functionName" apps/*/src/ --include="*.ts" --include="*.tsx" -l
grep -r "functionName" packages/*/src/ --include="*.ts" --include="*.tsx" -l
```

Present the impact analysis:
```
Impact Analysis
===============
Symbol:     <name>
Current:    <current location>
Target:     <where it's moving/how it's changing>
Referenced: <N> files across <N> apps

Affected files:
  apps/machine-finder/src/lib/utils.ts (import)
  apps/resin-finder/src/lib/utils.ts (import)
  packages/shared/src/components/Foo.tsx (usage)
  ...

Risk: LOW / MEDIUM / HIGH
```

Ask for confirmation before proceeding.

## Step 2: Refactor Plan

Based on the refactor type:

### Move to Shared
1. Copy the code to `packages/shared/src/<appropriate-dir>/`
2. Remove product-specific terms (product-key abstraction)
3. Add re-export shims in each app that uses it
4. Update imports in all referencing files
5. Remove the original from the source app

### Rename Symbol
1. Use Serena's `rename_symbol` for the definition
2. Update all references across all apps
3. Update re-export shims if the symbol is shared
4. Update translation keys if the symbol name appears in i18n

### Extract Component
1. Identify props interface from usage patterns
2. Create the shared component with generic props
3. Add product-key config props where needed
4. Create re-export shims in each app
5. Replace inline code with the shared component

### Deduplicate
1. Find all copies of the duplicated code across apps
2. Identify the "best" version (most complete, most tested)
3. Move it to shared with proper abstraction
4. Wire up all apps to use the shared version
5. Delete the duplicates

## Step 3: Apply Changes

Use Serena's symbolic editing tools for precision:
- `replace_symbol_body` for modifying function/class bodies
- `insert_after_symbol` for adding new exports
- `rename_symbol` for safe renames with reference updates

## Step 4: Parallel Verification (4 Agents)

After all changes are applied, launch verification agents for ALL apps simultaneously:

**Agent 1: FinderFinder**
```bash
pnpm turbo typecheck --filter=finderfinder && pnpm turbo build --filter=finderfinder && pnpm turbo test --filter=finderfinder
```

**Agent 2: FilamentFinder**
```bash
pnpm turbo typecheck --filter=filamenthub && pnpm turbo build --filter=filamenthub && pnpm turbo test --filter=filamenthub
```

**Agent 3: MachineFinder**
```bash
pnpm turbo typecheck --filter=machinefinder && pnpm turbo build --filter=machinefinder && pnpm turbo test --filter=machinefinder
```

**Agent 4: ResinFinder**
```bash
pnpm turbo typecheck --filter=resinhub && pnpm turbo build --filter=resinhub && pnpm turbo test --filter=resinhub
```

Also run shared package validation:
```bash
pnpm check-deps
```

## Output Format

```
Refactor Complete
=================

Change: <description>
Files Modified: <N>
Files Created:  <N>
Files Deleted:  <N>

Verification:
  FinderFinder:    PASS / FAIL
  FilamentFinder:  PASS / FAIL
  MachineFinder:   PASS / FAIL
  ResinFinder:     PASS / FAIL
  Shared Deps:     PASS / FAIL

All apps verified: YES / NO
```

## Arguments

`$ARGUMENTS` — Description of the refactoring to perform
