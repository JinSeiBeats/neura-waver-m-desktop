/**
 * Damage Control Module - Type Definitions
 *
 * Stripped-down types from master-weaver's damage control system,
 * adapted for the Finder monorepo hook context.
 * Omits orchestration/agent/checkpoint/recovery abstractions.
 */

/**
 * Severity levels for damage patterns
 */
export enum DamageSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

/**
 * Actions to take when a pattern matches
 */
export enum DamageAction {
  /** Block the operation completely */
  BLOCK = "block",
  /** Ask user for confirmation (maps to warn in hook context) */
  ASK = "ask",
  /** Allow but log warning */
  WARN = "warn",
  /** Allow without intervention */
  ALLOW = "allow",
}

/**
 * Recovery strategies (informational only in hook context)
 */
export enum RecoveryStrategy {
  STATE_RESTORE = "state-restore",
  GIT_ROLLBACK = "git-rollback",
  FILE_RESTORE = "file-restore",
  MANUAL = "manual",
  NONE = "none",
}

/**
 * File protection access levels
 */
export enum ProtectionLevel {
  /** No access allowed (read/write/delete all blocked) */
  ZERO_ACCESS = "zero-access",
  /** Read-only access */
  READ_ONLY = "read-only",
  /** No deletion allowed */
  NO_DELETE = "no-delete",
  /** Full access */
  FULL_ACCESS = "full-access",
}

/**
 * File operation types
 */
export enum FileOperation {
  READ = "read",
  WRITE = "write",
  DELETE = "delete",
  EXECUTE = "execute",
}

/**
 * Damage pattern definition
 */
export interface DamagePattern {
  /** Unique pattern identifier */
  name: string;
  /** Regular expression to match against */
  pattern: RegExp;
  /** Action to take on match */
  action: DamageAction;
  /** Severity of the potential damage */
  severity: DamageSeverity;
  /** Human-readable reason for blocking/warning */
  reason: string;
  /** Description of potential impact */
  impact: string;
  /** Whether this operation is destructive */
  isDestructive?: boolean;
  /** Whether damage is recoverable (informational) */
  recoverable?: boolean;
  /** Suggested recovery strategy (informational) */
  recoveryStrategy?: RecoveryStrategy;
  /** Suggestion for safe alternative */
  suggestion?: string;
  /** Categories this pattern belongs to */
  categories?: string[];
}

/**
 * Result of pattern matching
 */
export interface PatternMatchResult {
  /** Whether a dangerous pattern was matched */
  isDangerous: boolean;
  /** Action to take */
  action: DamageAction;
  /** Severity level */
  severity: DamageSeverity;
  /** Matched pattern (if any) */
  pattern?: DamagePattern;
  /** Pattern ID that matched */
  patternId?: string;
  /** Reason for match */
  reason?: string;
  /** Impact description */
  impact?: string;
  /** Whether operation is destructive */
  isDestructive?: boolean;
  /** Suggested alternative */
  suggestion?: string;
  /** Whether damage is recoverable (informational) */
  recoverable?: boolean;
  /** Suggested recovery strategy (informational) */
  recoveryStrategy?: RecoveryStrategy;
}

/**
 * Path protection configuration
 */
export interface PathProtectionConfig {
  /** Paths with zero access (complete block) */
  zeroAccess: string[];
  /** Paths that are read-only */
  readOnly: string[];
  /** Paths that cannot be deleted */
  noDelete: string[];
}

/**
 * Result of path access check
 */
export interface PathAccessCheckResult {
  /** Whether access is denied */
  denied: boolean;
  /** Protection level applied */
  level: ProtectionLevel;
  /** Path that was checked */
  path: string;
  /** Reason for denial (if denied) */
  reason?: string;
  /** Suggested alternative action */
  suggestion?: string;
}
