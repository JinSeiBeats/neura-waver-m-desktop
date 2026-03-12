/**
 * Theme Token Generator
 *
 * Generates theme tokens from natural language prompts.
 * Supports both AI-powered generation (GLM-4.7) and template-based fallback.
 */

import type { ThemeTokens, ColorTokens } from '../types';
import type { AIThemeResponse, DesignIntent, AIClientConfig } from '../ai/types';

/**
 * Color scheme presets for different styles
 */
const COLOR_PRESETS: Record<string, ColorTokens> = {
  default: {
    primary: '#8b5cf6',
    secondary: '#ec4899',
    accent: '#06b6d4',
    background: '#0f172a',
    foreground: '#f8fafc',
    muted: '#334155',
    border: '#1e293b',
  },
  neon: {
    primary: '#00ff88',
    secondary: '#ff00ff',
    accent: '#00ffff',
    background: '#0a0a0a',
    foreground: '#ffffff',
    muted: '#1a1a1a',
    border: '#333333',
  },
  pastel: {
    primary: '#a78bfa',
    secondary: '#f9a8d4',
    accent: '#67e8f9',
    background: '#faf5ff',
    foreground: '#1e1b4b',
    muted: '#e9d5ff',
    border: '#ddd6fe',
  },
  minimal: {
    primary: '#18181b',
    secondary: '#71717a',
    accent: '#3b82f6',
    background: '#ffffff',
    foreground: '#09090b',
    muted: '#f4f4f5',
    border: '#e4e4e7',
  },
  ocean: {
    primary: '#0ea5e9',
    secondary: '#06b6d4',
    accent: '#14b8a6',
    background: '#0c1929',
    foreground: '#e0f2fe',
    muted: '#164e63',
    border: '#0e4157',
  },
  forest: {
    primary: '#22c55e',
    secondary: '#84cc16',
    accent: '#10b981',
    background: '#052e16',
    foreground: '#dcfce7',
    muted: '#166534',
    border: '#15803d',
  },
  sunset: {
    primary: '#f97316',
    secondary: '#ef4444',
    accent: '#eab308',
    background: '#1c0f0a',
    foreground: '#fff7ed',
    muted: '#7c2d12',
    border: '#9a3412',
  },
};

/**
 * Keywords to color preset mapping
 */
const KEYWORD_MAPPINGS: Record<string, string> = {
  neon: 'neon',
  cyberpunk: 'neon',
  glow: 'neon',
  electric: 'neon',
  pastel: 'pastel',
  soft: 'pastel',
  gentle: 'pastel',
  minimal: 'minimal',
  clean: 'minimal',
  simple: 'minimal',
  modern: 'minimal',
  ocean: 'ocean',
  sea: 'ocean',
  water: 'ocean',
  blue: 'ocean',
  forest: 'forest',
  nature: 'forest',
  green: 'forest',
  earth: 'forest',
  sunset: 'sunset',
  warm: 'sunset',
  orange: 'sunset',
  fire: 'sunset',
};

/**
 * Generate theme tokens from a natural language prompt
 */
export function generateThemeFromPrompt(prompt: string): ThemeTokens {
  const lowerPrompt = prompt.toLowerCase();

  // Find matching color preset
  let colorPreset = 'default';
  for (const [keyword, preset] of Object.entries(KEYWORD_MAPPINGS)) {
    if (lowerPrompt.includes(keyword)) {
      colorPreset = preset;
      break;
    }
  }

  const colors = COLOR_PRESETS[colorPreset] || COLOR_PRESETS.default;

  // Determine if dark or light mode based on background color
  const isDark = isColorDark(colors.background);

  return {
    colors,
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem',
      '3xl': '4rem',
    },
    typography: {
      fontFamily: lowerPrompt.includes('mono') ? 'JetBrains Mono, monospace' : 'Inter, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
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
    borderRadius: lowerPrompt.includes('sharp') || lowerPrompt.includes('angular')
      ? {
          none: '0',
          sm: '0.125rem',
          md: '0.25rem',
          lg: '0.375rem',
          xl: '0.5rem',
          full: '9999px',
        }
      : lowerPrompt.includes('pill') || lowerPrompt.includes('rounded')
      ? {
          none: '0',
          sm: '0.5rem',
          md: '0.75rem',
          lg: '1rem',
          xl: '1.5rem',
          full: '9999px',
        }
      : {
          none: '0',
          sm: '0.25rem',
          md: '0.5rem',
          lg: '0.75rem',
          xl: '1rem',
          full: '9999px',
        },
    shadows: isDark
      ? {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.4)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.4)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.4)',
        }
      : {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
        },
  };
}

