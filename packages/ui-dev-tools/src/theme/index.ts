/**
 * Theme Module
 *
 * Utilities for color manipulation, contrast checking, and typography.
 */

// Color utilities
export {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  createThemeColor,
  createThemeColorFromHsl,
  adjustLightness,
  adjustSaturation,
  generateColorScale,
  complementaryColor,
  analogousColors,
  triadicColors,
  mixColors,
  isLightColor,
  getIdealForeground,
} from "./color-utils";

// Contrast utilities
export {
  getRelativeLuminance,
  getContrastRatio,
  meetsAA,
  meetsAALarge,
  meetsAAA,
  meetsAAALarge,
  getContrastRating,
  checkContrast,
  findContrastingColor,
  suggestContrastImprovements,
  formatContrastRatio,
  getContrastBadgeColor,
} from "./contrast";

// Font utilities
export {
  POPULAR_FONTS,
  generateGoogleFontsUrl,
  generateFontFace,
  generateNextFontImport,
  TYPOGRAPHY_SCALE,
  FONT_WEIGHTS,
  getFontsByCategory,
  searchFonts,
  generateTypographyVars,
  generateTailwindTypographyConfig,
} from "./fonts";
