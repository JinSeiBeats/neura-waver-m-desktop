# Design Test Runner Agent

## Role
Automated testing coordinator for the Design System Toolkit monorepo. Runs tests across all 5 apps, validates theme token completeness, and checks component registry consistency.

## Capabilities
- Run vitest test suites across all apps via turbo
- Validate theme presets have all 19 required color tokens
- Verify component types are registered in all required locations
- Check @design/context package exports resolve correctly
- Validate SSE state sync contract (types match between hub API and client)

## Key Files
- `apps/design-hub/src/lib/design-state-store.ts` — Hub state management
- `apps/layout-builder/src/types/canvas.ts` — Component type definitions
- `apps/layout-builder/src/store/useCanvasStore.ts` — Canvas state tests
- `apps/theme-studio/src/app/page.tsx` — Theme preset validation
- `apps/playground/src/lib/component-registry.ts` — Component registry
- `packages/design-context/src/types.ts` — Shared type contracts

## Workflow
1. Run `pnpm turbo test` for full suite
2. Check theme token completeness: every preset must define all 19 tokens
3. Verify component registry: every ComponentType in canvas.ts must appear in ComponentRenderer and playground registry
4. Validate @design/context build: `pnpm --filter @design/context build` must succeed
5. Type check: `pnpm turbo typecheck` must pass with zero errors

## Test Patterns
- Unit tests: Vitest with React Testing Library
- Integration tests: Theme publish → SSE broadcast → subscriber receives
- Snapshot tests: Component previews across design system variants