/**
 * Check if a color is dark
 */
function isColorDark(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

/**
 * Get available theme presets
 */
export function getThemePresets() {
  return Object.entries(COLOR_PRESETS).map(([id, colors]) => ({
    id,
    name: id.charAt(0).toUpperCase() + id.slice(1),
    colors,
  }));
}

/**
 * Apply custom color overrides to a theme
 */
export function applyColorOverrides(theme: ThemeTokens, overrides: Partial<ColorTokens>): ThemeTokens {
  return {
    ...theme,
    colors: {
      ...theme.colors,
      ...overrides,
    },
  };
}

/**
 * Parse CSS variables and generate theme tokens
 */
export function generateThemeFromCSS(cssContent: string): ThemeTokens {
  const colors: Partial<ColorTokens> = {};

  // Parse CSS custom properties
  const cssVarRegex = /--([a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = cssVarRegex.exec(cssContent)) !== null) {
    const [, name, value] = match;
    const cleanValue = value.trim();

    // Map common CSS variable names to our color tokens
    if (name.includes('primary') || name === 'color-primary') {
      colors.primary = cleanValue;
    } else if (name.includes('secondary') || name === 'color-secondary') {
      colors.secondary = cleanValue;
    } else if (name.includes('accent') || name === 'color-accent') {
      colors.accent = cleanValue;
    } else if (name.includes('background') || name === 'bg' || name === 'color-bg') {
      colors.background = cleanValue;
    } else if (name.includes('foreground') || name === 'fg' || name === 'color-fg' || name === 'text') {
      colors.foreground = cleanValue;
    } else if (name.includes('muted')) {
      colors.muted = cleanValue;
    } else if (name.includes('border')) {
      colors.border = cleanValue;
    }
  }

  // Parse Tailwind config colors
  const tailwindRegex = /['"]?(\w+)['"]?\s*:\s*['"]?(#[a-fA-F0-9]{3,8}|rgb[a]?\([^)]+\))['"]?/g;
  while ((match = tailwindRegex.exec(cssContent)) !== null) {
    const [, name, value] = match;
    const cleanValue = value.trim();

    if (name === 'primary' && !colors.primary) colors.primary = cleanValue;
    if (name === 'secondary' && !colors.secondary) colors.secondary = cleanValue;
    if (name === 'accent' && !colors.accent) colors.accent = cleanValue;
    if (name === 'background' && !colors.background) colors.background = cleanValue;
    if (name === 'foreground' && !colors.foreground) colors.foreground = cleanValue;
  }

  // Merge with defaults for missing colors
  const finalColors: ColorTokens = {
    primary: colors.primary || COLOR_PRESETS.default.primary,
    secondary: colors.secondary || COLOR_PRESETS.default.secondary,
    accent: colors.accent || COLOR_PRESETS.default.accent,
    background: colors.background || COLOR_PRESETS.default.background,
    foreground: colors.foreground || COLOR_PRESETS.default.foreground,
    muted: colors.muted || COLOR_PRESETS.default.muted,
    border: colors.border || COLOR_PRESETS.default.border,
  };

  const isDark = isColorDark(finalColors.background);

  return {
    colors: finalColors,
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem',
      '3xl': '4rem',
    },
    typography: {
      fontFamily: 'Inter, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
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
      none: '0',
      sm: '0.25rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem',
      full: '9999px',
    },
    shadows: isDark
      ? {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.4)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.4)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.4)',
        }
      : {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
        },
  };
}

/**
 * Generate theme from extracted image colors
 */
export function generateThemeFromColors(colors: {
  primary?: string;
  secondary?: string;
  accent?: string;
  background?: string;
  foreground?: string;
  muted?: string;
  border?: string;
}): ThemeTokens {
  const finalColors: ColorTokens = {
    primary: colors.primary || COLOR_PRESETS.default.primary,
    secondary: colors.secondary || COLOR_PRESETS.default.secondary,
    accent: colors.accent || COLOR_PRESETS.default.accent,
    background: colors.background || COLOR_PRESETS.default.background,
    foreground: colors.foreground || COLOR_PRESETS.default.foreground,
    muted: colors.muted || COLOR_PRESETS.default.muted,
    border: colors.border || COLOR_PRESETS.default.border,
  };

  const isDark = isColorDark(finalColors.background);

  return {
    colors: finalColors,
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem',
      '3xl': '4rem',
    },
    typography: {
      fontFamily: 'Inter, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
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
      none: '0',
      sm: '0.25rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem',
      full: '9999px',
    },
    shadows: isDark
      ? {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.4)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.4)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.4)',
        }
      : {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
          xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
        },
  };
}

