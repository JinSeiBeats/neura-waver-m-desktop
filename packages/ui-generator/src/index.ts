/**
 * @mw/ui-generator
 *
 * AI-powered UI package generation library
 *
 * @example
 * ```ts
 * import { generateUIPackage, generateUIPackageWithAI } from '@mw/ui-generator';
 *
 * // Generate with AI (GLM-4.7)
 * const result = await generateUIPackageWithAI({
 *   mode: 'prompt',
 *   packageName: 'neon',
 *   prompt: 'Cyberpunk style with neon colors and dark backgrounds',
 *   useAI: true,
 * });
 *
 * // Or use template-based generation (faster, no API needed)
 * const templateResult = await generateUIPackage({
 *   mode: 'prompt',
 *   packageName: 'neon',
 *   prompt: 'Cyberpunk style with neon colors and dark backgrounds',
 * });
 * ```
 */

// Types
export type {
  InputMode,
  ColorTokens,
  SpacingTokens,
  TypographyTokens,
  BorderRadiusTokens,
  ShadowTokens,
  ThemeTokens,
  ComponentVariant,
  GeneratedFile,
  GenerationResult,
  GenerationOptions,
  ThemePreset,
} from './types';

// AI Types (AIGenerationOptions defined locally with extended properties)
export type {
  AIModel,
  AIClientConfig,
  DesignIntent,
  AIThemeResponse,
  AIComponentResponse,
} from './ai/types';

// Theme Generation (Template-based)
export {
  generateThemeFromPrompt,
  generateThemeFromCSS,
  generateThemeFromColors,
  generateThemeFromFigma,
  getThemePresets,
  applyColorOverrides,
  // AI-powered
  generateThemeWithAI,
  analyzePromptIntent,
} from './generators/theme';

// Component Generation
export {
  generateComponents,
  type ComponentType,
  // AI-powered
  generateComponentsWithAI,
  generateSingleComponentWithAI,
  getAvailableAIComponents,
  type AIComponentType,
} from './generators/components';

// Package Generation
export { generatePackageFiles } from './generators/package';

// AI Module exports
export {
  AIClient,
  createAIClient,
  generateUIPackageWithAI as generateFullPackageWithAI,
  analyzeDesignIntent,
  generateThemeTokens,
  generateAllComponents,
} from './ai';

import type { GenerationOptions, GenerationResult, ColorTokens, ThemeTokens } from './types';
import type { AIClientConfig, AIThemeResponse, DesignIntent } from './ai/types';
import {
  generateThemeFromPrompt,
  generateThemeFromCSS,
  generateThemeFromColors,
  generateThemeFromFigma,
} from './generators/theme';
import { generateComponents, generateComponentsWithAI, type AIComponentType } from './generators/components';
import { generatePackageFiles } from './generators/package';

/**
 * Extended generation options with AI support
 */
export interface AIGenerationOptions extends GenerationOptions {
  /** Enable AI-powered generation (default: false for backwards compatibility) */
  useAI?: boolean;
  /** AI model configuration */
  aiConfig?: AIClientConfig;
  /** Components to generate (for AI mode, supports all 22 components) */
  includeComponents?: string[];
}

/**
 * Extended generation result with AI metadata
 */
export interface AIGenerationResult extends GenerationResult {
  /** Whether AI was used for generation */
  usedAI: boolean;
  /** Design intent analysis (if AI was used) */
  designIntent?: DesignIntent;
  /** AI theme response (if AI was used) */
  aiTheme?: AIThemeResponse;
}

/**
 * Generate a complete UI package (template-based)
 *
 * For AI-powered generation, use generateUIPackageWithAI() instead.
 */
