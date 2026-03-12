/**
 * CROWDS Theme Preset
 * Light mode: Persian Rose (#F53DA5) primary
 * Dark mode: Vista Blue (#8093F1) primary
 */

import type { Theme, ThemePreset } from "../types";

export const crowdsLight: Theme = {
  name: "crowds-light",
  label: "CROWDS Light",
  mode: "light",
  colors: {
    background: "30 100% 95%", // Light orange background
    foreground: "340 4% 22%", // Custom black text #3B3739
    card: "30 100% 95%",
    cardForeground: "340 4% 22%",
    popover: "30 100% 95%",
    popoverForeground: "340 4% 22%",
    primary: "324 91% 57%", // Persian Rose #F53DA5
    primaryForeground: "340 50% 99%",
    secondary: "324 71% 90%", // Light Rose background
    secondaryForeground: "324 91% 57%", // Persian Rose text
    muted: "210 40% 96%",
    mutedForeground: "215 16% 47%",
    accent: "0 100% 50%", // Red #FF0000
    accentForeground: "0 0% 100%",
    destructive: "0 84% 60%",
    destructiveForeground: "210 40% 98%",
    border: "214 32% 91%",
    input: "214 32% 91%",
    ring: "222 47% 11%",
    success: "142 76% 36%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    sidebar: {
      background: "30 100% 95%",
      foreground: "340 4% 22%",
      primary: "324 91% 57%",
      primaryForeground: "340 50% 99%",
      accent: "324 71% 90%",
      accentForeground: "324 91% 57%",
      border: "214 32% 91%",
      ring: "324 91% 57%",
    },
    chart: {
      1: "324 91% 57%", // Persian Rose
      2: "248 70% 44%", // Chrysler Blue
      3: "234 82% 74%", // Vista Blue
      4: "324 71% 70%", // Light Rose
      5: "0 100% 50%", // Red accent
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "'Instrument Sans', system-ui, sans-serif",
  },
  cssVars: {
    "--color-persian-rose": "#F53DA5",
    "--color-chrysler-blue": "#3B28CC",
    "--color-light-rose": "#FFA8D8",
    "--color-vista-blue": "#8093F1",
    "--color-lavender-blush": "#FEECF6",
  },
};

export const crowdsDark: Theme = {
  name: "crowds-dark",
  label: "CROWDS Dark",
  mode: "dark",
  colors: {
    background: "0 0% 0%", // Pure black background
    foreground: "340 50% 99%", // Custom white text #FFF7FA
    card: "0 0% 5%", // Very dark grey cards
    cardForeground: "340 50% 99%",
    popover: "0 0% 0%",
    popoverForeground: "340 50% 99%",
    primary: "234 82% 74%", // Vista Blue #8093F1
    primaryForeground: "340 50% 99%",
    secondary: "248 70% 44%", // Chrysler Blue background
    secondaryForeground: "234 82% 74%", // Vista Blue text
    muted: "0 0% 10%", // Dark muted
    mutedForeground: "340 50% 85%",
    accent: "248 70% 54%", // Lighter Chrysler Blue
    accentForeground: "234 82% 74%",
    destructive: "0 63% 31%",
    destructiveForeground: "340 50% 99%",
    border: "340 4% 30%",
    input: "340 4% 30%",
    ring: "234 82% 74%", // Vista Blue ring
    success: "142 76% 36%",
    successForeground: "0 0% 100%",
    warning: "38 92% 50%",
    warningForeground: "0 0% 0%",
    sidebar: {
      background: "0 0% 3%",
      foreground: "340 50% 99%",
      primary: "234 82% 74%",
      primaryForeground: "340 50% 99%",
      accent: "248 70% 44%",
      accentForeground: "234 82% 74%",
      border: "340 4% 20%",
      ring: "234 82% 74%",
    },
    chart: {
      1: "234 82% 74%", // Vista Blue
      2: "248 70% 54%", // Chrysler Blue
      3: "324 91% 57%", // Persian Rose (accent)
      4: "234 72% 80%", // Light blue
      5: "0 63% 50%", // Dark red
    },
  },
  spacing: {
    radius: "0.5rem",
  },
  typography: {
    fontFamily: "'Instrument Sans', system-ui, sans-serif",
  },
  cssVars: {
    "--color-persian-rose": "#F53DA5",
    "--color-chrysler-blue": "#3B28CC",
    "--color-light-rose": "#FFA8D8",
    "--color-vista-blue": "#8093F1",
    "--color-primary": "#8093F1", // Dark mode primary
  },
};

export const crowdsPreset: ThemePreset = {
  id: "crowds",
  name: "CROWDS",
  description: "Vibrant pink and blue theme inspired by CROWDS design system",
  light: crowdsLight,
  dark: crowdsDark,
};