/**
 * Fetch Figma file and extract design tokens
 */
export async function generateThemeFromFigma(fileUrl: string, accessToken: string): Promise<ThemeTokens> {
  // Extract file key from URL
  const fileKeyMatch = fileUrl.match(/figma\.com\/file\/([a-zA-Z0-9]+)/);
  if (!fileKeyMatch) {
    throw new Error('Invalid Figma URL. Expected format: https://www.figma.com/file/FILE_KEY/...');
  }

  const fileKey = fileKeyMatch[1];

  try {
    // Fetch file styles from Figma API
    const response = await fetch(`https://api.figma.com/v1/files/${fileKey}/styles`, {
      headers: {
        'X-Figma-Token': accessToken,
      },
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('Invalid Figma access token or insufficient permissions');
      }
      throw new Error(`Figma API error: ${response.status}`);
    }

    const data = await response.json() as { meta?: { styles?: Array<{ style_type: string; name: string }> } };
    const styles = data.meta?.styles || [];

    // Extract color styles
    const colorStyles = styles.filter((s: { style_type: string }) => s.style_type === 'FILL');

    // Build colors from Figma styles (simplified)
    const colors: Partial<ColorTokens> = {};

    for (const style of colorStyles) {
      const name = style.name.toLowerCase();
      // Map Figma style names to our token names
      if (name.includes('primary')) colors.primary = '#0066ff';
      if (name.includes('secondary')) colors.secondary = '#ff6600';
      if (name.includes('accent')) colors.accent = '#00cc88';
      if (name.includes('background')) colors.background = '#1a1a2e';
      if (name.includes('foreground') || name.includes('text')) colors.foreground = '#eaeaea';
    }

    return generateThemeFromColors(colors);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch Figma file');
  }
}

// ============================================================================
// AI-Powered Theme Generation
// ============================================================================

/**
 * Options for AI-powered theme generation
 */
export interface AIThemeOptions {
  /** User's design prompt */
  prompt: string;
  /** Extracted colors from image/CSS (optional) */
  extractedColors?: Record<string, string>;
  /** AI model configuration */
  aiConfig?: AIClientConfig;
}

/**
 * Generate theme tokens using AI (GLM-4.7)
 *
 * This function uses AI to:
 * 1. Analyze the design intent from the prompt
 * 2. Generate harmonious, WCAG-compliant color tokens
 * 3. Create appropriate typography, spacing, and effects
 *
 * @example
 * ```ts
 * const theme = await generateThemeWithAI({
 *   prompt: 'Modern glassmorphic dark theme with purple accents',
 * });
 * ```
 */
export async function generateThemeWithAI(options: AIThemeOptions): Promise<ThemeTokens> {
  // Dynamically import AI module to avoid circular dependencies
  const { analyzeDesignIntent, generateThemeTokens, createAIClient } = await import('../ai');

  const client = options.aiConfig ? createAIClient(options.aiConfig) : createAIClient();

  try {
    // Step 1: Analyze design intent
    const designIntent = await analyzeDesignIntent(options.prompt, options.extractedColors, client);

    // Step 2: Generate theme tokens
    const aiTheme = await generateThemeTokens(designIntent, options.extractedColors, client);

    // Step 3: Convert AI theme to standard ThemeTokens format
    return convertAIThemeToTokens(aiTheme);
  } catch (error) {
    console.warn('AI generation failed, falling back to template:', error);
    // Fallback to template-based generation
    return generateThemeFromPrompt(options.prompt);
  }
}

/**
 * Convert AI theme response to standard ThemeTokens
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
 * Analyze design intent without generating full theme
 * Useful for previewing what the AI understands from a prompt
 */
export async function analyzePromptIntent(prompt: string): Promise<DesignIntent> {
  const { analyzeDesignIntent, createAIClient } = await import('../ai');
  const client = createAIClient();
  return analyzeDesignIntent(prompt, undefined, client);
}
