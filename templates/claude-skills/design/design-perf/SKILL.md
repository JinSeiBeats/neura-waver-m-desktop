---
name: design-perf
description: Performance optimization for the Design ecosystem. Covers SSE reconnect tuning, canvas rendering for large node counts, React.memo strategies, lazy loading, and bundle size monitoring.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__chrome-devtools__lighthouse_audit
  - mcp__chrome-devtools__evaluate_script
  - mcp__chrome-devtools__performance_start_trace
  - mcp__chrome-devtools__performance_stop_trace
  - mcp__chrome-devtools__performance_analyze_insight
  - mcp__chrome-devtools__take_screenshot
---

# Design Performance Optimization

Diagnose and fix performance issues across the Design ecosystem. Focuses on the most common bottlenecks: SSE reconnect storms, canvas rendering with many nodes, unnecessary re-renders, and large bundles.

## How to Use

- `/design-perf` -- Full performance audit across all apps
- `/design-perf canvas` -- Layout Builder canvas performance
- `/design-perf sse` -- SSE connection and reconnect analysis
- `/design-perf bundle` -- Bundle size analysis
- `/design-perf lighthouse` -- Run Lighthouse on all apps

## SSE Reconnect Backoff Tuning

When the Hub goes down briefly, all connected apps try to reconnect simultaneously. Without backoff, this creates a reconnect storm.

### Diagnose

Check the current reconnect behavior:

```bash
grep -r "reconnect\|retry\|backoff\|setTimeout" packages/context/src/sse-client.ts
```

### Recommended Pattern

The SSE client should use exponential backoff with jitter:

```typescript
// Good: exponential backoff with jitter
const BASE_DELAY = 1000;    // 1 second
const MAX_DELAY = 30000;    // 30 seconds
const JITTER = 0.3;         // +/- 30% randomization

function getReconnectDelay(attempt: number): number {
  const delay = Math.min(BASE_DELAY * Math.pow(2, attempt), MAX_DELAY);
  const jitter = delay * JITTER * (Math.random() * 2 - 1);
  return delay + jitter;
}
```

If the current implementation uses a fixed delay (e.g., `setTimeout(reconnect, 1000)`), this is a problem. Five apps reconnecting at exactly 1-second intervals will hit the Hub simultaneously.

## Canvas Render Optimization

Layout Builder can slow down with 100+ nodes on the canvas. The main bottleneck is re-rendering all nodes on every interaction.

### Diagnose

```bash
# Check if canvas components use React.memo
grep -r "React.memo\|memo(" apps/layout-builder/src/components/canvas/ --include="*.tsx"

# Check if individual node rendering is isolated
grep -r "shouldComponentUpdate\|areEqual\|useMemo" apps/layout-builder/src/components/canvas/ --include="*.tsx"
```

### Optimization Strategies

**1. Memoize individual canvas nodes:**

```typescript
// Each node should be wrapped in React.memo with a custom comparator
const CanvasNode = React.memo(function CanvasNode({ node, isSelected }: Props) {
  return <div>...</div>;
}, (prev, next) => {
  return prev.node.id === next.node.id
    && prev.node.x === next.node.x
    && prev.node.y === next.node.y
    && prev.node.width === next.node.width
    && prev.node.height === next.node.height
    && prev.isSelected === next.isSelected;
});
```

**2. Virtualize off-screen nodes:**

For canvases with 100+ nodes, only render nodes within the visible viewport:

```typescript
const visibleNodes = nodes.filter(node => {
  const nodeRight = node.x + node.width;
  const nodeBottom = node.y + node.height;
  return nodeRight >= viewport.x
    && node.x <= viewport.x + viewport.width
    && nodeBottom >= viewport.y
    && node.y <= viewport.y + viewport.height;
});
```

**3. Throttle zoom/pan updates:**

Zoom and pan events fire at 60fps. Throttle canvas re-renders to 30fps during continuous interaction:

```typescript
const throttledSetViewport = useMemo(
  () => throttle((viewport) => setViewport(viewport), 33), // ~30fps
  []
);
```

## React.memo for Component Previews

Playground renders 15+ component previews simultaneously. Each preview should be memoized:

```bash
# Check current memoization in playground
grep -r "React.memo\|memo(" apps/playground/src/components/ --include="*.tsx" | wc -l
```

Every preview component should use `React.memo`. The variant prop changes infrequently, so memoization prevents unnecessary re-renders when other state changes.

## Lazy Loading Design System Variants

Each design system variant (default, fluent, material, swiss) has its own styles and components. Load them on demand:

```typescript
// Instead of importing all variants upfront
const variantModules = {
  default: () => import('./variants/default'),
  fluent:  () => import('./variants/fluent'),
  material: () => import('./variants/material'),
  swiss:   () => import('./variants/swiss'),
};

// Load only the active variant
const activeModule = await variantModules[activeVariant]();
```

Check if variants are currently lazy-loaded:

```bash
grep -r "dynamic\|lazy\|import(" apps/playground/src/ --include="*.ts" --include="*.tsx" | grep -i "variant"
```

## Bundle Size Monitoring

Check the output size of each app after build:

```bash
pnpm turbo build

# Check .next output sizes
for app_dir in apps/*/; do
  app=$(basename "$app_dir")
  if [ -d "$app_dir/.next" ]; then
    size=$(du -sh "$app_dir/.next" 2>/dev/null | cut -f1)
    echo "$app: $size"
  fi
done
```

Target sizes:
- design-hub: < 500KB (mostly SSE server + launcher grid)
- playground: < 1MB (4 variant bundles)
- theme-studio: < 800KB (color pickers + undo/redo)
- layout-builder: < 1.2MB (canvas engine + 23 component renderers)
- ui-generator: < 1MB (template engine + generation logic)

If any app exceeds its target, use `@next/bundle-analyzer` to find the culprit:

```bash
ANALYZE=true pnpm turbo build --filter=<app>
```

## Lighthouse Audit

Run Lighthouse on all running apps:

```bash
# Start dev servers first if not running
pnpm turbo dev
```

Then use Chrome DevTools MCP `lighthouse_audit` on each app URL. Target scores:
- Performance: > 80
- Accessibility: > 90
- Best Practices: > 90

## Output Format

```
Design Performance Report
=========================

SSE:
  Reconnect strategy:  exponential backoff / fixed delay [WARN]
  Max connections:      5 / <actual>

Canvas (Layout Builder):
  Node memoization:    [OK] / [MISSING]
  Viewport culling:    [OK] / [MISSING]
  Zoom throttling:     [OK] / [MISSING]

Bundle Sizes:
  design-hub:      <size> [OK] / [OVER]
  playground:      <size> [OK] / [OVER]
  theme-studio:    <size> [OK] / [OVER]
  layout-builder:  <size> [OK] / [OVER]
  ui-generator:    <size> [OK] / [OVER]

Lighthouse (if run):
  <app>: Perf <score> | A11y <score> | BP <score>

Top 3 Recommendations:
  1. <recommendation>
  2. <recommendation>
  3. <recommendation>
```

## Arguments

`$ARGUMENTS` -- Optional scope: `canvas`, `sse`, `bundle`, `lighthouse`, or empty for full audit
