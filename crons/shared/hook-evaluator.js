/**
 * @module hook-evaluator
 * @description Evaluates cron results against declarative rules in crons/hooks.yaml.
 * Uses a safe expression parser (NO eval) to resolve conditions like
 * `result.severity === 'critical'` and `result.data.trend === 'degrading' && result.data.overall < 60`.
 */

import { readFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import yaml from 'js-yaml';

/**
 * @typedef {Object} HookAction
 * @property {string} type - Action type: github-issue | webhook | worker-spawn | log
 * @property {string} [title]
 * @property {string[]} [labels]
 * @property {string} [url]
 * @property {string} [message]
 * @property {string} [phase]
 * @property {string} [prompt]
 */

/**
 * @typedef {Object} Hook
 * @property {string} name
 * @property {string} cron
 * @property {string} condition
 * @property {HookAction[]} actions
 */

// ---------------------------------------------------------------------------
// Safe expression parser
// ---------------------------------------------------------------------------

/**
 * Resolve a dotted path like `result.data.trend` against an object.
 * Handles `.length` on arrays and strings.
 *
 * @param {string} path - Dot-separated path
 * @param {Record<string, unknown>} scope - Object to resolve against
 * @returns {unknown}
 */
function resolvePath(path, scope) {
  const parts = path.split('.');
  let current = scope;

  for (const part of parts) {
    if (current == null) return undefined;

    if (part === 'length' && (Array.isArray(current) || typeof current === 'string')) {
      current = current.length;
    } else if (typeof current === 'object') {
      current = /** @type {Record<string, unknown>} */ (current)[part];
    } else {
      return undefined;
    }
  }

  return current;
}

/**
 * Parse a literal value from a condition term.
 * Handles: quoted strings, numbers, booleans, null, undefined.
 *
 * @param {string} raw - Raw token from condition
 * @returns {unknown}
 */
function parseLiteral(raw) {
  const trimmed = raw.trim();

  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed === 'undefined') return undefined;
  if (!Number.isNaN(Number(trimmed))) return Number(trimmed);

  // Treat as a path reference
  return '__PATH__:' + trimmed;
}

/** @type {Record<string, (a: unknown, b: unknown) => boolean>} */
const OPERATORS = {
  '===': (a, b) => a === b,
  '!==': (a, b) => a !== b,
  '<':   (a, b) => Number(a) < Number(b),
  '>':   (a, b) => Number(a) > Number(b),
  '<=':  (a, b) => Number(a) <= Number(b),
  '>=':  (a, b) => Number(a) >= Number(b),
};

const OP_REGEX = /(!==|===|<=|>=|<|>)/;

/**
 * Evaluate a single comparison term like `result.severity === 'critical'`.
 *
 * @param {string} term
 * @param {Record<string, unknown>} scope
 * @returns {boolean}
 */
function evaluateTerm(term, scope) {
  const match = term.match(OP_REGEX);
  if (!match) return false;

  const op = match[1];
  const [leftRaw, rightRaw] = term.split(OP_REGEX);
  if (!leftRaw || !rightRaw) return false;

  const leftParsed = parseLiteral(leftRaw);
  const rightParsed = parseLiteral(rightRaw);

  const left = typeof leftParsed === 'string' && leftParsed.startsWith('__PATH__:')
    ? resolvePath(leftParsed.slice(9), scope)
    : leftParsed;

  const right = typeof rightParsed === 'string' && rightParsed.startsWith('__PATH__:')
    ? resolvePath(rightParsed.slice(9), scope)
    : rightParsed;

  const fn = OPERATORS[op];
  return fn ? fn(left, right) : false;
}

/**
 * Evaluate a full condition string supporting `&&` and `||`.
 * Precedence: `&&` binds tighter than `||` (standard JS semantics).
 *
 * @param {string} condition
 * @param {Record<string, unknown>} scope
 * @returns {boolean}
 */
function evaluateCondition(condition, scope) {
  // Split on || first (lower precedence)
  const orGroups = condition.split('||').map(g => g.trim());

  for (const group of orGroups) {
    // Each group is a set of && terms
    const andTerms = group.split('&&').map(t => t.trim());
    const allTrue = andTerms.every(term => evaluateTerm(term, scope));
    if (allTrue) return true;
  }

  return false;
}

// ---------------------------------------------------------------------------
// Template interpolation
// ---------------------------------------------------------------------------

/**
 * Replace `{{path}}` placeholders in a string.
 * Supports: result.X.Y, env.VAR, cron.name, date
 *
 * @param {string} template
 * @param {Record<string, unknown>} context
 * @returns {string}
 */
function interpolate(template, context) {
  return template.replace(/\{\{([^}]+)\}\}/g, (_, path) => {
    const trimmed = path.trim();

    if (trimmed === 'date') return new Date().toISOString().split('T')[0];
    if (trimmed.startsWith('env.')) return process.env[trimmed.slice(4)] || '';

    const value = resolvePath(trimmed, context);
    return value != null ? String(value) : '';
  });
}

/**
 * Deep-interpolate all string values in an action object.
 *
 * @param {HookAction} action
 * @param {Record<string, unknown>} context
 * @returns {HookAction}
 */
