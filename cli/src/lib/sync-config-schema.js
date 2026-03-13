/**
 * .claude-sync.json schema definition and validation utilities.
 *
 * This module defines the expected shape of .claude-sync.json files
 * and provides validation + scaffolding helpers.
 */

/**
 * Known variable names that templates may reference.
 * Used for validation warnings (not hard errors — repos may define extras).
 */
export const KNOWN_VARIABLES = [
  'PROJECT_NAME',
  'PROTECTED_DIRS',
  'APP_LIST',
  'PORTS',
  'DB_NAMES',
  'DEPLOY_URLS',
  'SCOPE_EXAMPLES',
  'MEMORY_PATH',
  'WELCOME_MESSAGE',
  'APP_NAMES',
  'PREREQUISITE_CHECKS',
  'EXTRA_INSTALL_STEPS',
  'APP_DIRECTORIES',
  'VALIDATION_COMMANDS',
  'ABSTRACTION_CHECK',
  'ABSTRACTION_COMPLIANCE_CHECK',
  'EXTRA_AGENTS',
  'FILTER_NAMES',
  'PROJECT_CONTEXT',
]

/**
 * Known ecosystems from the ecosystem.json registry.
 */
export const KNOWN_ECOSYSTEMS = [
  'finder',
  'odyn',
  'dashboard',
  'crowds',
  'etd',
  'admin',
  'feedback',
  'devtools',
  'design',
]

/**
 * Generate a scaffold .claude-sync.json for a given ecosystem.
 */
export function scaffoldSyncConfig(ecosystem, repoName) {
  const config = {
    ecosystem: ecosystem || null,
    variables: {
      PROJECT_NAME: repoName || 'my-project',
      PROTECTED_DIRS: '',
      APP_LIST: '',
      PORTS: '',
      DB_NAMES: '',
      DEPLOY_URLS: '',
      SCOPE_EXAMPLES: '',
      MEMORY_PATH: '.claude/memory',
      WELCOME_MESSAGE: `Welcome to ${repoName || 'this project'}`,
    },
    overrides: {},
    extraFiles: {},
    skipFiles: [],
  }

  return config
}

/**
 * Validate that all required variables for a given set of templates are defined.
 * Returns { missing: string[], unused: string[] }
 */
export function checkVariableCoverage(requiredVars, definedVars) {
  const defined = new Set(Object.keys(definedVars))
  const missing = requiredVars.filter(v => !defined.has(v))
  const knownSet = new Set(KNOWN_VARIABLES)
  const unused = Object.keys(definedVars).filter(v => !knownSet.has(v))

  return { missing, unused }
}
