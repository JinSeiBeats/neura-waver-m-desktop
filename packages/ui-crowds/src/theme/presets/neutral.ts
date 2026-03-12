/**
 * Neutral Theme Preset
 * Clean, minimal slate-based theme suitable for any application
 */

import type { Theme, ThemePreset } from "../types";

export const neutralLight: Theme = {
  name: "neutral-light",
  label: "Neutral Light",
  mode: "light",
  colors: {
    background: "0 0% 100%", // Pure white
    foreground: "222 47% 11%", // Slate 900
    card: "0 0% 100%",
    cardForeground: "222 47% 11%",
    popover: "0 0% 100%",
    popoverForeground: "222 47% 11%",
    primary: "222 47% 11%", // Slate 900 (dark primary)
    primaryForeground: "210 40% 98%", // Slate 50
    secondary: "210 40% 96%", // Slate 100
    secondaryForeground: "222 47% 11%",
    muted: "210 40% 96%",
    mutedForeground: "215 16% 47%", // Slate 500
    accent: "210 40% 96%",
    accentForeground: "222 47% 11%",
    destructive: "0 84% 60%",
    destructiveForeground: "210 40% 98%",
    border: "214 32% 91%", // Slate 200
    input: "214 32% 91%",
    ring: "222 47% 11%",
    success: "142 76% 36%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    info: "199 89% 48%",
    infoForeground: "0 0% 100%",
    sidebar: {
      background: "210 40% 98%",
      foreground: "222 47% 11%",
      primary: "222 47% 11%",
      primaryForeground: "210 40% 98%",
      accent: "210 40% 96%",
      accentForeground: "222 47% 11%",
      border: "214 32% 91%",
      ring: "222 47% 11%",
    },
    chart: {
      1: "222 47% 31%", // Slate 700
      2: "215 16% 47%", // Slate 500
      3: "214 32% 71%", // Slate 300
      4: "210 40% 86%", // Slate 200
      5: "222 47% 11%", // Slate 900
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
  },
};

export const neutralDark: Theme = {
  name: "neutral-dark",
  label: "Neutral Dark",
  mode: "dark",
  colors: {
    background: "222 47% 4%", // Near black with slight blue
    foreground: "210 40% 98%", // Slate 50
    card: "222 47% 7%",
    cardForeground: "210 40% 98%",
    popover: "222 47% 4%",
    popoverForeground: "210 40% 98%",
    primary: "210 40% 98%", // Light primary for dark mode
    primaryForeground: "222 47% 11%",
    secondary: "217 33% 17%", // Slate 800
    secondaryForeground: "210 40% 98%",
    muted: "217 33% 17%",
    mutedForeground: "215 20% 65%",
    accent: "217 33% 17%",
    accentForeground: "210 40% 98%",
    destructive: "0 63% 50%",
    destructiveForeground: "210 40% 98%",
    border: "217 33% 17%",
    input: "217 33% 17%",
    ring: "212 27% 84%", // Slate 300
    success: "142 70% 45%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    info: "199 89% 55%",
    infoForeground: "0 0% 100%",
    sidebar: {
      background: "222 47% 3%",
      foreground: "210 40% 98%",
      primary: "210 40% 98%",
      primaryForeground: "222 47% 11%",
      accent: "217 33% 15%",
      accentForeground: "210 40% 98%",
      border: "217 33% 15%",
      ring: "212 27% 84%",
    },
    chart: {
      1: "210 40% 98%", // Slate 50
      2: "212 27% 84%", // Slate 300
      3: "215 20% 65%", // Slate 400
      4: "215 16% 47%", // Slate 500
      5: "217 33% 17%", // Slate 800
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
  },
};

export const neutralPreset: ThemePreset = {
  id: "neutral",
  name: "Neutral",
  description: "Clean, minimal slate-based theme for professional applications",
  light: neutralLight,
  dark: neutralDark,
};
