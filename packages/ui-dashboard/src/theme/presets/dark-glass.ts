import type { ThemeConfig } from "../../types";

export const darkGlassTheme: ThemeConfig = {
  name: "dark-glass",
  tokens: {
    colors: {
      primary: "#f08017",
      secondary: "#097479",
      accent: "#4cc9f0",
      background: "#0a0e14",
      surface: "#121620",
      text: "#e2e8f0",
      textMuted: "#8892a4",
      border: "#1e2636",
      success: "#22c55e",
      warning: "#fbbf24",
      error: "#f2495c",
      info: "#4cc9f0",
    },
    spacing: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", "2xl": "3rem" },
    fonts: {
      heading: "Inter, system-ui, sans-serif",
      body: "Inter, system-ui, sans-serif",
      mono: "JetBrains Mono, monospace",
    },
    radii: { none: "0", sm: "0.5rem", md: "0.75rem", lg: "1rem", full: "9999px" },
    shadows: {
      sm: "0 1px 3px 0 rgb(0 0 0 / 0.3)",
      md: "0 4px 12px -2px rgb(0 0 0 / 0.4)",
      lg: "0 12px 24px -4px rgb(0 0 0 / 0.5)",
    },
  },
  darkMode: {
    colors: {
      primary: "#f59e3b",
      secondary: "#0ea5a9",
      accent: "#67d4f5",
      background: "#060a10",
      surface: "#0d1018",
      text: "#f1f5f9",
      textMuted: "#94a3b8",
      border: "#1a2030",
    },
  },
};
