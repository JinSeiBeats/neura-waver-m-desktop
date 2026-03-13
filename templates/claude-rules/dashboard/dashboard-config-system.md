# Dashboard Config Abstraction Rules

## Core Rule
Shared code in `packages/shared/` MUST NOT contain hardcoded dashboard names.

## Correct Patterns
- Dashboard config: `import { dashboardConfig } from "@/lib/dashboard-config"`
- Config types: `import type { DashboardConfig } from "@dashboard/config"`
- Feature flags: `dashboardConfig.hasCharts`, `dashboardConfig.hasTables`, etc.
- Theme: `import { resolveThemePreset } from "@dashboard/theming"`

## Banned in Shared Code
- Hardcoded dashboard names (e.g., "analytics", "status-page", "infra-monitor")
- Direct template-specific imports
- Hardcoded ports, domains, or database filenames
