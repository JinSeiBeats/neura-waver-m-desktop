/**
 * CSS variable generation utilities for theme system
 * Generates CSS custom properties compatible with Tailwind CSS and shadcn/ui
 */

import type { Theme, ThemeColors } from "../types";

/**
 * Mapping from ThemeColors keys to CSS variable names
 */
const colorKeyToCSSVar: Record<keyof ThemeColors, string | null> = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  cardForeground: "--card-foreground",
  popover: "--popover",
  popoverForeground: "--popover-foreground",
  primary: "--primary",
  primaryForeground: "--primary-foreground",
  secondary: "--secondary",
  secondaryForeground: "--secondary-foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  accent: "--accent",
  accentForeground: "--accent-foreground",
  destructive: "--destructive",
  destructiveForeground: "--destructive-foreground",
  border: "--border",
  input: "--input",
  ring: "--ring",
  success: "--success",
  successForeground: "--success-foreground",
  warning: "--warning",
  warningForeground: "--warning-foreground",
  info: "--info",
  infoForeground: "--info-foreground",
  // Complex objects handled separately
  sidebar: null,
  chart: null,
};

/**
 * Generate CSS custom properties string from a theme
 */
export function generateCSSFromTheme(theme: Theme): string {
  const vars: string[] = [];

  // Core colors
  for (const [key, value] of Object.entries(theme.colors)) {
    const cssVar = colorKeyToCSSVar[key as keyof ThemeColors];
    if (cssVar && typeof value === "string") {
      vars.push(`${cssVar}: ${value};`);
    }
  }

  // Sidebar colors
  if (theme.colors.sidebar) {
    const sidebar = theme.colors.sidebar;
    vars.push(`--sidebar-background: ${sidebar.background};`);
    vars.push(`--sidebar-foreground: ${sidebar.foreground};`);
    vars.push(`--sidebar-primary: ${sidebar.primary};`);
    vars.push(`--sidebar-primary-foreground: ${sidebar.primaryForeground};`);
    vars.push(`--sidebar-accent: ${sidebar.accent};`);
    vars.push(`--sidebar-accent-foreground: ${sidebar.accentForeground};`);
    vars.push(`--sidebar-border: ${sidebar.border};`);
    vars.push(`--sidebar-ring: ${sidebar.ring};`);
  }

  // Chart colors
  if (theme.colors.chart) {
    const chart = theme.colors.chart;
    vars.push(`--chart-1: ${chart[1]};`);
    vars.push(`--chart-2: ${chart[2]};`);
    vars.push(`--chart-3: ${chart[3]};`);
    vars.push(`--chart-4: ${chart[4]};`);
    vars.push(`--chart-5: ${chart[5]};`);
  }

  // Spacing
  vars.push(`--radius: ${theme.spacing.radius};`);

  // Typography
  if (theme.typography?.fontFamily) {
    vars.push(`--font-sans: ${theme.typography.fontFamily};`);
  }
  if (theme.typography?.fontFamilyMono) {
    vars.push(`--font-mono: ${theme.typography.fontFamilyMono};`);
  }

  // Additional raw CSS vars
  if (theme.cssVars) {
    for (const [key, value] of Object.entries(theme.cssVars)) {
      vars.push(`${key}: ${value};`);
    }
  }

  return vars.join("\n  ");
}

/**
 * Apply theme CSS variables to the document
 */
export function applyThemeCSS(css: string, selector = ":root"): void {
  if (typeof document === "undefined") return;

  const styleId = "crowds-ui-theme-vars";
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;

  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }

  styleEl.textContent = `${selector} {\n  ${css}\n}`;
}

/**
 * Remove theme CSS from document
 */
export function removeThemeCSS(): void {
  if (typeof document === "undefined") return;

  const styleEl = document.getElementById("crowds-ui-theme-vars");
  if (styleEl) {
    styleEl.remove();
  }
}

/**
 * Apply dark mode class to document
 */
export function applyDarkMode(isDark: boolean): void {
  if (typeof document === "undefined") return;

  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

/**
 * Get system color scheme preference
 */
export function getSystemColorScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Subscribe to system color scheme changes
 */
export function subscribeToSystemColorScheme(
  callback: (mode: "light" | "dark") => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const handler = (e: MediaQueryListEvent) => {
    callback(e.matches ? "dark" : "light");
  };

  mediaQuery.addEventListener("change", handler);
  return () => mediaQuery.removeEventListener("change", handler);
}
