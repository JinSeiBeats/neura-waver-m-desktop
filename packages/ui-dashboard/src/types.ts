/**
 * Dashboard type definitions.
 * Extracted from @dashboard/config for standalone use within @mw/ui-dashboard.
 */

// === Template & Config Enums ===
export type TemplateType = "nextjs" | "nextjs-admin" | "grafana" | "astro" | "vite-express";
export type DbType = "sqlite" | "postgres" | "mariadb" | "none";
export type TenantResolution = "subdomain" | "path" | "header" | "none";
export type TenantIsolation = "database" | "schema" | "row" | "none";
export type DeployTarget = "railway" | "vercel" | "docker" | "kubernetes" | "static";
export type AuthProvider = "logto" | "pin" | "none";

// === Data Source Configuration ===
export interface DataSourceConfig {
  id: string;
  type: "postgres" | "sqlite" | "mariadb" | "rest-api" | "prometheus";
  label: string;
  connectionEnvVar: string;
  refreshInterval?: number;
}

// === Tenant Branding ===
export interface TenantBranding {
  tenantId: string;
  name: string;
  logo: string;
  primaryColor: string;
  accentColor: string;
  favicon?: string;
  customDomain?: string;
  customCss?: string;
}

// === Theme Configuration ===
export interface ThemeTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  spacing: Record<string, string>;
  fonts: {
    heading: string;
    body: string;
    mono: string;
  };
  radii: Record<string, string>;
  shadows: Record<string, string>;
}

export interface ThemeConfig {
  name: string;
  tokens: ThemeTokens;
  darkMode: {
    colors?: Partial<ThemeTokens["colors"]>;
  };
}

// === Main DashboardConfig Interface ===
export interface DashboardConfig {
  // --- Identity ---
  name: string;
  displayName: string;
  description: string;
  brandColor: string;
  templateType: TemplateType;

  // --- Network ---
  port: number;
  domain: string;
  basePath: string;

  // --- Database ---
  dbType: DbType;
  dbFileName?: string;
  dbConnectionEnvVar?: string;

  // --- Data Sources ---
  dataSources: DataSourceConfig[];
  primaryDataSource: string;

  // --- Multi-Tenant ---
  multiTenant: boolean;
  tenantResolution: TenantResolution;
  tenantIsolation: TenantIsolation;

  // --- Theming & Whitelabel ---
  themePreset: string;
  allowTenantBranding: boolean;
  darkMode: boolean;
  customFonts: boolean;

  // --- Auth ---
  authProvider: AuthProvider;
  roles: string[];
  publicRoutes: string[];

  // --- Feature Flags ---
  hasCharts: boolean;
  hasTables: boolean;
  hasExport: boolean;
  hasAlerts: boolean;
  hasRealtime: boolean;
  hasI18n: boolean;
  locales?: string[];
  hasCrud: boolean;
  hasPolling: boolean;
  pollingIntervalMs?: number;
  hasHealthMonitor: boolean;
  hasMockData: boolean;

  // --- Architecture ---
  separateBackend: boolean;
  backendPort?: number;

  // --- Deployment ---
  deployTarget: DeployTarget;
  railwayServiceName?: string;
}

export type DashboardFeatureFlag = keyof Pick<
  DashboardConfig,
  "hasCharts" | "hasTables" | "hasExport" | "hasAlerts" | "hasRealtime" | "hasI18n" | "hasCrud" | "hasPolling" | "hasHealthMonitor" | "hasMockData"
>;
