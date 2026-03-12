/**
 * Tailwind Code Generator
 *
 * Generates Tailwind CSS classes and configurations.
 */

import type { GeneratedCode } from "../types";

/**
 * Spacing scale values
 */
export const TAILWIND_SPACING = {
  "0": "0px",
  "0.5": "0.125rem",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "52": "13rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
};

/**
 * Border radius values
 */
export const TAILWIND_RADIUS = {
  none: "0px",
  sm: "0.125rem",
  DEFAULT: "0.25rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

/**
 * Generate Tailwind color config from HSL values
 */
export function generateTailwindColors(
  colors: Record<string, { h: number; s: number; l: number }>
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [name, { h, s, l }] of Object.entries(colors)) {
    result[name] = `hsl(${h} ${s}% ${l}%)`;
  }

  return result;
}

/**
 * Generate CSS variable based Tailwind colors
 */
export function generateCSSVarColors(
  colorNames: string[]
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const name of colorNames) {
    result[name] = `hsl(var(--${name}))`;
  }

  return result;
}

/**
 * Theme color names for shadcn/ui style theming
 */
export const THEME_COLOR_NAMES = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
];

/**
 * Generate full Tailwind config
 */
export function generateTailwindConfig(options: {
  colors?: Record<string, string>;
  useCSSVariables?: boolean;
  extend?: Record<string, unknown>;
  darkMode?: "class" | "media";
  content?: string[];
}): GeneratedCode {
  const {
    colors,
    useCSSVariables = true,
    extend = {},
    darkMode = "class",
    content = ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  } = options;

  const colorConfig = useCSSVariables
    ? generateCSSVarColors(THEME_COLOR_NAMES)
    : colors || {};

  const config = {
    darkMode,
    content,
    theme: {
      extend: {
        colors: colorConfig,
        borderRadius: {
          lg: "var(--radius)",
          md: "calc(var(--radius) - 2px)",
          sm: "calc(var(--radius) - 4px)",
        },
        ...extend,
      },
    },
    plugins: [],
  };

  const code = `import type { Config } from "tailwindcss";

const config: Config = ${JSON.stringify(config, null, 2)};

export default config;
`;

  return {
    code,
    language: "typescript",
    filename: "tailwind.config.ts",
  };
}

/**
 * Generate responsive class string
 */
export function generateResponsiveClasses(
  baseClass: string,
  breakpoints: {
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    "2xl"?: string;
  }
): string {
  const classes = [baseClass];

  for (const [breakpoint, value] of Object.entries(breakpoints)) {
    if (value) {
      classes.push(`${breakpoint}:${value}`);
    }
  }

  return classes.join(" ");
}

/**
 * Common layout patterns as class strings
 */
export const LAYOUT_PATTERNS = {
  // Flex patterns
  flexCenter: "flex items-center justify-center",
  flexBetween: "flex items-center justify-between",
  flexStart: "flex items-center justify-start",
  flexEnd: "flex items-center justify-end",
  flexCol: "flex flex-col",
  flexColCenter: "flex flex-col items-center justify-center",

  // Grid patterns
  gridCols2: "grid grid-cols-2 gap-4",
  gridCols3: "grid grid-cols-3 gap-4",
  gridCols4: "grid grid-cols-4 gap-4",
  gridResponsive: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",

  // Container patterns
  container: "container mx-auto px-4",
  containerSm: "max-w-sm mx-auto px-4",
  containerMd: "max-w-md mx-auto px-4",
  containerLg: "max-w-lg mx-auto px-4",
  containerXl: "max-w-xl mx-auto px-4",

  // Card patterns
  card: "rounded-lg border bg-card p-6 shadow-sm",
  cardHover: "rounded-lg border bg-card p-6 shadow-sm hover:shadow-md transition-shadow",

  // Input patterns
  input: "rounded-md border border-input bg-background px-3 py-2 text-sm",
  inputFocus: "rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring",
};

/**
 * Generate utility class string from object
 */
export function generateClassString(
  utilities: Record<string, string | boolean | undefined>
): string {
  const classes: string[] = [];

  for (const [key, value] of Object.entries(utilities)) {
    if (value === true) {
      classes.push(key);
    } else if (typeof value === "string") {
      classes.push(`${key}-${value}`);
    }
  }

  return classes.join(" ");
}
