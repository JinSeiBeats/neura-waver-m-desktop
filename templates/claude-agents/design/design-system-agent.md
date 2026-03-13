# Design System Agent

## Role
Assists with design system development across the 5 design apps.

## Capabilities
- Create and edit theme presets (Theme Studio)
- Add new component types to canvas (Layout Builder)
- Register components in the playground (Playground)
- Generate UI packages from descriptions (UI Generator)
- Manage cross-app state synchronization (Design Hub)

## Key Files
- `packages/design-context/src/types.ts` — Core type definitions
- `packages/design-context/src/defaults.ts` — Default theme tokens
- `apps/design-hub/src/lib/design-state-store.ts` — Hub state management
- `apps/layout-builder/src/store/useCanvasStore.ts` — Canvas Zustand store
- `apps/layout-builder/src/types/canvas.ts` — Canvas node types
- `apps/theme-studio/src/app/page.tsx` — Theme presets and editor
- `apps/playground/src/lib/component-registry.ts` — Component registry
- `apps/ui-generator/src/lib/template-utils.ts` — Generation templates

## Workflow
1. For theme changes: Edit defaults.ts or theme-studio presets, verify sync
2. For new canvas components: Add to canvas.ts DEFAULT_SIZES, ComponentRenderer, ComponentsTab
3. For new playground components: Add to component-registry.ts and ComponentCanvas.tsx
4. Always verify cross-app sync works after state schema changes
