# Widget System Conventions

## Widget Registry

- All dashboard widgets must be registered in the widget registry (`src/widgets/registry.ts`)
- Never render a widget directly — always look it up via `getWidget(id)` from the registry
- Widget IDs are kebab-case strings (e.g. `user-growth-chart`, `role-distribution-pie`)
- Registry entry shape:

```ts
{
  id: string;
  label: string;
  description: string;
  component: React.LazyExoticComponent<WidgetComponent>;
  permissions: string[];   // roles that can see this widget
  defaultSize: "sm" | "md" | "lg" | "full";
}
```

## Lazy Loading

- All widget components MUST be lazy-loaded via `React.lazy()` — never static imports in the registry
- The registry file must not import widget implementations directly
- Use a `<Suspense fallback={<WidgetSkeleton />}>` wrapper at the render site

## Data Fetching

- Widgets fetch their own data — they do NOT accept pre-fetched data as props (except initial hydration)
- Use a standardized `useWidgetData(queryFn, { refreshInterval })` hook for consistency
- Widgets must handle three states: loading, error, and data
- Do NOT fetch data in the widget registry or layout system

## Permissions

- Each widget declares the roles that may view it via the `permissions` field in the registry
- The layout renderer filters the widget list against the current user's role before rendering
- Never hide widgets by CSS — remove them from the rendered set entirely

## Widget Component Contract

```ts
interface WidgetProps {
  config?: Record<string, unknown>;  // widget-specific config from user settings
  onError?: (err: Error) => void;
}
```

- Widgets must be self-contained — no global state mutations
- Widgets may use shared hooks and UI components, but must not import from other widget directories
