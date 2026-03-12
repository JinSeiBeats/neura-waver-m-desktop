import type { ThemeConfig } from "../../types";

export const corporateTheme: ThemeConfig = {
  name: "corporate",
  tokens: {
    colors: {
      primary: "#1e40af",
      secondary: "#374151",
      accent: "#0369a1",
      background: "#ffffff",
      surface: "#f9fafb",
      text: "#111827",
      textMuted: "#6b7280",
      border: "#d1d5db",
      success: "#059669",
      warning: "#d97706",
      error: "#dc2626",
      info: "#2563eb",
    },
    spacing: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", "2xl": "3rem" },
    fonts: {
      heading: "Merriweather, Georgia, serif",
      body: "Source Sans Pro, system-ui, sans-serif",
      mono: "Fira Code, monospace",
    },
    radii: { none: "0", sm: "0.125rem", md: "0.25rem", lg: "0.375rem", full: "9999px" },
    shadows: {
      sm: "0 1px 2px 0 rgb(0 0 0 / 0.03)",
      md: "0 2px 4px -1px rgb(0 0 0 / 0.06)",
      lg: "0 4px 8px -2px rgb(0 0 0 / 0.08)",
    },
  },
  darkMode: {
    colors: {
      primary: "#3b82f6",
      secondary: "#9ca3af",
      accent: "#0ea5e9",
      background: "#111827",
      surface: "#1f2937",
      text: "#f9fafb",
      textMuted: "#9ca3af",
      border: "#374151",
      success: "#10b981",
      warning: "#f59e0b",
      error: "#f87171",
      info: "#60a5fa",
    },
  },
};
