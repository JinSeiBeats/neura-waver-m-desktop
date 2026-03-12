/**
 * AI Prompts Index
 */

export {
  DESIGN_INTENT_SYSTEM_PROMPT,
  THEME_TOKENS_SYSTEM_PROMPT,
  getDesignIntentPrompt,
  getThemeTokensPrompt,
  validateThemeResponse,
} from './design-tokens';

export {
  COMPONENT_SYSTEM_PROMPT,
  COMPONENT_SPECS,
  REFERENCE_PATTERNS,
  getComponentPrompt,
  getBatchComponentPrompt,
  ALL_COMPONENT_TYPES,
  ATOM_TYPES,
  MOLECULE_TYPES,
} from './components';
