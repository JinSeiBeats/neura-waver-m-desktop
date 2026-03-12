import type { ThemeConfig } from "../../types";

export const minimalTheme: ThemeConfig = {
  name: "minimal",
  tokens: {
    colors: {
      primary: "#18181b",
      secondary: "#52525b",
      accent: "#a1a1aa",
      background: "#ffffff",
      surface: "#fafafa",
      text: "#18181b",
      textMuted: "#71717a",
      border: "#e4e4e7",
      success: "#16a34a",
      warning: "#ca8a04",
      error: "#dc2626",
      info: "#2563eb",
    },
    spacing: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "2rem", xl: "3rem", "2xl": "4rem" },
    fonts: {
      heading: "system-ui, sans-serif",
      body: "system-ui, sans-serif",
      mono: "ui-monospace, monospace",
    },
    radii: { none: "0", sm: "0.125rem", md: "0.25rem", lg: "0.5rem", full: "9999px" },
    shadows: {
      sm: "none",
      md: "0 1px 3px 0 rgb(0 0 0 / 0.04)",
      lg: "0 2px 6px -1px rgb(0 0 0 / 0.06)",
    },
  },
  darkMode: {
    colors: {
      primary: "#fafafa",
      secondary: "#a1a1aa",
      accent: "#71717a",
      background: "#09090b",
      surface: "#18181b",
      text: "#fafafa",
      textMuted: "#a1a1aa",
      border: "#27272a",
      success: "#22c55e",
      warning: "#eab308",
      error: "#f87171",
      info: "#60a5fa",
    },
  },
};
