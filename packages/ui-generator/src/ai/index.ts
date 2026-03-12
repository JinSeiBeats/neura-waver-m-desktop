/**
 * AI Module for UI Generator
 *
 * Provides AI-powered generation capabilities using GLM-4.7.
 */

// Types
export type {
  AIModel,
  AIClientConfig,
  AIGenerationOptions,
  DesignIntent,
  AIThemeResponse,
  AIComponentResponse,
  AIBatchComponentResponse,
  ComponentGenerationRequest,
} from './types';

// Client
export { AIClient, createAIClient, getDefaultClient } from './client';

// Prompts
export {
  DESIGN_INTENT_SYSTEM_PROMPT,
  THEME_TOKENS_SYSTEM_PROMPT,
  COMPONENT_SYSTEM_PROMPT,
  getDesignIntentPrompt,
  getThemeTokensPrompt,
  getComponentPrompt,
  getBatchComponentPrompt,
  validateThemeResponse,
  COMPONENT_SPECS,
  ALL_COMPONENT_TYPES,
  ATOM_TYPES,
  MOLECULE_TYPES,
} from './prompts';

// Parsers
export {
  parseDesignIntent,
  parseThemeResponse,
  parseComponentCode,
  parseBatchComponents,
  validateTypeScript,
  checkContrastRatio,
  isWCAGCompliant,
} from './parsers';

// Main generation functions
import { AIClient, createAIClient } from './client';
import type { AIGenerationOptions, DesignIntent, AIThemeResponse, AIComponentResponse } from './types';
import {
  DESIGN_INTENT_SYSTEM_PROMPT,
  THEME_TOKENS_SYSTEM_PROMPT,
  COMPONENT_SYSTEM_PROMPT,
  getDesignIntentPrompt,
  getThemeTokensPrompt,
  getComponentPrompt,
  getBatchComponentPrompt,
  ATOM_TYPES,
  MOLECULE_TYPES,
} from './prompts';
import { parseDesignIntent, parseThemeResponse, parseBatchComponents, isWCAGCompliant } from './parsers';

/**
 * Analyze design intent from user prompt
 */
export async function analyzeDesignIntent(
  prompt: string,
  extractedColors?: Record<string, string>,
  client?: AIClient
): Promise<DesignIntent> {
  const aiClient = client || createAIClient();

  const response = await aiClient.chat([
    { role: 'system', content: DESIGN_INTENT_SYSTEM_PROMPT },
    { role: 'user', content: getDesignIntentPrompt(prompt, extractedColors) },
  ]);

  return parseDesignIntent(response);
}

/**
 * Generate theme tokens from design intent
 */
export async function generateThemeTokens(
  designIntent: DesignIntent,
  extractedColors?: Record<string, string>,
  client?: AIClient
): Promise<AIThemeResponse> {
  const aiClient = client || createAIClient();

  const response = await aiClient.chat([
    { role: 'system', content: THEME_TOKENS_SYSTEM_PROMPT },
    { role: 'user', content: getThemeTokensPrompt(designIntent, extractedColors) },
  ]);

  const theme = parseThemeResponse(response);

  // Validate contrast ratios
  const contrastOk = isWCAGCompliant(theme.colors.foreground, theme.colors.background);
  if (!contrastOk) {
    console.warn('Generated theme may not meet WCAG AA contrast requirements');
  }

  return theme;
}

/**
 * Generate all components for a theme
 */
export async function generateAllComponents(
  theme: AIThemeResponse,
  designIntent: DesignIntent,
  componentNames?: string[],
  client?: AIClient
): Promise<AIComponentResponse[]> {
  const aiClient = client || createAIClient();
  const components = componentNames || [...ATOM_TYPES, ...MOLECULE_TYPES];

  // Generate in batches to avoid token limits
  const batchSize = 5;
  const results: AIComponentResponse[] = [];

  for (let i = 0; i < components.length; i += batchSize) {
    const batch = components.slice(i, i + batchSize);

    const response = await aiClient.chat([
      { role: 'system', content: COMPONENT_SYSTEM_PROMPT },
      { role: 'user', content: getBatchComponentPrompt(batch, theme, designIntent) },
    ]);

    const batchResults = parseBatchComponents(response);
    results.push(...batchResults);
  }

  return results;
}

/**
 * Generate a single component
 */
export async function generateSingleComponent(
  componentName: string,
  componentType: 'atom' | 'molecule',
  theme: AIThemeResponse,
  designIntent: DesignIntent,
  variants?: string[],
  client?: AIClient
): Promise<AIComponentResponse> {
  const aiClient = client || createAIClient();

  const response = await aiClient.chat([
    { role: 'system', content: COMPONENT_SYSTEM_PROMPT },
    {
      role: 'user',
      content: getComponentPrompt({
        componentName,
        componentType,
        theme,
        designIntent,
        variants: variants || ['default'],
      }),
    },
  ]);

  // Parse single component response
  const code = response.match(/```(?:tsx?|typescript)?\s*([\s\S]*?)```/)?.[1]?.trim() || response.trim();

  return {
    name: componentName,
    displayName: componentName,
    description: `${componentName} component`,
    code,
    variants: variants || ['default'],
    props: [],
  };
}

/**
 * Full AI-powered UI package generation
 */
export async function generateUIPackageWithAI(
  options: AIGenerationOptions
): Promise<{
  designIntent: DesignIntent;
  theme: AIThemeResponse;
  components: AIComponentResponse[];
}> {
  const client = options.aiConfig ? createAIClient(options.aiConfig) : createAIClient();

  // Step 1: Analyze design intent
  console.log('[AI] Analyzing design intent...');
  const designIntent = await analyzeDesignIntent(options.prompt, options.extractedColors, client);

  // Step 2: Generate theme tokens
  console.log('[AI] Generating theme tokens...');
  const theme = await generateThemeTokens(designIntent, options.extractedColors, client);

  // Step 3: Generate components
  console.log('[AI] Generating components...');
  const components = await generateAllComponents(theme, designIntent, undefined, client);

  return {
    designIntent,
    theme,
    components,
  };
}
