---
name: design-test
description: Run and manage tests for the Design ecosystem. Covers per-app testing, theme token completeness, component rendering, SSE state sync, and snapshot tests.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
---

# Design Test Runner

Run tests across the Design monorepo. Supports full suite, per-app filtering, and specific test categories like theme tokens, component rendering, and SSE sync.

## How to Use

- `/design-test` -- Run all tests
- `/design-test playground` -- Tests for a single app
- `/design-test tokens` -- Theme token completeness check
- `/design-test components` -- Component rendering tests
- `/design-test sse` -- SSE state sync tests
- `/design-test snapshots` -- Update snapshot tests

## Step 1: Run Full Test Suite

```bash
pnpm turbo test
```

This runs tests across all apps and packages in dependency order. If a shared package test fails, it blocks downstream app tests.

## Step 2: Run Tests for a Single App

Use Turborepo's `--filter` flag to isolate a specific app:

```bash
# Test only the playground app
pnpm turbo test --filter=playground

# Test only the layout-builder app
pnpm turbo test --filter=layout-builder

# Test only the shared context package
pnpm turbo test --filter=@design/context
```

App test directories:
- `apps/design-hub/src/__tests__/` or `apps/design-hub/tests/`
- `apps/playground/src/__tests__/`
- `apps/theme-studio/src/__tests__/`
- `apps/layout-builder/src/__tests__/`
- `apps/ui-generator/src/__tests__/`
- `packages/context/src/__tests__/`

## Step 3: Theme Token Completeness

Verify that all 19 required HSL tokens are defined in every preset. This catches presets with missing tokens that would cause unstyled components.

```bash
# List all presets and count their token keys
grep -A 25 "light:" apps/theme-studio/src/lib/presets.ts | grep -c ":"
```

The 19 required tokens:

```
primary, secondary, accent, background, foreground,
card, card-foreground, popover, popover-foreground,
muted, muted-foreground, border, input, ring,
destructive, destructive-foreground, success, warning, info
```

Write a test that validates completeness:

```typescript
import { presets } from '../lib/presets';

const REQUIRED_TOKENS = [
  'primary', 'secondary', 'accent', 'background', 'foreground',
  'card', 'card-foreground', 'popover', 'popover-foreground',
  'muted', 'muted-foreground', 'border', 'input', 'ring',
  'destructive', 'destructive-foreground', 'success', 'warning', 'info',
];

describe('Theme Presets', () => {
  presets.forEach((preset) => {
    describe(preset.name, () => {
      it('has all 19 tokens in light variant', () => {
        REQUIRED_TOKENS.forEach((token) => {
          expect(preset.light[token]).toBeDefined();
          expect(preset.light[token]).toMatch(/^\d+ \d+% \d+%$/);
        });
      });

      it('has all 19 tokens in dark variant', () => {
        REQUIRED_TOKENS.forEach((token) => {
          expect(preset.dark[token]).toBeDefined();
          expect(preset.dark[token]).toMatch(/^\d+ \d+% \d+%$/);
        });
      });
    });
  });
});
```

## Step 4: Component Rendering Tests

Test that every registered component type renders without crashing:

```typescript
import { render } from '@testing-library/react';
import { ComponentRenderer } from '../components/canvas/ComponentRenderer';

const ALL_COMPONENT_TYPES = [
  'Button', 'Card', 'Input', /* ... all 23 types */
];

describe('ComponentRenderer', () => {
  ALL_COMPONENT_TYPES.forEach((type) => {
    it(`renders ${type} without crashing`, () => {
      const node = {
        id: 'test-1',
        type,
        x: 0, y: 0,
        width: 200, height: 100,
      };
      const { container } = render(<ComponentRenderer node={node} />);
      expect(container.firstChild).toBeTruthy();
    });
  });
});
```

## Step 5: SSE State Sync Tests

Test the SSE client behavior (unit tests, no actual server needed):

```typescript
import { createSSEClient } from '@design/context';

describe('SSE Client', () => {
  it('connects to the correct endpoint', () => {
    const client = createSSEClient('http://localhost:3006/api/sse');
    expect(client.url).toBe('http://localhost:3006/api/sse');
  });

  it('skips echo messages from self', () => {
    const handler = vi.fn();
    // Simulate receiving a message with lastUpdatedBy === self
    const message = { lastUpdatedBy: 'theme-studio', version: 5 };
    // The handler should NOT be called for self-origin messages
  });

  it('increments local version on received update', () => {
    // Verify version tracking logic
  });
});
```

## Step 6: Snapshot Tests for Component Previews

Playground component previews should have snapshot tests to catch unintended visual regressions:

```bash
# Run snapshot tests
pnpm turbo test --filter=playground

# Update snapshots after intentional changes
pnpm turbo test --filter=playground -- --update
```

If snapshot tests do not exist yet, create them:

```typescript
import { render } from '@testing-library/react';
import { ButtonPreview } from '../components/previews/ButtonPreview';

describe('Component Previews', () => {
  const variants = ['default', 'fluent', 'material', 'swiss'] as const;

  variants.forEach((variant) => {
    it(`ButtonPreview renders correctly for ${variant}`, () => {
      const { container } = render(<ButtonPreview variant={variant} />);
      expect(container).toMatchSnapshot();
    });
  });
});
```

## Output Format

```
Design Test Report
==================

Full Suite:     <N> passed, <N> failed, <N> skipped
  design-hub:      PASS / FAIL (<N> tests)
  playground:      PASS / FAIL (<N> tests)
  theme-studio:    PASS / FAIL (<N> tests)
  layout-builder:  PASS / FAIL (<N> tests)
  ui-generator:    PASS / FAIL (<N> tests)
  @design/context: PASS / FAIL (<N> tests)

Token Check:    <N>/<N> presets have all 19 tokens
Component Check: <N>/<N> component types render without error
Snapshots:      <N> passed, <N> updated, <N> obsolete

Failures:
  1. <test name> -- <error summary>
  2. <test name> -- <error summary>
```

## Arguments

`$ARGUMENTS` -- Optional scope: app name, `tokens`, `components`, `sse`, `snapshots`, or empty for full suite
