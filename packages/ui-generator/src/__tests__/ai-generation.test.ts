/**
 * Tests for AI-powered UI generation
 */

import { describe, it, expect } from 'vitest';
import { parseDesignIntent, parseThemeResponse, checkContrastRatio, isWCAGCompliant } from '../ai/parsers';
import { validatePackageName } from '../generators/package';

describe('AI Generation', () => {
  describe('parseDesignIntent', () => {
    it('parses valid JSON design intent', () => {
      const input = JSON.stringify({
        colorMood: 'cool',
        visualStyle: 'glassmorphic',
        era: 'modern',
        density: 'comfortable',
        borderStyle: 'rounded',
        shadowIntensity: 'subtle',
        motionPreference: 'subtle',
        suggestedPrimary: '#8b5cf6',
      });

      const result = parseDesignIntent(input);

      expect(result.colorMood).toBe('cool');
      expect(result.visualStyle).toBe('glassmorphic');
      expect(result.borderStyle).toBe('rounded');
      expect(result.suggestedPrimary).toBe('#8b5cf6');
    });

    it('parses JSON wrapped in markdown code block', () => {
      const input = `\`\`\`json
{
  "colorMood": "warm",
  "visualStyle": "minimal",
  "era": "modern",
  "density": "spacious",
  "borderStyle": "sharp",
  "shadowIntensity": "none",
  "motionPreference": "static"
}
\`\`\``;

      const result = parseDesignIntent(input);

      expect(result.colorMood).toBe('warm');
      expect(result.visualStyle).toBe('minimal');
    });

    it('uses defaults for invalid enum values', () => {
      const input = JSON.stringify({
        colorMood: 'invalid',
        visualStyle: 'unknown',
        era: 'modern',
        density: 'comfortable',
        borderStyle: 'rounded',
        shadowIntensity: 'subtle',
        motionPreference: 'subtle',
      });

      const result = parseDesignIntent(input);

      expect(result.colorMood).toBe('neutral'); // default
      expect(result.visualStyle).toBe('minimal'); // default
    });
  });

  describe('parseThemeResponse', () => {
    it('parses valid theme response', () => {
      const input = JSON.stringify({
        colors: {
          primary: '#6366f1',
          secondary: '#8b5cf6',
          accent: '#06b6d4',
          background: '#0f172a',
          foreground: '#f8fafc',
          muted: '#334155',
          border: '#1e293b',
        },
        typography: {
          fontFamily: 'Inter, sans-serif',
          scale: {
            xs: '0.75rem',
            sm: '0.875rem',
            base: '1rem',
            lg: '1.125rem',
          },
        },
        spacing: {
          xs: '0.25rem',
          sm: '0.5rem',
          md: '1rem',
        },
        borderRadius: {
          sm: '0.25rem',
          md: '0.5rem',
        },
        shadows: {
          sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        },
        motion: {
          easing: { default: 'ease-out' },
          duration: { fast: '150ms' },
        },
      });

      const result = parseThemeResponse(input);

      expect(result.colors.primary).toBe('#6366f1');
      expect(result.colors.background).toBe('#0f172a');
      expect(result.typography.fontFamily).toBe('Inter, sans-serif');
    });

    it('provides defaults for missing values', () => {
      const input = JSON.stringify({
        colors: {
          primary: '#ff0000',
        },
        typography: {},
        spacing: {},
        borderRadius: {},
        shadows: {},
        motion: {},
      });

      const result = parseThemeResponse(input);

      expect(result.colors.primary).toBe('#ff0000');
      expect(result.colors.secondary).toBe('#8b5cf6'); // default
      expect(result.typography.fontFamily).toBe('Inter, system-ui, sans-serif'); // default
    });
  });

  describe('WCAG Compliance', () => {
    it('calculates contrast ratio correctly', () => {
      // White on black should have high contrast
      const ratio1 = checkContrastRatio('#ffffff', '#000000');
      expect(ratio1).toBeGreaterThan(20);

      // Similar colors should have low contrast
      const ratio2 = checkContrastRatio('#888888', '#777777');
      expect(ratio2).toBeLessThan(2);
    });

    it('validates WCAG AA compliance', () => {
      // High contrast passes
      expect(isWCAGCompliant('#ffffff', '#000000', 'AA')).toBe(true);

      // Low contrast fails
      expect(isWCAGCompliant('#888888', '#999999', 'AA')).toBe(false);

      // Standard dark theme should pass
      expect(isWCAGCompliant('#f8fafc', '#0f172a', 'AA')).toBe(true);
    });

    it('validates WCAG AAA compliance', () => {
      // Needs 7:1 ratio
      expect(isWCAGCompliant('#ffffff', '#000000', 'AAA')).toBe(true);
      expect(isWCAGCompliant('#f8fafc', '#334155', 'AAA')).toBe(false);
    });
  });

  describe('Package Name Validation', () => {
    it('validates correct package names', () => {
      expect(validatePackageName('glassmorphic').valid).toBe(true);
      expect(validatePackageName('dark-theme').valid).toBe(true);
      expect(validatePackageName('ui-v2').valid).toBe(true);
    });

    it('rejects invalid package names', () => {
      expect(validatePackageName('').valid).toBe(false);
      expect(validatePackageName('a').valid).toBe(false);
      expect(validatePackageName('Invalid-Name').valid).toBe(false);
      expect(validatePackageName('has spaces').valid).toBe(false);
      expect(validatePackageName('has.dots').valid).toBe(false);
    });

    it('rejects reserved names', () => {
      expect(validatePackageName('node').valid).toBe(false);
      expect(validatePackageName('react').valid).toBe(false);
      expect(validatePackageName('npm').valid).toBe(false);
    });
  });
});

