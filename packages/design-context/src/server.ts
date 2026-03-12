// Server-safe exports — NO React context or hooks
// Use this entry point in API routes and server components

// Types
export type { DesignState, DesignContextValue, ThemeTokens, DesignSystemId, SavedLayout } from './types';

// Defaults
export { DEFAULT_STATE, DEFAULT_THEME } from './defaults';

// Client (HTTP client for server-side usage)
export { DesignStateClient } from './client/state-client';