export async function generateUIPackage(options: GenerationOptions): Promise<GenerationResult> {
  const { mode, packageName, description = '', prompt = '' } = options;

  // Generate theme based on mode
  let theme;
  switch (mode) {
    case 'prompt':
      theme = generateThemeFromPrompt(prompt);
      break;
    case 'figma':
      if (!options.figmaUrl) {
        throw new Error('Figma URL is required for figma mode');
      }
      // For Figma, we need access token from environment or options
      const figmaToken = process.env.FIGMA_ACCESS_TOKEN || '';
      if (!figmaToken) {
        throw new Error('FIGMA_ACCESS_TOKEN environment variable is required');
      }
      theme = await generateThemeFromFigma(options.figmaUrl, figmaToken);
      break;
    case 'image':
      // Image mode expects pre-extracted colors passed in options
      if (options.imageData) {
        // Parse image colors if provided as JSON
        try {
          const colors = JSON.parse(options.imageData) as Partial<ColorTokens>;
          theme = generateThemeFromColors(colors);
        } catch {
          // If not JSON, use defaults
          theme = generateThemeFromPrompt(prompt || 'modern dark theme');
        }
      } else {
        theme = generateThemeFromPrompt(prompt || 'modern dark theme');
      }
      break;
    case 'css':
      if (!options.cssContent) {
        throw new Error('CSS content is required for css mode');
      }
      theme = generateThemeFromCSS(options.cssContent);
      break;
    default:
      theme = generateThemeFromPrompt(prompt);
  }

  // Generate components
  const components = generateComponents(theme, options.includeComponents as any);

  // Generate package files
  const files = generatePackageFiles(
    packageName,
    description || `Generated UI package: ${packageName}`,
    theme,
    components
  );

  return {
    packageName: `@mw/ui-${packageName}`,
    displayName: packageName.charAt(0).toUpperCase() + packageName.slice(1),
    description: description || `Generated UI package: ${packageName}`,
    theme,
    components,
    files,
  };
}

/**
 * Generate a complete UI package using AI (GLM-4.7)
 *
 * This function uses AI to:
 * 1. Analyze design intent from prompt
 * 2. Generate harmonious, WCAG-compliant theme tokens
 * 3. Generate production-quality React components
 *
 * @example
 * ```ts
 * const result = await generateUIPackageWithAI({
 *   mode: 'prompt',
 *   packageName: 'glassmorphic',
 *   prompt: 'Modern glassmorphic dark theme with purple accents',
 *   includeComponents: ['button', 'card', 'input', 'dialog'],
 * });
 * ```
 */
export async function generateUIPackageWithAI(options: AIGenerationOptions): Promise<AIGenerationResult> {
  const { mode, packageName, description = '', prompt = '', aiConfig, includeComponents } = options;

  // Import AI module dynamically
  const { analyzeDesignIntent, generateThemeTokens, createAIClient } = await import('./ai');

  const client = aiConfig ? createAIClient(aiConfig) : createAIClient();

  // Extract colors if provided
  let extractedColors: Record<string, string> | undefined;

  if (mode === 'image' && options.imageData) {
    try {
      extractedColors = JSON.parse(options.imageData);
    } catch {
      // Ignore parse errors
    }
  } else if (mode === 'css' && options.cssContent) {
    // Parse CSS to extract colors
    const cssColors = extractColorsFromCSS(options.cssContent);
    if (Object.keys(cssColors).length > 0) {
      extractedColors = cssColors;
    }
  }

  try {
    // Step 1: Analyze design intent
    const designIntent = await analyzeDesignIntent(prompt || 'modern minimal theme', extractedColors, client);

    // Step 2: Generate theme tokens
    const aiTheme = await generateThemeTokens(designIntent, extractedColors, client);

    // Step 3: Convert AI theme to standard ThemeTokens
    const theme = convertAIThemeToTokens(aiTheme);

    // Step 4: Generate components with AI
    const componentTypes = (includeComponents as AIComponentType[]) || undefined;
    const components = await generateComponentsWithAI({
      theme: aiTheme,
      designIntent,
      components: componentTypes,
      aiConfig,
    });

    // Step 5: Generate package files
    const files = generatePackageFiles(
      packageName,
      description || `AI-generated UI package: ${packageName}`,
      theme,
      components
    );

    return {
      packageName: `@mw/ui-${packageName}`,
      displayName: packageName.charAt(0).toUpperCase() + packageName.slice(1),
      description: description || `AI-generated UI package: ${packageName}`,
      theme,
      components,
      files,
      usedAI: true,
      designIntent,
      aiTheme,
    };
  } catch (error) {
    console.warn('AI generation failed, falling back to templates:', error);

    // Fallback to template-based generation
    const result = await generateUIPackage(options);
    return {
      ...result,
      usedAI: false,
    };
  }
}