describe('Theme Generation', () => {
  describe('Template-based generation', () => {
    it('generates theme from prompt keywords', async () => {
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const neonTheme = generateThemeFromPrompt('neon cyberpunk style');
      expect(neonTheme.colors.primary).toBe('#00ff88');

      const pastelTheme = generateThemeFromPrompt('soft pastel colors');
      expect(pastelTheme.colors.background).toBe('#faf5ff');

      const minimalTheme = generateThemeFromPrompt('clean minimal design');
      expect(minimalTheme.colors.primary).toBe('#18181b');
    });

    it('adjusts border radius for sharp style', async () => {
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const theme = generateThemeFromPrompt('sharp angular design');
      expect(theme.borderRadius.sm).toBe('0.125rem');
    });

    it('adjusts border radius for pill style', async () => {
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const theme = generateThemeFromPrompt('pill rounded buttons');
      expect(theme.borderRadius.md).toBe('0.75rem');
    });
  });
});

describe('Component Generation', () => {
  describe('Template-based generation', () => {
    it('generates expected components', async () => {
      const { generateComponents } = await import('../generators/components');
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const theme = generateThemeFromPrompt('modern theme');
      const components = generateComponents(theme);

      expect(components).toHaveLength(4); // default: button, card, input, badge
      expect(components.map((c) => c.name)).toContain('Button');
      expect(components.map((c) => c.name)).toContain('Card');
    });

    it('generates specific component types', async () => {
      const { generateComponents } = await import('../generators/components');
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const theme = generateThemeFromPrompt('modern theme');
      const components = generateComponents(theme, ['button', 'alert']);

      expect(components).toHaveLength(2);
      expect(components[0].name).toBe('Button');
      expect(components[1].name).toBe('Alert');
    });

    it('component code includes required patterns', async () => {
      const { generateComponents } = await import('../generators/components');
      const { generateThemeFromPrompt } = await import('../generators/theme');

      const theme = generateThemeFromPrompt('modern theme');
      const components = generateComponents(theme, ['button']);

      const buttonCode = components[0].code;

      expect(buttonCode).toContain('forwardRef');
      expect(buttonCode).toContain('displayName');
      expect(buttonCode).toContain('cn(');
    });
  });

  describe('Available AI components', () => {
    it('returns all 22 components', async () => {
      const { getAvailableAIComponents } = await import('../generators/components');

      const { atoms, molecules } = getAvailableAIComponents();

      expect(atoms).toHaveLength(13);
      expect(molecules).toHaveLength(9);
      expect(atoms).toContain('button');
      expect(atoms).toContain('tooltip');
      expect(molecules).toContain('card');
      expect(molecules).toContain('breadcrumb');
    });
  });
});
