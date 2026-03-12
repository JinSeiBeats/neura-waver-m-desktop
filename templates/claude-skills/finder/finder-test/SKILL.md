---
name: finder-test
description: Write tests for Finder monorepo code. Generates Vitest unit tests, component tests, and integration tests following existing patterns. Handles shared vs app-specific test placement.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Agent
  - mcp__serena__find_symbol
  - mcp__serena__get_symbols_overview
---

# Finder Test Writer

Generate well-structured tests for the Finder monorepo using Vitest. Follows existing test patterns and conventions.

## How to Use

- `/finder-test apps/machine-finder/src/lib/utils.ts`
- `/finder-test packages/shared/src/db/queries/user-queries.ts`
- `/finder-test the collection favoriting flow`
- `/finder-test all untested files in packages/shared/src/lib/`

## Step 1: Analyze What Needs Testing

Parse `$ARGUMENTS`:
- If a file path: read the file and generate tests for its exports
- If a feature/flow description: find relevant files and generate integration tests
- If "untested files in X": scan for files without corresponding test files

### Find Existing Test Patterns

Launch an Explore agent to find existing test examples:
```
Find test files in the codebase. Look for:
- *.test.ts, *.test.tsx, *.spec.ts files
- vitest.config.ts files
- Test utilities and helpers
Report the patterns used (describe/it structure, mocking approach, etc.)
```

## Step 2: Determine Test Location

| Source File Location | Test File Location |
|---------------------|-------------------|
| `packages/shared/src/lib/foo.ts` | `packages/shared/src/lib/__tests__/foo.test.ts` |
| `packages/shared/src/db/queries/bar.ts` | `packages/shared/src/db/queries/__tests__/bar.test.ts` |
| `apps/<app>/src/lib/foo.ts` | `apps/<app>/src/lib/__tests__/foo.test.ts` |
| `apps/<app>/src/components/Foo.tsx` | `apps/<app>/src/components/__tests__/Foo.test.tsx` |
| `apps/<app>/src/actions/foo.ts` | `apps/<app>/src/actions/__tests__/foo.test.ts` |

Convention: tests go in a `__tests__/` directory adjacent to the source file.

## Step 3: Generate Tests

### Test Structure Template

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

// Import the module under test
import { functionName } from "../module-name";

// Mock dependencies (if needed)
vi.mock("@/db", () => ({
  db: {
    query: { tableName: { findFirst: vi.fn(), findMany: vi.fn() } },
    select: vi.fn(),
    insert: vi.fn(),
  },
}));

describe("functionName", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle the basic case", () => {
    const result = functionName(input);
    expect(result).toBe(expected);
  });

  it("should handle edge case: empty input", () => {
    const result = functionName(null);
    expect(result).toBeNull();
  });

  it("should handle edge case: invalid input", () => {
    expect(() => functionName(badInput)).toThrow();
  });
});
```

### What to Test

For **utility functions**: input/output, edge cases, error conditions
For **database queries**: mock the db, verify correct query construction
For **server actions**: mock auth + db, test authorization and data flow
For **components**: render output, user interactions, conditional rendering
For **API routes**: request/response shape, auth checks, error responses

### FinderFinder Edge Cases

Always include tests for FinderFinder's special behavior:
- No reviews (hasReviews = false)
- No offers (hasOffers = false)
- No product favorites (hasProductFavorites = false)
- Roles: only user, moderator, admin (no manufacturer, no super_admin)

## Step 4: Run Tests

After writing tests, verify they pass:

```bash
# For shared package tests
pnpm turbo test --filter=@finder/shared

# For app-specific tests
pnpm turbo test --filter=<app-package-name>
```

If tests fail, diagnose and fix before completing.

## Step 5: Coverage Report

Show what was tested:
```
Test Summary
============
File:      <source file>
Tests:     <test file path>
Cases:     <N> tests written
Coverage:  <functions/branches covered>

Tested:
  [x] Basic functionality
  [x] Edge cases (empty, null, invalid)
  [x] Error handling
  [x] FinderFinder special case (if applicable)
  [ ] <anything not covered and why>
```

## Arguments

`$ARGUMENTS` — File path, function name, or feature description to test
