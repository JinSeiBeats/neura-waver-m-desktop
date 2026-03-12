/**
 * Font Utilities
 *
 * Google Fonts integration and typography helpers.
 */

import type { FontMeta } from "../types";

/**
 * Popular Google Fonts with metadata
 */
export const POPULAR_FONTS: FontMeta[] = [
  {
    family: "Inter",
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    styles: ["normal"],
    category: "sans-serif",
  },
  {
    family: "Roboto",
    weights: [100, 300, 400, 500, 700, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Open Sans",
    weights: [300, 400, 500, 600, 700, 800],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Lato",
    weights: [100, 300, 400, 700, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Montserrat",
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Poppins",
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Source Sans Pro",
    weights: [200, 300, 400, 600, 700, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Nunito",
    weights: [200, 300, 400, 500, 600, 700, 800, 900],
    styles: ["normal", "italic"],
    category: "sans-serif",
  },
  {
    family: "Playfair Display",
    weights: [400, 500, 600, 700, 800, 900],
    styles: ["normal", "italic"],
    category: "serif",
  },
  {
    family: "Merriweather",
    weights: [300, 400, 700, 900],
    styles: ["normal", "italic"],
    category: "serif",
  },
  {
    family: "Lora",
    weights: [400, 500, 600, 700],
    styles: ["normal", "italic"],
    category: "serif",
  },
  {
    family: "PT Serif",
    weights: [400, 700],
    styles: ["normal", "italic"],
    category: "serif",
  },
  {
    family: "Fira Code",
    weights: [300, 400, 500, 600, 700],
    styles: ["normal"],
    category: "monospace",
  },
  {
    family: "JetBrains Mono",
    weights: [100, 200, 300, 400, 500, 600, 700, 800],
    styles: ["normal", "italic"],
    category: "monospace",
  },
  {
    family: "Source Code Pro",
    weights: [200, 300, 400, 500, 600, 700, 900],
    styles: ["normal", "italic"],
    category: "monospace",
  },
  {
    family: "Space Mono",
    weights: [400, 700],
    styles: ["normal", "italic"],
    category: "monospace",
  },
];

/**
 * Generate Google Fonts URL
 */
export function generateGoogleFontsUrl(fonts: FontMeta[]): string {
  const families = fonts.map((font) => {
    const weights = font.weights.join(";");
    const family = font.family.replace(/ /g, "+");

    if (font.styles.includes("italic")) {
      const italicWeights = font.weights.map((w) => `1,${w}`).join(";");
      const normalWeights = font.weights.map((w) => `0,${w}`).join(";");
      return `family=${family}:ital,wght@${normalWeights};${italicWeights}`;
    }

    return `family=${family}:wght@${weights}`;
  });

  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

/**
 * Generate @font-face declarations for self-hosted fonts
 */
export function generateFontFace(
  font: FontMeta,
  baseUrl: string
): string {
  const declarations = font.weights.flatMap((weight) =>
    font.styles.map((style) => {
      const fileName = `${font.family.toLowerCase().replace(/ /g, "-")}-${weight}${style === "italic" ? "-italic" : ""}`;
      return `@font-face {
  font-family: '${font.family}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url('${baseUrl}/${fileName}.woff2') format('woff2'),
       url('${baseUrl}/${fileName}.woff') format('woff');
}`;
    })
  );

  return declarations.join("\n\n");
}

/**
 * Generate Next.js font import
 */
export function generateNextFontImport(font: FontMeta): string {
  const varName = font.family.replace(/ /g, "_").toLowerCase();
  const functionName = font.family.replace(/ /g, "_");

  return `import { ${functionName} } from "next/font/google";

const ${varName} = ${functionName}({
  subsets: ["latin"],
  weight: [${font.weights.map((w) => `"${w}"`).join(", ")}],
  variable: "--font-${varName}",
});`;
}

/**
 * Typography scale (based on 16px base)
 */
export const TYPOGRAPHY_SCALE = {
  xs: { size: "0.75rem", lineHeight: "1rem" },
  sm: { size: "0.875rem", lineHeight: "1.25rem" },
  base: { size: "1rem", lineHeight: "1.5rem" },
  lg: { size: "1.125rem", lineHeight: "1.75rem" },
  xl: { size: "1.25rem", lineHeight: "1.75rem" },
  "2xl": { size: "1.5rem", lineHeight: "2rem" },
  "3xl": { size: "1.875rem", lineHeight: "2.25rem" },
  "4xl": { size: "2.25rem", lineHeight: "2.5rem" },
  "5xl": { size: "3rem", lineHeight: "1" },
  "6xl": { size: "3.75rem", lineHeight: "1" },
  "7xl": { size: "4.5rem", lineHeight: "1" },
  "8xl": { size: "6rem", lineHeight: "1" },
  "9xl": { size: "8rem", lineHeight: "1" },
};

/**
 * Font weight names
 */
export const FONT_WEIGHTS = {
  thin: 100,
  extralight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};

/**
 * Get fonts by category
 */
export function getFontsByCategory(
  category: FontMeta["category"]
): FontMeta[] {
  return POPULAR_FONTS.filter((font) => font.category === category);
}

/**
 * Search fonts by name
 */
export function searchFonts(query: string): FontMeta[] {
  const lowerQuery = query.toLowerCase();
  return POPULAR_FONTS.filter((font) =>
    font.family.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Generate CSS custom properties for typography
 */
export function generateTypographyVars(options: {
  fontFamily: string;
  fontFamilyMono?: string;
  baseSize?: number;
}): string {
  const {
    fontFamily,
    fontFamilyMono = "'Fira Code', monospace",
    baseSize = 16,
  } = options;

  return `:root {
  --font-sans: '${fontFamily}', system-ui, -apple-system, sans-serif;
  --font-mono: ${fontFamilyMono};
  --font-size-base: ${baseSize}px;
}`;
}

/**
 * Generate Tailwind typography config
 */
export function generateTailwindTypographyConfig(options: {
  fontFamily: string;
  fontFamilyMono?: string;
}): object {
  const { fontFamily, fontFamilyMono = "Fira Code" } = options;

  return {
    fontFamily: {
      sans: [fontFamily, "system-ui", "-apple-system", "sans-serif"],
      mono: [fontFamilyMono, "monospace"],
    },
  };
}
