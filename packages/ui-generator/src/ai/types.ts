/**
 * AI Service Types for UI Generator
 */

export type AIModel = 'glm-4.7' | 'glm-4-plus' | 'claude-sonnet' | 'claude-opus';

export interface AIClientConfig {
  /** AI model to use (default: glm-4.7) */
  model?: AIModel;
  /** API base URL (default: from env) */
  baseUrl?: string;
  /** API key (default: from env) */
  apiKey?: string;
  /** Temperature for creativity (0.0-1.0, default: 0.7) */
  temperature?: number;
  /** Max tokens for response */
  maxTokens?: number;
}

export interface AIGenerationOptions {
  /** Design prompt from user */
  prompt: string;
  /** Extracted colors from image/CSS (optional) */
  extractedColors?: Record<string, string>;
  /** Design philosophy to guide generation */
  designPhilosophy?: 'minimal' | 'expressive' | 'professional' | 'playful';
  /** Reference package style */
  referenceStyle?: 'fluent' | 'material' | 'swiss';
  /** AI model configuration */
  aiConfig?: AIClientConfig;
}

export interface DesignIntent {
  /** Color mood */
  colorMood: 'warm' | 'cool' | 'neutral' | 'vibrant';
  /** Visual style */
  visualStyle: 'flat' | 'glassmorphic' | 'neumorphic' | 'material' | 'minimal';
  /** Design era */
  era: 'modern' | 'retro' | 'futuristic' | 'classic';
  /** Visual density */
  density: 'compact' | 'comfortable' | 'spacious';
  /** Border treatment */
  borderStyle: 'sharp' | 'rounded' | 'pill';
  /** Shadow intensity */
  shadowIntensity: 'none' | 'subtle' | 'pronounced' | 'dramatic';
  /** Animation preference */
  motionPreference: 'static' | 'subtle' | 'energetic';
  /** Suggested primary color */
  suggestedPrimary?: string;
}

export interface AIThemeResponse {
  colors: {
    primary: string;
    primaryHover: string;
    primaryPressed: string;
    secondary: string;
    secondaryHover: string;
    accent: string;
    background: string;
    backgroundAlt: string;
    foreground: string;
    foregroundMuted: string;
    muted: string;
    border: string;
    destructive: string;
    success: string;
    warning: string;
  };
  typography: {
    fontFamily: string;
    fontFamilyMono: string;
    scale: Record<string, string>;
  };
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
  shadows: Record<string, string>;
  motion: {
    easing: {
      default: string;
      in: string;
      out: string;
      inOut: string;
    };
    duration: {
      fast: string;
      normal: string;
      slow: string;
    };
  };
}

export interface AIComponentResponse {
  name: string;
  displayName: string;
  description: string;
  code: string;
  variants: string[];
  props: Array<{
    name: string;
    type: string;
    description: string;
    required: boolean;
  }>;
}

export interface AIBatchComponentResponse {
  components: AIComponentResponse[];
}

export interface ComponentGenerationRequest {
  /** Component name (e.g., "Button", "Card") */
  componentName: string;
  /** Component type */
  componentType: 'atom' | 'molecule';
  /** Generated theme tokens */
  theme: AIThemeResponse;
  /** Design intent analysis */
  designIntent: DesignIntent;
  /** Variants to include */
  variants: string[];
  /** Reference code pattern (optional) */
  referenceCode?: string;
}