/**
 * Helper to extract colors from CSS content
 */
function extractColorsFromCSS(css: string): Record<string, string> {
  const colors: Record<string, string> = {};
  const regex = /--([a-zA-Z0-9-]+)\s*:\s*(#[a-fA-F0-9]{3,8}|rgb[a]?\([^)]+\))/g;
  let match;

  while ((match = regex.exec(css)) !== null) {
    const [, name, value] = match;
    if (name.includes('primary')) colors.primary = value;
    else if (name.includes('secondary')) colors.secondary = value;
    else if (name.includes('accent')) colors.accent = value;
    else if (name.includes('background')) colors.background = value;
    else if (name.includes('foreground')) colors.foreground = value;
  }

  return colors;
}

/**
 * Convert AI theme to standard ThemeTokens
 */
function convertAIThemeToTokens(aiTheme: AIThemeResponse): ThemeTokens {
  return {
    colors: {
      primary: aiTheme.colors.primary,
      secondary: aiTheme.colors.secondary,
      accent: aiTheme.colors.accent,
      background: aiTheme.colors.background,
      foreground: aiTheme.colors.foreground,
      muted: aiTheme.colors.muted,
      border: aiTheme.colors.border,
      destructive: aiTheme.colors.destructive,
      success: aiTheme.colors.success,
      warning: aiTheme.colors.warning,
    },
    spacing: {
      xs: aiTheme.spacing.xs,
      sm: aiTheme.spacing.sm,
      md: aiTheme.spacing.md,
      lg: aiTheme.spacing.lg,
      xl: aiTheme.spacing.xl,
      '2xl': aiTheme.spacing['2xl'],
      '3xl': aiTheme.spacing['3xl'],
    },
    typography: {
      fontFamily: aiTheme.typography.fontFamily,
      fontSize: {
        xs: aiTheme.typography.scale.xs,
        sm: aiTheme.typography.scale.sm,
        base: aiTheme.typography.scale.base,
        lg: aiTheme.typography.scale.lg,
        xl: aiTheme.typography.scale.xl,
        '2xl': aiTheme.typography.scale['2xl'],
        '3xl': aiTheme.typography.scale['3xl'],
        '4xl': aiTheme.typography.scale['4xl'],
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75',
      },
    },
    borderRadius: {
      none: aiTheme.borderRadius.none,
      sm: aiTheme.borderRadius.sm,
      md: aiTheme.borderRadius.md,
      lg: aiTheme.borderRadius.lg,
      xl: aiTheme.borderRadius.xl,
      full: aiTheme.borderRadius.full,
    },
    shadows: {
      sm: aiTheme.shadows.sm,
      md: aiTheme.shadows.md,
      lg: aiTheme.shadows.lg,
      xl: aiTheme.shadows.xl,
    },
  };
}

/**
 * Validate package name
 */
export function validatePackageName(name: string): { valid: boolean; error?: string } {
  if (!name) {
    return { valid: false, error: 'Package name is required' };
  }
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    return { valid: false, error: 'Package name must start with a letter and contain only lowercase letters, numbers, and hyphens' };
  }
  if (name.length > 50) {
    return { valid: false, error: 'Package name must be 50 characters or less' };
  }
  return { valid: true };
}
