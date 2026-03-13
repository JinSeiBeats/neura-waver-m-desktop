---
name: design-new-component
description: Add a new component type to the Design toolkit. Walks through all registration points from type definition to canvas rendering to playground preview.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Edit
  - Write
  - Glob
  - Grep
  - Agent
---

# Add a New Component Type

Step-by-step guide to adding a new component type to the Design ecosystem. A component type must be registered in multiple places to work correctly across Layout Builder and Playground.

## How to Use

- `/design-new-component Accordion`
- `/design-new-component DataTable`
- `/design-new-component NavigationMenu`

## Prerequisites

Before starting, confirm the component name does not already exist:

```bash
grep -r "ComponentType" apps/layout-builder/src/ --include="*.ts" --include="*.tsx" | head -20
```

## Step 1: Add to ComponentType Union

File: `apps/layout-builder/src/types/canvas.ts` (or wherever the ComponentType union is defined)

Add the new type to the union:

```typescript
// Before
export type ComponentType =
  | 'Button'
  | 'Card'
  | 'Input'
  // ... existing types

// After
export type ComponentType =
  | 'Button'
  | 'Card'
  | 'Input'
  // ... existing types
  | 'Accordion'  // <-- add here, alphabetical order
```

After this change, TypeScript will flag every switch/map that needs updating. Use those errors as your checklist.

## Step 2: Add DEFAULT_SIZES Entry

File: same file or the constants file where `DEFAULT_SIZES` is defined.

Every component type needs a default width and height for when it is first dropped onto the canvas:

```typescript
export const DEFAULT_SIZES: Record<ComponentType, { width: number; height: number }> = {
  // ... existing entries
  Accordion: { width: 320, height: 200 },
};
```

Choose sizes that make sense for the component's typical usage. Reference existing components for guidance:
- Small widgets (Badge, Button): ~120x40
- Medium components (Card, Input): ~320x200
- Large containers (Table, Form): ~480x400

## Step 3: Add Case in ComponentRenderer

File: `apps/layout-builder/src/components/canvas/ComponentRenderer.tsx` (or similar)

Add a render case for the new component type:

```typescript
switch (node.type) {
  // ... existing cases
  case 'Accordion':
    return (
      <div className="border rounded-lg overflow-hidden">
        <div className="flex items-center justify-between p-3 bg-muted">
          <span className="font-medium text-sm">Accordion Item</span>
          <ChevronDown className="h-4 w-4" />
        </div>
        <div className="p-3 text-sm text-muted-foreground">
          Accordion content goes here.
        </div>
      </div>
    );
}
```

The renderer should show a representative preview of the component, not a fully interactive version. Use Tailwind classes and the design tokens (not hardcoded colors).

## Step 4: Add to ComponentsTab Category

File: `apps/layout-builder/src/components/sidebar/ComponentsTab.tsx` (or similar)

Components are organized into categories in the sidebar panel. Add the new component to the appropriate category:

```typescript
const COMPONENT_CATEGORIES = [
  {
    name: 'Layout',
    components: ['Container', 'Grid', 'Stack', /* ... */],
  },
  {
    name: 'Data Display',
    components: ['Card', 'Badge', 'Table', 'Accordion'], // <-- add here
  },
  // ... other categories
];
```

Categories to choose from (typical):
- **Layout** -- Container, Grid, Stack, Divider, Spacer
- **Forms** -- Input, Select, Textarea, Checkbox, Radio, Switch
- **Data Display** -- Card, Badge, Table, Avatar, Accordion
- **Feedback** -- Alert, Toast, Progress, Skeleton
- **Navigation** -- Tabs, Breadcrumb, Pagination, Menu

## Step 5: Register in Playground Component Registry

File: `apps/playground/src/lib/component-registry.ts` (or similar)

The Playground shows live previews of each component type across all 4 design system variants. Register the new component:

```typescript
export const componentRegistry = [
  // ... existing entries
  {
    name: 'Accordion',
    category: 'Data Display',
    render: (variant: DesignSystemVariant) => <AccordionPreview variant={variant} />,
  },
];
```

Create the preview component in `apps/playground/src/components/previews/AccordionPreview.tsx`:

```typescript
export function AccordionPreview({ variant }: { variant: DesignSystemVariant }) {
  return (
    <div className="space-y-1">
      <div className="border rounded-lg">
        <button className="w-full flex items-center justify-between p-3 text-sm font-medium">
          Section 1
          <ChevronDown className="h-4 w-4" />
        </button>
        <div className="px-3 pb-3 text-sm text-muted-foreground">
          Content for section 1.
        </div>
      </div>
      <div className="border rounded-lg">
        <button className="w-full flex items-center justify-between p-3 text-sm font-medium">
          Section 2
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
```

## Step 6: (Optional) Add to UI Generator Templates

File: `apps/ui-generator/src/templates/` (or similar)

If the component should be available for AI-generated layouts, add a template entry:

```typescript
{
  type: 'Accordion',
  prompt: 'FAQ section with expandable items',
  template: `<Accordion items={[...]} />`,
}
```

## Verification

After all changes, run:

```bash
# TypeScript should pass with no errors
pnpm turbo typecheck

# Build all apps
pnpm turbo build

# Start dev and visually verify
pnpm turbo dev
```

Check these manually:
1. Open Layout Builder (:3003) -- new component appears in sidebar
2. Drag it onto canvas -- renders at correct default size
3. Open Playground (:3001) -- new component preview shows in all 4 variants
4. Resize and move the component on canvas -- behaves correctly

## Arguments

`$ARGUMENTS` -- Name of the new component type (e.g., `Accordion`, `DataTable`)
