/**
 * AI Prompts for Design Token Generation
 */

import type { DesignIntent, AIThemeResponse } from '../types';

/**
 * System prompt for design intent analysis
 */
export const DESIGN_INTENT_SYSTEM_PROMPT = `You are a senior design systems engineer with expertise in visual design, color theory, and user experience.

Your task is to analyze a design request and extract structured design intent that will guide UI package generation.

Always respond with valid JSON matching the requested schema. Be specific and decisive in your choices.`;

/**
 * Generate design intent analysis prompt
 */
export function getDesignIntentPrompt(userPrompt: string, extractedColors?: Record<string, string>): string {
  let prompt = `Analyze this design request and extract structured design intent:

**Design Request:** "${userPrompt}"
`;

  if (extractedColors && Object.keys(extractedColors).length > 0) {
    prompt += `
**Reference Colors Extracted:**
${Object.entries(extractedColors)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join('\n')}
`;
  }

  prompt += `
**Output JSON Schema:**
\`\`\`json
{
  "colorMood": "warm" | "cool" | "neutral" | "vibrant",
  "visualStyle": "flat" | "glassmorphic" | "neumorphic" | "material" | "minimal",
  "era": "modern" | "retro" | "futuristic" | "classic",
  "density": "compact" | "comfortable" | "spacious",
  "borderStyle": "sharp" | "rounded" | "pill",
  "shadowIntensity": "none" | "subtle" | "pronounced" | "dramatic",
  "motionPreference": "static" | "subtle" | "energetic",
  "suggestedPrimary": "#hex color based on the request"
}
\`\`\`

Analyze the design request carefully:
1. Identify color mood from keywords (e.g., "neon" = vibrant, "minimal" = neutral)
2. Identify visual style (e.g., "glassmorphic", "flat", "material")
3. Identify era/aesthetic (e.g., "cyberpunk" = futuristic, "retro" = retro)
4. Determine appropriate density based on use case
5. Choose border style matching the aesthetic
6. Set shadow intensity appropriate to the style
7. Suggest a primary color hex that matches the overall mood

Respond with ONLY the JSON object, no additional text.`;

  return prompt;
}

/**
 * System prompt for theme token generation
 */
export const THEME_TOKENS_SYSTEM_PROMPT = `You are a senior design systems engineer specializing in design tokens and CSS custom properties.

Your task is to generate a complete, production-ready set of design tokens for a UI component library.

**Requirements:**
1. All colors must be WCAG AA compliant (4.5:1 contrast ratio for text on background)
2. Typography scale should use a modular ratio (1.25 or 1.333)
3. Spacing should follow a 4px or 8px base grid
4. Include semantic color variations (hover, pressed states)
5. Ensure colors work together harmoniously

Always respond with valid JSON matching the requested schema.`;

/**
 * Generate theme tokens prompt
 */
