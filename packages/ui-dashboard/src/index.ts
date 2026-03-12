// === Types ===
export type {
  DashboardConfig,
  DashboardFeatureFlag,
  DataSourceConfig,
  TenantBranding,
  ThemeConfig,
  ThemeTokens,
  TemplateType,
  DbType,
  TenantResolution,
  TenantIsolation,
  DeployTarget,
  AuthProvider,
} from "./types";

// === Components — Layout ===
export { Breadcrumbs } from "./components/layout/breadcrumbs";
export { Sidebar } from "./components/layout/sidebar";
export type { NavItem } from "./components/layout/sidebar";
export { TopNav } from "./components/layout/top-nav";

// === Components — Widgets ===
export { KPICard } from "./components/widgets/kpi-card";
export { GlassCard } from "./components/widgets/glass-card";
export { StatCard } from "./components/widgets/stat-card";
export { LedIndicator } from "./components/widgets/led-indicator";
export type { LedStatus } from "./components/widgets/led-indicator";
export { StatusChip } from "./components/widgets/status-chip";
export { PriorityBadge } from "./components/widgets/priority-badge";
export { DetailDrawer } from "./components/widgets/detail-drawer";
export { FilterBar } from "./components/widgets/filter-bar";
export type { FilterConfig } from "./components/widgets/filter-bar";
export { CustomTooltip } from "./components/widgets/custom-tooltip";

// === Components — Auth ===
export { SessionGuard } from "./components/auth/session-guard";

// === Components — Tenant ===
export { TenantProvider, useTenant } from "./components/tenant/tenant-provider";

// === Lib ===
export { cn, formatNumber, formatCurrency, formatPercent, formatRelativeTime, truncate, generateId } from "./lib/utils";
export { createRoleChecker } from "./lib/roles";
export type { RoleChecker } from "./lib/roles";
export { resolveTheme, themeToCssVars } from "./lib/theme-engine";
export { resolveTenant, applyTenantBranding } from "./lib/tenant";
export { logger } from "./lib/logger";

// === Stores ===
export { useSidebarStore } from "./stores/sidebar-store";
export { useThemeStore } from "./stores/theme-store";

// === Hooks ===
export { useMediaQuery } from "./hooks/use-media-query";
export { useDebounce } from "./hooks/use-debounce";
export { usePolling } from "./hooks/use-polling";
export { useFilters, getDefaultPresets } from "./hooks/use-filters";

// === Theme (re-export for convenience; also available via "./theme" export) ===
export {
  defaultTheme,
  corporateTheme,
  minimalTheme,
  darkGlassTheme,
  generateCssVars,
  generateThemeStylesheet,
  generateTenantCss,
  resolveThemePreset,
  resolveThemeWithTenant,
  registerThemePreset,
  getAvailablePresets,
} from "./theme/index";
