import type { ThemeConfig, ThemeTokens } from "../types";

/**
 * Resolve a theme with optional tenant overrides.
 */
export function resolveTheme(
  baseTheme: ThemeConfig,
  overrides?: { primaryColor?: string; accentColor?: string }
): ThemeConfig {
  if (!overrides) return baseTheme;

  return {
    ...baseTheme,
    tokens: {
      ...baseTheme.tokens,
      colors: {
        ...baseTheme.tokens.colors,
        ...(overrides.primaryColor && { primary: overrides.primaryColor }),
        ...(overrides.accentColor && { accent: overrides.accentColor }),
      },
    },
  };
}

/**
 * Convert theme tokens to CSS custom properties string.
 */
export function themeToCssVars(tokens: ThemeTokens): string {
  const vars: string[] = [];

  for (const [key, value] of Object.entries(tokens.colors)) {
    vars.push(`--color-${kebab(key)}: ${value};`);
  }
  for (const [key, value] of Object.entries(tokens.spacing)) {
    vars.push(`--spacing-${key}: ${value};`);
  }
  vars.push(`--font-heading: ${tokens.fonts.heading};`);
  vars.push(`--font-body: ${tokens.fonts.body};`);
  vars.push(`--font-mono: ${tokens.fonts.mono};`);
  for (const [key, value] of Object.entries(tokens.radii)) {
    vars.push(`--radius-${key}: ${value};`);
  }
  for (const [key, value] of Object.entries(tokens.shadows)) {
    vars.push(`--shadow-${key}: ${value};`);
  }

  return vars.join("\n");
}

function kebab(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}