export function getThemeTokensPrompt(designIntent: DesignIntent, extractedColors?: Record<string, string>): string {
  let prompt = `Generate complete design tokens based on this design intent:

**Design Intent:**
- Color Mood: ${designIntent.colorMood}
- Visual Style: ${designIntent.visualStyle}
- Era: ${designIntent.era}
- Density: ${designIntent.density}
- Border Style: ${designIntent.borderStyle}
- Shadow Intensity: ${designIntent.shadowIntensity}
- Motion Preference: ${designIntent.motionPreference}
${designIntent.suggestedPrimary ? `- Suggested Primary: ${designIntent.suggestedPrimary}` : ''}
`;

  if (extractedColors && Object.keys(extractedColors).length > 0) {
    prompt += `
**Reference Colors to incorporate:**
${Object.entries(extractedColors)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join('\n')}
`;
  }

  prompt += `
**Output JSON Schema:**
\`\`\`json
{
  "colors": {
    "primary": "#hex - main brand color",
    "primaryHover": "#hex - primary hover state (slightly lighter/darker)",
    "primaryPressed": "#hex - primary pressed state",
    "secondary": "#hex - secondary brand color",
    "secondaryHover": "#hex - secondary hover state",
    "accent": "#hex - accent/highlight color",
    "background": "#hex - main background",
    "backgroundAlt": "#hex - alternate/elevated background",
    "foreground": "#hex - main text color",
    "foregroundMuted": "#hex - secondary text color",
    "muted": "#hex - muted backgrounds/disabled states",
    "border": "#hex - border color",
    "destructive": "#hex - error/danger color",
    "success": "#hex - success color",
    "warning": "#hex - warning color"
  },
  "typography": {
    "fontFamily": "font stack string",
    "fontFamilyMono": "monospace font stack",
    "scale": {
      "xs": "0.75rem",
      "sm": "0.875rem",
      "base": "1rem",
      "lg": "1.125rem",
      "xl": "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem"
    }
  },
  "spacing": {
    "xs": "0.25rem",
    "sm": "0.5rem",
    "md": "1rem",
    "lg": "1.5rem",
    "xl": "2rem",
    "2xl": "3rem",
    "3xl": "4rem"
  },
  "borderRadius": {
    "none": "0",
    "sm": "value based on borderStyle",
    "md": "value based on borderStyle",
    "lg": "value based on borderStyle",
    "xl": "value based on borderStyle",
    "full": "9999px"
  },
  "shadows": {
    "sm": "shadow value based on shadowIntensity",
    "md": "shadow value based on shadowIntensity",
    "lg": "shadow value based on shadowIntensity",
    "xl": "shadow value based on shadowIntensity"
  },
  "motion": {
    "easing": {
      "default": "cubic-bezier value",
      "in": "cubic-bezier value",
      "out": "cubic-bezier value",
      "inOut": "cubic-bezier value"
    },
    "duration": {
      "fast": "150ms",
      "normal": "250ms",
      "slow": "400ms"
    }
  }
}
\`\`\`

**Guidelines:**
- For "${designIntent.borderStyle}" border style: ${getBorderStyleGuidance(designIntent.borderStyle)}
- For "${designIntent.shadowIntensity}" shadows: ${getShadowGuidance(designIntent.shadowIntensity)}
- For "${designIntent.visualStyle}" style: ${getVisualStyleGuidance(designIntent.visualStyle)}
- Ensure foreground has >4.5:1 contrast with background
- Adjust primary/secondary to be harmonious with background

Respond with ONLY the JSON object, no additional text.`;

  return prompt;
}

function getBorderStyleGuidance(style: string): string {
  switch (style) {
    case 'sharp':
      return 'Use small values (0-0.25rem for sm/md)';
    case 'rounded':
      return 'Use moderate values (0.375rem-0.75rem for sm/md)';
    case 'pill':
      return 'Use large values (0.5rem-1.5rem for sm/md)';
    default:
      return 'Use moderate rounded values';
  }
}

function getShadowGuidance(intensity: string): string {
  switch (intensity) {
    case 'none':
      return 'Use "none" or very subtle shadows (0 1px 2px)';
    case 'subtle':
      return 'Use light shadows with low opacity (0.05-0.1)';
    case 'pronounced':
      return 'Use visible shadows with medium opacity (0.1-0.2)';
    case 'dramatic':
      return 'Use bold shadows with higher opacity (0.2-0.4) and larger spread';
    default:
      return 'Use subtle shadows';
  }
}

function getVisualStyleGuidance(style: string): string {
  switch (style) {
    case 'glassmorphic':
      return 'Consider semi-transparent backgrounds, backdrop blur effects, and subtle borders';
    case 'neumorphic':
      return 'Use soft shadows both inset and outset, subtle color variations';
    case 'material':
      return 'Use elevation-based shadows, clear hierarchy, vibrant colors';
    case 'minimal':
      return 'Minimal shadows, focus on typography and whitespace';
    case 'flat':
      return 'No shadows, solid colors, clear boundaries';
    default:
      return 'Balance between flat and elevated elements';
  }
}

/**
 * Validate AI theme response structure
 */
export function validateThemeResponse(response: unknown): response is AIThemeResponse {
  if (typeof response !== 'object' || response === null) return false;

  const r = response as Record<string, unknown>;

  // Check required top-level keys
  const requiredKeys = ['colors', 'typography', 'spacing', 'borderRadius', 'shadows', 'motion'];
  for (const key of requiredKeys) {
    if (!(key in r)) return false;
  }

  // Check colors
  const colors = r.colors as Record<string, unknown>;
  const requiredColors = ['primary', 'secondary', 'accent', 'background', 'foreground', 'muted', 'border'];
  for (const color of requiredColors) {
    if (typeof colors[color] !== 'string') return false;
  }

  return true;
}
