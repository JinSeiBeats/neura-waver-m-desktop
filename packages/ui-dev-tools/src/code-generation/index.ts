/**
 * Code Generation Module
 *
 * Utilities for generating React, Tailwind, and theme code.
 */

// React generation
export {
  generateImport,
  formatProps,
  generateComponentJSX,
  generateFullComponent,
  generateLayoutCode,
  generateComponentWrapper,
  type ReactGeneratorOptions,
} from "./react-generator";

// Tailwind generation
export {
  TAILWIND_SPACING,
  TAILWIND_RADIUS,
  generateTailwindColors,
  generateCSSVarColors,
  THEME_COLOR_NAMES,
  generateTailwindConfig,
  generateResponsiveClasses,
  LAYOUT_PATTERNS,
  generateClassString,
} from "./tailwind-generator";

// Theme generation
export {
  generateCSSVariables,
  generateThemeCSS,
  generateThemePreset,
  generateJSThemeObject,
  generateThemeTypes,
  generatePresetsIndex,
  type ThemeDefinition,
} from "./theme-generator";