function interpolateAction(action, context) {
  /** @type {Record<string, unknown>} */
  const result = {};

  for (const [key, value] of Object.entries(action)) {
    if (typeof value === 'string') {
      result[key] = interpolate(value, context);
    } else if (Array.isArray(value)) {
      result[key] = value.map(v => typeof v === 'string' ? interpolate(v, context) : v);
    } else {
      result[key] = value;
    }
  }

  return /** @type {HookAction} */ (result);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Load hook definitions from crons/hooks.yaml.
 *
 * @param {string} root - Absolute path to master-weaver-master repo root
 * @returns {Hook[]}
 */
export function loadHooks(root) {
  const filePath = join(root, 'crons', 'hooks.yaml');

  if (!existsSync(filePath)) return [];

  const raw = readFileSync(filePath, 'utf-8');
  const parsed = yaml.load(raw);

  if (!parsed || !Array.isArray(parsed.hooks)) return [];

  return parsed.hooks;
}

/**
 * Filter hooks for a given cron name and evaluate their conditions.
 * Returns the actions from all hooks whose conditions pass.
 *
 * @param {string} cronName - Name of the cron that produced the result
 * @param {import('./cron-module.js').CronResult} result - Cron execution result
 * @param {string} root - Absolute path to master-weaver-master repo root
 * @returns {HookAction[]}
 */
export function evaluateHooks(cronName, result, root) {
  const hooks = loadHooks(root);
  /** @type {HookAction[]} */
  const triggered = [];

  const scope = { result, cron: { name: cronName } };
  const context = { result, cron: { name: cronName } };

  for (const hook of hooks) {
    if (hook.cron !== cronName) continue;

    try {
      if (evaluateCondition(hook.condition, scope)) {
        for (const action of hook.actions || []) {
          triggered.push(interpolateAction(action, context));
        }
      }
    } catch {
      // Malformed condition -- skip silently
    }
  }

  return triggered;
}

/**
 * Dispatch each action to its handler.
 *
 * @param {HookAction[]} actions - Actions to execute
 * @param {{ root: string, cronName: string }} context - Execution context
 * @returns {Promise<void>}
 */
export async function executeActions(actions, context) {
  for (const action of actions) {
    try {
      switch (action.type) {
        case 'github-issue':
          dispatchGitHubIssue(action, context);
          break;
        case 'webhook':
          await dispatchWebhook(action);
          break;
        case 'worker-spawn':
          await dispatchWorkerSpawn(action);
          break;
        case 'log':
          dispatchLog(action, context);
          break;
        default:
          // Unknown action type -- skip
          break;
      }
    } catch {
      // Best-effort dispatch; do not crash the cron
    }
  }
}

// ---------------------------------------------------------------------------
// Action dispatchers
// ---------------------------------------------------------------------------

/**
 * Create or update a GitHub issue via `gh` CLI.
 *
 * @param {HookAction} action
 * @param {{ root: string, cronName: string }} context
 */
function dispatchGitHubIssue(action, context) {
  // Check if gh CLI is available
  try {
    execSync('gh --version', { stdio: 'pipe', timeout: 5000 });
  } catch {
    return; // gh not available, skip
  }

  const title = action.title || `[${context.cronName}] Automated finding`;
  const labels = Array.isArray(action.labels) ? action.labels.join(',') : '';
  const labelFlag = labels ? `--label "${labels}"` : '';

  const cmd = `gh issue create --title "${title.replace(/"/g, '\\"')}" ${labelFlag} --body "Automated by master-weaver cron: ${context.cronName}"`;

  try {
    execSync(cmd, { cwd: context.root, timeout: 15000, stdio: 'pipe' });
  } catch {
    // Issue creation failed (no repo context, rate limit, etc.)
  }
}

/**
 * POST JSON to a webhook URL.
 *
 * @param {HookAction} action
 */
async function dispatchWebhook(action) {
  if (!action.url) return;

  const body = JSON.stringify({
    text: action.message || 'Hook triggered',
    timestamp: new Date().toISOString(),
  });

  try {
    await fetch(action.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    // Webhook delivery failed -- best effort
  }
}

/**
 * Spawn a worker task via POST to WORKER_URL/execute.
 *
 * @param {HookAction} action
 */
async function dispatchWorkerSpawn(action) {
  const workerUrl = process.env.WORKER_URL || 'http://localhost:3021';
  const body = JSON.stringify({
    phase: action.phase || 'improvement_scan',
    prompt: action.prompt || '',
  });

  try {
    await fetch(`${workerUrl}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    // Worker unreachable -- best effort
  }
}

/**
 * Append a JSON line to audit/reports/hook-log.jsonl.
 *
 * @param {HookAction} action
 * @param {{ root: string, cronName: string }} context
 */
function dispatchLog(action, context) {
  const dir = join(context.root, 'audit', 'reports');
  mkdirSync(dir, { recursive: true });

  const logPath = join(dir, 'hook-log.jsonl');
  const entry = {
    timestamp: new Date().toISOString(),
    cron: context.cronName,
    action: action.type,
    ...action,
  };

  appendFileSync(logPath, JSON.stringify(entry) + '\n', 'utf-8');
}
