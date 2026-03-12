/**
 * Theme system types for @mw/ui-crowds
 * Compatible with tweakcn and shadcn/ui theming
 */

/**
 * Core semantic colors following shadcn/ui conventions
 * Values should be HSL format without the hsl() wrapper: "210 40% 98%"
 */
export interface ThemeColors {
  // Core semantic colors
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;

  // Extended palette (optional)
  success?: string;
  successForeground?: string;
  warning?: string;
  warningForeground?: string;
  info?: string;
  infoForeground?: string;

  // Sidebar colors (optional)
  sidebar?: {
    background: string;
    foreground: string;
    primary: string;
    primaryForeground: string;
    accent: string;
    accentForeground: string;
    border: string;
    ring: string;
  };

  // Chart colors (optional)
  chart?: {
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
  };
}

/**
 * Spacing and radius configuration
 */
export interface ThemeSpacing {
  radius: string;
}

/**
 * Typography configuration
 */
export interface ThemeTypography {
  fontFamily?: string;
  fontFamilyMono?: string;
}

/**
 * A complete theme definition
 */
export interface Theme {
  /** Internal theme name (kebab-case) */
  name: string;
  /** Display label for UI */
  label: string;
  /** Light or dark mode */
  mode: "light" | "dark";
  /** Color definitions */
  colors: ThemeColors;
  /** Spacing configuration */
  spacing: ThemeSpacing;
  /** Typography configuration */
  typography?: ThemeTypography;
  /** Additional raw CSS variables */
  cssVars?: Record<string, string>;
}

/**
 * A theme preset containing both light and dark variants
 */
export interface ThemePreset {
  /** Unique preset ID */
  id: string;
  /** Display name */
  name: string;
  /** Description */
  description?: string;
  /** Light mode theme */
  light: Theme;
  /** Dark mode theme */
  dark: Theme;
}

/**
 * Color mode preference
 */
export type ColorMode = "light" | "dark" | "system";

/**
 * Theme context value provided by ThemeProvider
 */
export interface ThemeContextValue {
  /** Currently active theme */
  theme: Theme;
  /** Currently active preset */
  preset: ThemePreset;
  /** Current color mode preference */
  mode: ColorMode;
  /** Resolved mode (system preference resolved to light/dark) */
  resolvedMode: "light" | "dark";
  /** Set the active preset */
  setPreset: (presetId: string) => void;
  /** Set the color mode */
  setMode: (mode: ColorMode) => void;
  /** All available presets */
  availablePresets: ThemePreset[];
  /** Register a custom preset */
  registerPreset: (preset: ThemePreset) => void;
  /** Remove a custom preset */
  unregisterPreset: (presetId: string) => void;
}

/**
 * Props for ThemeProvider component
 */
export interface ThemeProviderProps {
  children: React.ReactNode;
  /** Default preset ID (default: "crowds") */
  defaultPreset?: string;
  /** Default color mode (default: "system") */
  defaultMode?: ColorMode;
  /** LocalStorage key for persistence (default: "crowds-ui-theme") */
  storageKey?: string;
  /** Additional presets to register */
  presets?: ThemePreset[];
  /** Disable persistence to localStorage */
  disablePersistence?: boolean;
  /** CSS selector for theme application (default: ":root") */
  attribute?: string;
}
