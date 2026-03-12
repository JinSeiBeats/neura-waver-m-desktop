import type { ThemeConfig, ThemeTokens } from "../types";

/**
 * Generate CSS custom properties from theme tokens.
 */
export function generateCssVars(tokens: ThemeTokens): string {
  const lines: string[] = [];

  // Colors
  for (const [key, value] of Object.entries(tokens.colors)) {
    lines.push(`  --color-${camelToKebab(key)}: ${value};`);
  }

  // Spacing
  for (const [key, value] of Object.entries(tokens.spacing)) {
    lines.push(`  --spacing-${key}: ${value};`);
  }

  // Fonts
  lines.push(`  --font-heading: ${tokens.fonts.heading};`);
  lines.push(`  --font-body: ${tokens.fonts.body};`);
  lines.push(`  --font-mono: ${tokens.fonts.mono};`);

  // Border radii
  for (const [key, value] of Object.entries(tokens.radii)) {
    lines.push(`  --radius-${key}: ${value};`);
  }

  // Shadows
  for (const [key, value] of Object.entries(tokens.shadows)) {
    lines.push(`  --shadow-${key}: ${value};`);
  }

  return lines.join("\n");
}

/**
 * Generate a complete CSS stylesheet from a theme config.
 * Includes both light and dark mode variables.
 */
export function generateThemeStylesheet(theme: ThemeConfig): string {
  const lightVars = generateCssVars(theme.tokens);

  let darkVars = "";
  if (theme.darkMode?.colors) {
    const darkTokens: ThemeTokens = {
      ...theme.tokens,
      colors: { ...theme.tokens.colors, ...theme.darkMode.colors },
    };
    darkVars = generateCssVars(darkTokens);
  }

  let css = `:root {\n${lightVars}\n}`;

  if (darkVars) {
    css += `\n\n.dark {\n${darkVars}\n}`;
  }

  return css;
}

/**
 * Generate a CSS file for a specific tenant's branding.
 */
export function generateTenantCss(
  baseTheme: ThemeConfig,
  overrides: { primaryColor?: string; accentColor?: string; customCss?: string }
): string {
  const tokens = { ...baseTheme.tokens };

  if (overrides.primaryColor) {
    tokens.colors = { ...tokens.colors, primary: overrides.primaryColor };
  }
  if (overrides.accentColor) {
    tokens.colors = { ...tokens.colors, accent: overrides.accentColor };
  }

  let css = generateThemeStylesheet({ ...baseTheme, tokens });

  if (overrides.customCss) {
    css += `\n\n/* Tenant custom CSS */\n${overrides.customCss}`;
  }

  return css;
}

function camelToKebab(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}
