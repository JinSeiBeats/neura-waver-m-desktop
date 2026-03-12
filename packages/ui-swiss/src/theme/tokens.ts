/**
 * Swiss/International Style Design Token System
 *
 * Minimalist design language with typography-first approach,
 * monochromatic colors, strict grid, and flat design.
 *
 * @module packages/ui-swiss/theme/tokens
 */

/**
 * Swiss Design Color Tokens
 * Monochromatic base with single accent color
 */
export interface SwissColorTokens {
  // Base monochromatic
  black: string;
  white: string;
  gray100: string;
  gray200: string;
  gray300: string;
  gray400: string;
  gray500: string;
  gray600: string;
  gray700: string;
  gray800: string;
  gray900: string;

  // Single accent color
  accent: string;
  accentHover: string;
  accentActive: string;

  // Semantic (using grays and accent)
  background: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  focus: string;

  // Status (minimal, using accent tones)
  error: string;
  success: string;
}

/**
 * Swiss Design Typography
 * Helvetica/Inter with strict type scale
 */
export interface SwissTypography {
  display: TypographyStyle;
  h1: TypographyStyle;
  h2: TypographyStyle;
  h3: TypographyStyle;
  h4: TypographyStyle;
  h5: TypographyStyle;
  body: TypographyStyle;
  bodySmall: TypographyStyle;
  caption: TypographyStyle;
  label: TypographyStyle;
  mono: TypographyStyle;
}

export interface TypographyStyle {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  letterSpacing: string;
}

/**
 * Swiss Design Grid System
 * Strict 8px baseline grid
 */
export interface SwissGrid {
  baseline: string;
  columns: number;
  gutter: string;
  margin: string;
}

/**
 * Complete Swiss Design Theme
 */
export interface SwissTheme {
  colors: {
    light: SwissColorTokens;
    dark: SwissColorTokens;
  };
  typography: SwissTypography;
  grid: SwissGrid;
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
}

/**
 * Swiss Design Light Theme Colors
 */
export const swissLightColors: SwissColorTokens = {
  // Monochromatic
  black: '#000000',
  white: '#FFFFFF',
  gray100: '#F8F8F8',
  gray200: '#F0F0F0',
  gray300: '#E0E0E0',
  gray400: '#C0C0C0',
  gray500: '#909090',
  gray600: '#606060',
  gray700: '#404040',
  gray800: '#202020',
  gray900: '#101010',

  // Single accent (classic Swiss red, but customizable)
  accent: '#FF0000',
  accentHover: '#CC0000',
  accentActive: '#990000',

  // Semantic
  background: '#FFFFFF',
  foreground: '#000000',
  muted: '#F8F8F8',
  mutedForeground: '#606060',
  border: '#E0E0E0',
  focus: '#000000',

  // Status
  error: '#FF0000',
  success: '#000000', // In Swiss style, often just black checkmark
};

/**
 * Swiss Design Dark Theme Colors
 */
export const swissDarkColors: SwissColorTokens = {
  // Monochromatic (inverted)
  black: '#FFFFFF',
  white: '#000000',
  gray100: '#101010',
  gray200: '#181818',
  gray300: '#202020',
  gray400: '#303030',
  gray500: '#505050',
  gray600: '#707070',
  gray700: '#909090',
  gray800: '#B0B0B0',
  gray900: '#E0E0E0',

  // Accent
  accent: '#FF3333',
  accentHover: '#FF5555',
  accentActive: '#FF7777',

  // Semantic
  background: '#000000',
  foreground: '#FFFFFF',
  muted: '#101010',
  mutedForeground: '#909090',
  border: '#303030',
  focus: '#FFFFFF',

  // Status
  error: '#FF3333',
  success: '#FFFFFF',
};

/**
 * Swiss Design Typography Defaults
 * Based on Helvetica Neue / Inter
 */
export const swissTypography: SwissTypography = {
  display: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '72px',
    fontWeight: 700,
    lineHeight: '80px',
    letterSpacing: '-2px',
  },
  h1: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '48px',
    fontWeight: 700,
    lineHeight: '56px',
    letterSpacing: '-1px',
  },
  h2: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '36px',
    fontWeight: 600,
    lineHeight: '44px',
    letterSpacing: '-0.5px',
  },
  h3: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '28px',
    fontWeight: 600,
    lineHeight: '36px',
    letterSpacing: '0px',
  },
  h4: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '24px',
    fontWeight: 600,
    lineHeight: '32px',
    letterSpacing: '0px',
  },
  h5: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '20px',
    fontWeight: 600,
    lineHeight: '28px',
    letterSpacing: '0px',
  },
  body: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '24px',
    letterSpacing: '0px',
  },
  bodySmall: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '20px',
    letterSpacing: '0px',
  },
  caption: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '16px',
    letterSpacing: '0.5px',
  },
  label: {
    fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '12px',
    fontWeight: 500,
    lineHeight: '16px',
    letterSpacing: '0.5px',
  },
  mono: {
    fontFamily: '"JetBrains Mono", "SF Mono", Monaco, monospace',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '20px',
    letterSpacing: '0px',
  },
};

/**
 * Swiss Design Grid System
 * 8px baseline grid with 12-column layout
 */
export const swissGrid: SwissGrid = {
  baseline: '8px',
  columns: 12,
  gutter: '24px',
  margin: '48px',
};

/**
 * Default Swiss Design Theme
 */
export const defaultSwissTheme: SwissTheme = {
  colors: {
    light: swissLightColors,
    dark: swissDarkColors,
  },
  typography: swissTypography,
  grid: swissGrid,
  spacing: {
    0: '0px',
    1: '8px',    // 1 grid unit
    2: '16px',   // 2 grid units
    3: '24px',   // 3 grid units
    4: '32px',   // 4 grid units
    5: '40px',   // 5 grid units
    6: '48px',   // 6 grid units
    8: '64px',   // 8 grid units
    10: '80px',  // 10 grid units
    12: '96px',  // 12 grid units
  },
  borderRadius: {
    none: '0px',
    sm: '2px',
    md: '4px',
    // Swiss style is typically very sharp/flat
  },
};
