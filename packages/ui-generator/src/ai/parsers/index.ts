/**
 * AI Response Parsers
 *
 * Utilities for parsing and validating AI-generated content
 */

import type { DesignIntent, AIThemeResponse, AIComponentResponse } from '../types';

/**
 * Parse and validate design intent from AI response
 */
export function parseDesignIntent(content: string): DesignIntent {
  // Extract JSON from potential markdown code block
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonString = jsonMatch ? jsonMatch[1].trim() : content.trim();

  try {
    const parsed = JSON.parse(jsonString);

    // Validate and provide defaults
    return {
      colorMood: validateEnum(parsed.colorMood, ['warm', 'cool', 'neutral', 'vibrant'], 'neutral'),
      visualStyle: validateEnum(
        parsed.visualStyle,
        ['flat', 'glassmorphic', 'neumorphic', 'material', 'minimal'],
        'minimal'
      ),
      era: validateEnum(parsed.era, ['modern', 'retro', 'futuristic', 'classic'], 'modern'),
      density: validateEnum(parsed.density, ['compact', 'comfortable', 'spacious'], 'comfortable'),
      borderStyle: validateEnum(parsed.borderStyle, ['sharp', 'rounded', 'pill'], 'rounded'),
      shadowIntensity: validateEnum(parsed.shadowIntensity, ['none', 'subtle', 'pronounced', 'dramatic'], 'subtle'),
      motionPreference: validateEnum(parsed.motionPreference, ['static', 'subtle', 'energetic'], 'subtle'),
      suggestedPrimary: validateHexColor(parsed.suggestedPrimary),
    };
  } catch (error) {
    throw new Error(`Failed to parse design intent: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse and validate theme response from AI
 */
export function parseThemeResponse(content: string): AIThemeResponse {
  // Extract JSON from potential markdown code block
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonString = jsonMatch ? jsonMatch[1].trim() : content.trim();

  try {
    const parsed = JSON.parse(jsonString);

    // Validate colors
    const colors = {
      primary: validateHexColor(parsed.colors?.primary) || '#6366f1',
      primaryHover: validateHexColor(parsed.colors?.primaryHover) || adjustColor(parsed.colors?.primary, 10),
      primaryPressed: validateHexColor(parsed.colors?.primaryPressed) || adjustColor(parsed.colors?.primary, -10),
      secondary: validateHexColor(parsed.colors?.secondary) || '#8b5cf6',
      secondaryHover: validateHexColor(parsed.colors?.secondaryHover) || adjustColor(parsed.colors?.secondary, 10),
      accent: validateHexColor(parsed.colors?.accent) || '#06b6d4',
      background: validateHexColor(parsed.colors?.background) || '#0f172a',
      backgroundAlt: validateHexColor(parsed.colors?.backgroundAlt) || '#1e293b',
      foreground: validateHexColor(parsed.colors?.foreground) || '#f8fafc',
      foregroundMuted: validateHexColor(parsed.colors?.foregroundMuted) || '#94a3b8',
      muted: validateHexColor(parsed.colors?.muted) || '#334155',
      border: validateHexColor(parsed.colors?.border) || '#1e293b',
      destructive: validateHexColor(parsed.colors?.destructive) || '#ef4444',
      success: validateHexColor(parsed.colors?.success) || '#22c55e',
      warning: validateHexColor(parsed.colors?.warning) || '#f59e0b',
    };

    // Validate typography
    const typography = {
      fontFamily: parsed.typography?.fontFamily || 'Inter, system-ui, sans-serif',
      fontFamilyMono: parsed.typography?.fontFamilyMono || 'JetBrains Mono, monospace',
      scale: {
        xs: parsed.typography?.scale?.xs || '0.75rem',
        sm: parsed.typography?.scale?.sm || '0.875rem',
        base: parsed.typography?.scale?.base || '1rem',
        lg: parsed.typography?.scale?.lg || '1.125rem',
        xl: parsed.typography?.scale?.xl || '1.25rem',
        '2xl': parsed.typography?.scale?.['2xl'] || '1.5rem',
        '3xl': parsed.typography?.scale?.['3xl'] || '1.875rem',
        '4xl': parsed.typography?.scale?.['4xl'] || '2.25rem',
      },
    };

    // Validate spacing
    const spacing = {
      xs: parsed.spacing?.xs || '0.25rem',
      sm: parsed.spacing?.sm || '0.5rem',
      md: parsed.spacing?.md || '1rem',
      lg: parsed.spacing?.lg || '1.5rem',
      xl: parsed.spacing?.xl || '2rem',
      '2xl': parsed.spacing?.['2xl'] || '3rem',
      '3xl': parsed.spacing?.['3xl'] || '4rem',
    };

    // Validate border radius
    const borderRadius = {
      none: '0',
      sm: parsed.borderRadius?.sm || '0.25rem',
      md: parsed.borderRadius?.md || '0.5rem',
      lg: parsed.borderRadius?.lg || '0.75rem',
      xl: parsed.borderRadius?.xl || '1rem',
      full: '9999px',
    };

    // Validate shadows
    const shadows = {
      sm: parsed.shadows?.sm || '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      md: parsed.shadows?.md || '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      lg: parsed.shadows?.lg || '0 10px 15px -3px rgb(0 0 0 / 0.1)',
      xl: parsed.shadows?.xl || '0 20px 25px -5px rgb(0 0 0 / 0.1)',
    };

    // Validate motion
    const motion = {
      easing: {
        default: parsed.motion?.easing?.default || 'cubic-bezier(0.4, 0, 0.2, 1)',
        in: parsed.motion?.easing?.in || 'cubic-bezier(0.4, 0, 1, 1)',
        out: parsed.motion?.easing?.out || 'cubic-bezier(0, 0, 0.2, 1)',
        inOut: parsed.motion?.easing?.inOut || 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      duration: {
        fast: parsed.motion?.duration?.fast || '150ms',
        normal: parsed.motion?.duration?.normal || '250ms',
        slow: parsed.motion?.duration?.slow || '400ms',
      },
    };

    return {
      colors,
      typography,
      spacing,
      borderRadius,
      shadows,
      motion,
    };
  } catch (error) {
    throw new Error(`Failed to parse theme response: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse component code from AI response
 */
export function parseComponentCode(content: string): string {
  // Extract code from markdown code block
  const codeMatch = content.match(/```(?:tsx?|typescript|javascript)?\s*([\s\S]*?)```/);
  let code = codeMatch ? codeMatch[1].trim() : content.trim();

  // Basic validation
  if (!code.includes('forwardRef')) {
    console.warn('Generated component may not use forwardRef pattern');
  }

  if (!code.includes('displayName')) {
    // Try to add displayName if missing
    const componentMatch = code.match(/export const (\w+)\s*=/);
    if (componentMatch) {
      const name = componentMatch[1];
      code += `\n\n${name}.displayName = '${name}';`;
    }
  }

  return code;
}

/**
 * Parse batch component response
 */
export function parseBatchComponents(content: string): AIComponentResponse[] {
  // Extract JSON from potential markdown code block
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonString = jsonMatch ? jsonMatch[1].trim() : content.trim();

  try {
    const parsed = JSON.parse(jsonString);
    const components = parsed.components || parsed;

    if (!Array.isArray(components)) {
      throw new Error('Expected array of components');
    }

    return components.map((comp: Record<string, unknown>) => ({
      name: String(comp.name || 'Component'),
      displayName: String(comp.displayName || comp.name || 'Component'),
      description: String(comp.description || ''),
      code: parseComponentCode(String(comp.code || '')),
      variants: Array.isArray(comp.variants) ? comp.variants.map(String) : [],
      props: Array.isArray(comp.props)
        ? comp.props.map((p: Record<string, unknown>) => ({
            name: String(p.name || ''),
            type: String(p.type || 'unknown'),
            description: String(p.description || ''),
            required: Boolean(p.required),
          }))
        : [],
    }));
  } catch (error) {
    throw new Error(`Failed to parse batch components: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper functions

function validateEnum<T extends string>(value: unknown, allowed: T[], defaultValue: T): T {
  if (typeof value === 'string' && allowed.includes(value as T)) {
    return value as T;
  }
  return defaultValue;
}

function validateHexColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const hex = value.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(hex)) {
    return hex;
  }
  return undefined;
}

function adjustColor(hex: string | undefined, amount: number): string {
  if (!hex) return '#000000';

  // Simple lightness adjustment
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);

  const adjust = (c: number) => Math.min(255, Math.max(0, c + amount));

  return `#${adjust(r).toString(16).padStart(2, '0')}${adjust(g).toString(16).padStart(2, '0')}${adjust(b).toString(16).padStart(2, '0')}`;
}

/**
 * Validate generated TypeScript code compiles
 */
export async function validateTypeScript(code: string): Promise<{ valid: boolean; errors: string[] }> {
  // Basic syntax validation without full TypeScript compiler
  const errors: string[] = [];

  // Check for common issues
  if (!code.includes("import * as React from 'react'") && !code.includes("import React from 'react'")) {
    if (code.includes('React.')) {
      errors.push('Missing React import');
    }
  }

  if (code.includes('export const') && !code.includes('forwardRef')) {
    errors.push('Component should use forwardRef pattern');
  }

  // Check for unbalanced braces
  const openBraces = (code.match(/{/g) || []).length;
  const closeBraces = (code.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push(`Unbalanced braces: ${openBraces} open, ${closeBraces} close`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check WCAG contrast ratio
 */
export function checkContrastRatio(foreground: string, background: string): number {
  const getLuminance = (hex: string): number => {
    const rgb = hex
      .replace('#', '')
      .match(/.{2}/g)!
      .map((c) => {
        const sRGB = parseInt(c, 16) / 255;
        return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
      });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if colors meet WCAG AA standard
 */
export function isWCAGCompliant(foreground: string, background: string, level: 'AA' | 'AAA' = 'AA'): boolean {
  const ratio = checkContrastRatio(foreground, background);
  return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
}
