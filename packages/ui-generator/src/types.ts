/**
 * Types for UI Generator Library
 */

export type InputMode = 'prompt' | 'figma' | 'image' | 'css';

/**
 * Theme color tokens
 */
export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
  muted: string;
  border: string;
  destructive?: string;
  success?: string;
  warning?: string;
}

/**
 * Theme spacing scale
 */
export interface SpacingTokens {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl'?: string;
  '3xl'?: string;
}

/**
 * Theme typography tokens
 */
export interface TypographyTokens {
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl'?: string;
  };
  fontWeight: {
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight?: {
    tight: string;
    normal: string;
    relaxed: string;
  };
}

/**
 * Theme border radius tokens
 */
export interface BorderRadiusTokens {
  none?: string;
  sm: string;
  md: string;
  lg: string;
  xl?: string;
  full: string;
}

/**
 * Theme shadow tokens
 */
export interface ShadowTokens {
  sm: string;
  md: string;
  lg: string;
  xl?: string;
}

/**
 * Complete theme tokens
 */
export interface ThemeTokens {
  colors: ColorTokens;
  spacing: SpacingTokens;
  typography: TypographyTokens;
  borderRadius: BorderRadiusTokens;
  shadows: ShadowTokens;
}

/**
 * Component variant definition
 */
export interface ComponentVariant {
  name: string;
  component: string;
  description: string;
  code: string;
}

/**
 * Generated file
 */
export interface GeneratedFile {
  path: string;
  content: string;
  type: 'config' | 'component' | 'style' | 'type' | 'index' | 'utility';
}

/**
 * Generation result
 */
export interface GenerationResult {
  packageName: string;
  displayName: string;
  description: string;
  theme: ThemeTokens;
  components: ComponentVariant[];
  files: GeneratedFile[];
}

/**
 * Generation options
 */
export interface GenerationOptions {
  mode: InputMode;
  packageName: string;
  description?: string;
  prompt?: string;
  figmaUrl?: string;
  imageData?: string;
  cssContent?: string;
  includeComponents?: string[];
  outputFormat?: 'esm' | 'cjs' | 'both';
}

/**
 * Theme preset
 */
export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  theme: ThemeTokens;
}
