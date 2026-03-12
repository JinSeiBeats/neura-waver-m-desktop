"use client";

/**
 * ThemeProvider component for @mw/ui-crowds
 * Provides runtime theme switching with persistence and system preference detection
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./context";
import type {
  ColorMode,
  Theme,
  ThemeContextValue,
  ThemePreset,
  ThemeProviderProps,
} from "./types";
import {
  applyDarkMode,
  applyThemeCSS,
  generateCSSFromTheme,
  getSystemColorScheme,
  subscribeToSystemColorScheme,
} from "./utils/css-generator";
import { defaultPresets } from "./presets";

interface StoredThemeState {
  presetId: string;
  mode: ColorMode;
}

/**
 * ThemeProvider component
 *
 * @example
 * ```tsx
 * import { ThemeProvider } from '@mw/ui-crowds/theme';
 *
 * function App() {
 *   return (
 *     <ThemeProvider defaultPreset="crowds" defaultMode="system">
 *       <YourApp />
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */
export function ThemeProvider({
  children,
  defaultPreset = "crowds",
  defaultMode = "system",
  storageKey = "crowds-ui-theme",
  presets: additionalPresets = [],
  disablePersistence = false,
  attribute = ":root",
}: ThemeProviderProps) {
  // Merge default and additional presets
  const [availablePresets, setAvailablePresets] = useState<ThemePreset[]>(() => [
    ...defaultPresets,
    ...additionalPresets,
  ]);

  // Initialize state from storage or defaults
  const [presetId, setPresetId] = useState<string>(() => {
    if (disablePersistence || typeof window === "undefined") {
      return defaultPreset;
    }
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: StoredThemeState = JSON.parse(stored);
        return parsed.presetId || defaultPreset;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultPreset;
  });

  const [mode, setModeState] = useState<ColorMode>(() => {
    if (disablePersistence || typeof window === "undefined") {
      return defaultMode;
    }
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: StoredThemeState = JSON.parse(stored);
        return parsed.mode || defaultMode;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultMode;
  });

  // Track system preference for "system" mode
  const [systemMode, setSystemMode] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    return getSystemColorScheme();
  });

  // Subscribe to system preference changes
  useEffect(() => {
    return subscribeToSystemColorScheme(setSystemMode);
  }, []);

  // Resolve the actual mode (system -> light/dark)
  const resolvedMode = mode === "system" ? systemMode : mode;

  // Get current preset (with fallback)
  const preset = useMemo(() => {
    return (
      availablePresets.find((p) => p.id === presetId) ||
      availablePresets[0] ||
      defaultPresets[0]
    );
  }, [availablePresets, presetId]);

  // Get current theme based on resolved mode
  const theme: Theme = resolvedMode === "dark" ? preset.dark : preset.light;

  // Apply theme CSS when theme changes
  useEffect(() => {
    const css = generateCSSFromTheme(theme);
    applyThemeCSS(css, attribute);
    applyDarkMode(resolvedMode === "dark");
  }, [theme, resolvedMode, attribute]);

  // Persist state changes
  useEffect(() => {
    if (disablePersistence || typeof window === "undefined") return;

    try {
      const state: StoredThemeState = { presetId, mode };
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [presetId, mode, storageKey, disablePersistence]);

  // Context methods
  const setPreset = useCallback((id: string) => {
    setPresetId(id);
  }, []);

  const setMode = useCallback((newMode: ColorMode) => {
    setModeState(newMode);
  }, []);

  const registerPreset = useCallback((newPreset: ThemePreset) => {
    setAvailablePresets((prev) => [
      ...prev.filter((p) => p.id !== newPreset.id),
      newPreset,
    ]);
  }, []);

  const unregisterPreset = useCallback((id: string) => {
    setAvailablePresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Build context value
  const contextValue: ThemeContextValue = useMemo(
    () => ({
      theme,
      preset,
      mode,
      resolvedMode,
      setPreset,
      setMode,
      availablePresets,
      registerPreset,
      unregisterPreset,
    }),
    [
      theme,
      preset,
      mode,
      resolvedMode,
      setPreset,
      setMode,
      availablePresets,
      registerPreset,
      unregisterPreset,
    ]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
