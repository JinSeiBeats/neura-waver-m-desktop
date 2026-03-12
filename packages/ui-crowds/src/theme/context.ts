/**
 * Theme context for @mw/ui-crowds
 */

import { createContext, useContext } from "react";
import type { ThemeContextValue } from "./types";

/**
 * React context for theme state
 */
export const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Hook to access theme context
 * @throws Error if used outside ThemeProvider
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

/**
 * Hook to access theme context with optional fallback
 * Returns null if used outside ThemeProvider
 */
export function useThemeOptional(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
