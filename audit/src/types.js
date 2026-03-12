/**
 * @typedef {'critical' | 'high' | 'medium' | 'low' | 'info'} Severity
 *
 * @typedef {Object} Finding
 * @property {string} id - Unique finding ID (e.g. 'DEP-001')
 * @property {string} auditor - Which auditor produced this
 * @property {Severity} severity
 * @property {string} title - Short description
 * @property {string} detail - Full explanation
 * @property {string} [file] - Relevant file path (relative to repo)
 * @property {string} [suggestedFix] - How to fix it
 *
 * @typedef {Object} AuditResult
 * @property {string} repoName
 * @property {string} ecosystem
 * @property {string} auditor - Auditor ID
 * @property {Finding[]} findings
 * @property {number} durationMs
 * @property {string} timestamp
 *
 * @typedef {Object} Auditor
 * @property {string} id - e.g. 'dep-freshness'
 * @property {string} name - Human-readable name
 * @property {string} category - e.g. 'dependencies', 'structure', 'security'
 * @property {(repo: import('../src/types.js').RepoInfo) => boolean} appliesTo - Filter function
 * @property {(repo: import('../src/types.js').RepoInfo) => Promise<Finding[]>} run - Execute audit
 *
 * @typedef {Object} RepoInfo
 * @property {string} name
 * @property {string} ecosystem
 * @property {string} diskPath
 * @property {boolean} exists
 * @property {string} type
 * @property {string} [packageManager]
 * @property {boolean} [hasOpenmailer]
 * @property {boolean} [hasClaude]
 * @property {string[]} [apps]
 * @property {string[]} [packages]
 * @property {string[]} [stack]
 */

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info']

export function severityIndex(severity) {
  const idx = SEVERITY_ORDER.indexOf(severity)
  return idx === -1 ? 99 : idx
}
