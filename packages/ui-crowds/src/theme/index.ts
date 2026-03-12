/**
 * Theme system for @mw/ui-crowds
 *
 * Provides runtime theme switching with:
 * - Multiple built-in presets (CROWDS, Weaver, Neutral)
 * - Light/dark mode with system preference detection
 * - Persistence to localStorage
 * - Custom preset registration
 * - CSS variable generation compatible with Tailwind CSS and shadcn/ui
 *
 * @example
 * ```tsx
 * import { ThemeProvider, useTheme } from '@mw/ui-crowds/theme';
 *
 * function App() {
 *   return (
 *     <ThemeProvider defaultPreset="crowds" defaultMode="system">
 *       <YourApp />
 *     </ThemeProvider>
 *   );
 * }
 *
 * function ThemeSwitcher() {
 *   const { setPreset, setMode, availablePresets, mode } = useTheme();
 *
 *   return (
 *     <div>
 *       <select onChange={(e) => setPreset(e.target.value)}>
 *         {availablePresets.map((p) => (
 *           <option key={p.id} value={p.id}>{p.name}</option>
 *         ))}
 *       </select>
 *       <button onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>
 *         Toggle mode
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */

// Types
export type {
  Theme,
  ThemePreset,
  ThemeColors,
  ThemeSpacing,
  ThemeTypography,
  ThemeContextValue,
  ThemeProviderProps,
  ColorMode,
} from "./types";

// Context and hooks
export { ThemeContext, useTheme, useThemeOptional } from "./context";

// Provider
export { ThemeProvider } from "./provider";
export { default as ThemeProviderDefault } from "./provider";

// Presets
export {
  defaultPresets,
  getPresetById,
  crowdsPreset,
  crowdsLight,
  crowdsDark,
  weaverPreset,
  weaverLight,
  weaverDark,
  neutralPreset,
  neutralLight,
  neutralDark,
} from "./presets";

// Utilities
export {
  generateCSSFromTheme,
  applyThemeCSS,
  removeThemeCSS,
  applyDarkMode,
  getSystemColorScheme,
  subscribeToSystemColorScheme,
} from "./utils/css-generator";
