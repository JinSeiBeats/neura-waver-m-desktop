/**
 * Weaver Theme Preset
 * Purple-based theme for Master-Weaver integration
 */

import type { Theme, ThemePreset } from "../types";

export const weaverLight: Theme = {
  name: "weaver-light",
  label: "Weaver Light",
  mode: "light",
  colors: {
    background: "0 0% 100%", // Pure white
    foreground: "224 71% 4%", // Near black
    card: "0 0% 100%",
    cardForeground: "224 71% 4%",
    popover: "0 0% 100%",
    popoverForeground: "224 71% 4%",
    primary: "262 83% 58%", // Purple #7C3AED
    primaryForeground: "0 0% 100%",
    secondary: "262 30% 96%", // Light purple background
    secondaryForeground: "262 83% 58%",
    muted: "220 14% 96%",
    mutedForeground: "220 9% 46%",
    accent: "262 83% 58%", // Purple accent
    accentForeground: "0 0% 100%",
    destructive: "0 84% 60%",
    destructiveForeground: "0 0% 100%",
    border: "220 13% 91%",
    input: "220 13% 91%",
    ring: "262 83% 58%",
    success: "142 76% 36%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    info: "199 89% 48%",
    infoForeground: "0 0% 100%",
    sidebar: {
      background: "262 30% 98%",
      foreground: "224 71% 4%",
      primary: "262 83% 58%",
      primaryForeground: "0 0% 100%",
      accent: "262 30% 93%",
      accentForeground: "262 83% 45%",
      border: "220 13% 91%",
      ring: "262 83% 58%",
    },
    chart: {
      1: "262 83% 58%", // Primary purple
      2: "199 89% 48%", // Info blue
      3: "142 76% 36%", // Success green
      4: "38 92% 50%", // Warning yellow
      5: "0 84% 60%", // Destructive red
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
  },
  cssVars: {
    "--weaver-primary": "262 83% 58%",
    "--weaver-error": "0 84% 60%",
    "--weaver-success": "142 76% 36%",
    "--weaver-warning": "38 92% 50%",
  },
};

export const weaverDark: Theme = {
  name: "weaver-dark",
  label: "Weaver Dark",
  mode: "dark",
  colors: {
    background: "224 71% 4%", // Near black
    foreground: "213 31% 91%", // Light gray
    card: "224 71% 6%", // Slightly lighter
    cardForeground: "213 31% 91%",
    popover: "224 71% 4%",
    popoverForeground: "213 31% 91%",
    primary: "262 83% 68%", // Lighter purple for dark mode
    primaryForeground: "0 0% 100%",
    secondary: "262 30% 15%", // Dark purple
    secondaryForeground: "262 83% 68%",
    muted: "223 47% 11%",
    mutedForeground: "218 11% 65%",
    accent: "262 83% 60%",
    accentForeground: "0 0% 100%",
    destructive: "0 63% 50%",
    destructiveForeground: "0 0% 100%",
    border: "216 34% 17%",
    input: "216 34% 17%",
    ring: "262 83% 68%",
    success: "142 70% 45%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    info: "199 89% 55%",
    infoForeground: "0 0% 100%",
    sidebar: {
      background: "224 71% 3%",
      foreground: "213 31% 91%",
      primary: "262 83% 68%",
      primaryForeground: "0 0% 100%",
      accent: "262 30% 15%",
      accentForeground: "262 83% 68%",
      border: "216 34% 15%",
      ring: "262 83% 68%",
    },
    chart: {
      1: "262 83% 68%", // Primary purple
      2: "199 89% 55%", // Info blue
      3: "142 70% 45%", // Success green
      4: "38 92% 50%", // Warning yellow
      5: "0 63% 50%", // Destructive red
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
  },
  cssVars: {
    "--weaver-primary": "262 83% 68%",
    "--weaver-error": "0 63% 50%",
    "--weaver-success": "142 70% 45%",
    "--weaver-warning": "38 92% 50%",
  },
};

export const weaverPreset: ThemePreset = {
  id: "weaver",
  name: "Weaver",
  description: "Purple-themed preset for Master-Weaver applications",
  light: weaverLight,
  dark: weaverDark,
};
