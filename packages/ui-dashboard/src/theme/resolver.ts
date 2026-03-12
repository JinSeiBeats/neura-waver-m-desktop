import type { ThemeConfig, TenantBranding } from "../types";
import { defaultTheme } from "./presets/default";
import { corporateTheme } from "./presets/corporate";
import { minimalTheme } from "./presets/minimal";
import { darkGlassTheme } from "./presets/dark-glass";

const presets: Record<string, ThemeConfig> = {
  default: defaultTheme,
  corporate: corporateTheme,
  minimal: minimalTheme,
  "dark-glass": darkGlassTheme,
};

/**
 * Resolve a theme by preset name.
 */
export function resolveThemePreset(name: string): ThemeConfig {
  const theme = presets[name];
  if (!theme) {
    console.warn(`Unknown theme preset "${name}", falling back to default`);
    return defaultTheme;
  }
  return theme;
}

/**
 * Resolve a theme with tenant branding overrides applied.
 */
export function resolveThemeWithTenant(
  presetName: string,
  branding?: TenantBranding | null
): ThemeConfig {
  const base = resolveThemePreset(presetName);

  if (!branding) return base;

  return {
    ...base,
    tokens: {
      ...base.tokens,
      colors: {
        ...base.tokens.colors,
        primary: branding.primaryColor ?? base.tokens.colors.primary,
        accent: branding.accentColor ?? base.tokens.colors.accent,
      },
    },
  };
}

/**
 * Register a custom theme preset.
 */
export function registerThemePreset(name: string, theme: ThemeConfig): void {
  presets[name] = theme;
}

/**
 * Get all available theme preset names.
 */
export function getAvailablePresets(): string[] {
  return Object.keys(presets);
}
