---
name: dashboard-test
description: Generate tests for dashboard code. Creates Vitest unit tests following existing patterns.
user_invocable: true
---

# Dashboard Test

Generate Vitest tests using a quality-engineer agent.

## Steps
1. Identify the file(s) to test
2. Find existing test patterns in the codebase
3. Generate tests covering: happy path, edge cases, error handling
4. Place tests next to source files: `*.test.ts` or `*.test.tsx`
5. Run tests: `pnpm turbo test --filter={app}`

## Usage
```
/dashboard-test src/lib/theme-engine.ts
/dashboard-test packages/data-adapters/src/rest-api.ts
```
