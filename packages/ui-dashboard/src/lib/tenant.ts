import type { DashboardConfig, TenantBranding } from "../types";

/**
 * Resolve the current tenant from request context.
 */
export function resolveTenant(
  config: DashboardConfig,
  hostname: string,
  pathname: string,
  headers?: Record<string, string>
): string | null {
  if (!config.multiTenant) return null;

  switch (config.tenantResolution) {
    case "subdomain": {
      const parts = hostname.split(".");
      if (parts.length >= 3) return parts[0];
      return null;
    }
    case "path": {
      const match = pathname.match(/^\/([^/]+)/);
      return match ? match[1] : null;
    }
    case "header": {
      return headers?.["x-tenant-id"] ?? null;
    }
    default:
      return null;
  }
}

/**
 * Apply tenant branding to the theme.
 */
export function applyTenantBranding(
  baseCssVars: string,
  branding: TenantBranding
): string {
  let css = baseCssVars;
  css = css.replace(/--color-primary: [^;]+;/, `--color-primary: ${branding.primaryColor};`);
  if (branding.accentColor) {
    css = css.replace(/--color-accent: [^;]+;/, `--color-accent: ${branding.accentColor};`);
  }
  if (branding.customCss) {
    css += "\n" + branding.customCss;
  }
  return css;
}
