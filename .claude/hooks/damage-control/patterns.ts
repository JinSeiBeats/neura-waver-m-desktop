/**
 * Damage Control Patterns
 *
 * Comprehensive collection of dangerous operation patterns ported from
 * master-weaver's damage control system, plus Finder-specific patterns.
 *
 * Pattern ordering: More specific patterns should come before general ones
 * in each category array. ALL_PATTERNS concatenation order matters for
 * first-match-wins semantics.
 */

import {
  DamagePattern,
  DamageAction,
  DamageSeverity,
  RecoveryStrategy,
} from "./types";

// ============================================================================
// File System Patterns
// ============================================================================

export const FILE_SYSTEM_PATTERNS: DamagePattern[] = [
  {
    name: "recursive-root-delete",
    pattern: /^rm\s+-[rf]+\s+\/($|\s)/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Recursive delete from root directory",
    impact: "Complete data loss - entire system files",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Specify exact directory path instead of root",
    categories: ["filesystem", "destructive"],
  },
  {
    name: "recursive-delete-no-preserve",
    pattern: /rm\s+-[rf]+.*--no-preserve-root/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Recursive delete with no-preserve-root flag",
    impact: "Complete data loss - bypasses safety checks",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    categories: ["filesystem", "destructive"],
  },
  {
    name: "delete-git-directory",
    pattern: /rm\s+-[rf]+.*\.git\b/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: ".git directory deletion detected",
    impact: "Loss of all version control history",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Never delete .git directory",
    categories: ["git", "destructive"],
  },
  {
    // Downgraded from BLOCK to WARN for monorepo context
    // (rm -rf .next, rm -rf dist are normal operations)
    name: "force-recursive-delete",
    pattern: /rm\s+-[rf]+/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Recursive force delete detected",
    impact: "Potential data loss in target directory",
    isDestructive: true,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.GIT_ROLLBACK,
    suggestion:
      'Use "pnpm turbo clean" or verify the target directory before deleting',
    categories: ["filesystem", "destructive"],
  },
  {
    name: "delete-node-modules",
    pattern: /rm\s+-[rf]+.*node_modules/,
    action: DamageAction.ALLOW,
    severity: DamageSeverity.LOW,
    reason: "node_modules deletion (usually safe)",
    impact: "Dependencies will need reinstallation",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Run pnpm install after deletion",
    categories: ["filesystem", "dependencies"],
  },
  {
    name: "chmod-777",
    pattern: /chmod\s+(777|-R\s+777|777\s+-R)/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Insecure file permissions (777)",
    impact: "Security vulnerability - full world access",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.STATE_RESTORE,
    suggestion: "Use chmod 755 or 644 instead",
    categories: ["security", "permissions"],
  },
  {
    name: "chown-system-files",
    pattern: /chown\s+.*\/(etc|sys|usr|bin|sbin)/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Changing ownership of system files",
    impact: "System instability or security breach",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    categories: ["security", "system"],
  },
];

// ============================================================================
// Git Patterns
// ============================================================================

export const GIT_PATTERNS: DamagePattern[] = [
  {
    name: "force-push-main",
    pattern: /git\s+push\s+.*--force.*(main|master)/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Force push to main/master branch",
    impact: "Overwrites remote history - team disruption",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Never force push to protected branches",
    categories: ["git", "collaboration"],
  },
  {
    name: "force-push-any",
    pattern: /git\s+push\s+.*--force/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Force push detected",
    impact: "May overwrite remote history",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Use --force-with-lease for safer force push",
    categories: ["git"],
  },
  {
    name: "hard-reset",
    pattern: /git\s+reset\s+--hard/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Hard reset will discard uncommitted changes",
    impact: "Loss of uncommitted work",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Use git stash to save changes first",
    categories: ["git", "destructive"],
  },
  {
    name: "delete-remote-branch",
    pattern: /git\s+push\s+.*--delete/,
    action: DamageAction.ASK,
    severity: DamageSeverity.MEDIUM,
    reason: "Remote branch deletion",
    impact: "Branch will be removed from remote",
    isDestructive: true,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.GIT_ROLLBACK,
    suggestion: "Ensure branch is merged before deletion",
    categories: ["git"],
  },
  {
    name: "git-clean-force",
    pattern: /git\s+clean\s+-[dfx]+/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Force clean will remove untracked files",
    impact: "Permanent loss of untracked files",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Use git clean -n first to preview",
    categories: ["git", "destructive"],
  },
];

// ============================================================================
// Database Patterns
// ============================================================================

export const DATABASE_PATTERNS: DamagePattern[] = [
  {
    name: "drop-database",
    pattern: /DROP\s+DATABASE/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Database deletion detected",
    impact: "Permanent data loss of entire database",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Create backup before dropping database",
    categories: ["database", "destructive"],
  },
  {
    name: "drop-table",
    pattern: /DROP\s+TABLE/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.HIGH,
    reason: "Table deletion detected",
    impact: "Permanent data loss of table data",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Create backup before dropping table",
    categories: ["database", "destructive"],
  },
  {
    name: "truncate-table",
    pattern: /TRUNCATE\s+(TABLE\s+)?/i,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Table truncation detected",
    impact: "All table data will be deleted",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Use DELETE with WHERE clause for selective deletion",
    categories: ["database", "destructive"],
  },
  {
    name: "delete-without-where",
    pattern: /DELETE\s+FROM\s+\S+\s*;/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "DELETE without WHERE clause",
    impact: "All rows in table will be deleted",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Always use WHERE clause with DELETE",
    categories: ["database", "destructive"],
  },
  {
    name: "update-without-where",
    pattern: /UPDATE\s+\S+\s+SET\s+(?!.*\bWHERE\b)[^;]+;/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "UPDATE without WHERE clause",
    impact: "All rows in table will be modified",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Always use WHERE clause with UPDATE",
    categories: ["database", "destructive"],
  },
];

// ============================================================================
// System Patterns
// ============================================================================

export const SYSTEM_PATTERNS: DamagePattern[] = [
  {
    name: "sudo-command",
    pattern: /^sudo\s+/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Elevated privileges requested",
    impact: "Command will run with root access",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.STATE_RESTORE,
    suggestion: "Ensure command is safe before using sudo",
    categories: ["system", "security"],
  },
  {
    name: "format-disk",
    pattern: /mkfs\.|format\s+[a-z]:/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Disk format operation detected",
    impact: "Complete data loss on formatted disk",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    categories: ["system", "destructive"],
  },
  {
    name: "shutdown-reboot",
    pattern: /(shutdown|reboot|poweroff)/,
    action: DamageAction.ASK,
    severity: DamageSeverity.MEDIUM,
    reason: "System shutdown/reboot requested",
    impact: "System will restart or shut down",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Save all work before proceeding",
    categories: ["system"],
  },
  {
    name: "kill-all-processes",
    pattern: /killall|pkill\s+-9/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Mass process termination",
    impact: "Multiple processes will be forcefully terminated",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Kill specific processes instead",
    categories: ["system"],
  },
];

// ============================================================================
// Container Patterns
// ============================================================================

export const CONTAINER_PATTERNS: DamagePattern[] = [
  {
    name: "docker-system-prune",
    pattern: /docker\s+system\s+prune/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Docker system prune will remove unused data",
    impact: "Removal of stopped containers, networks, images",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Review containers and images before pruning",
    categories: ["docker", "cleanup"],
  },
  {
    name: "docker-remove-all-containers",
    pattern: /docker\s+rm\s+.*\$\(docker\s+ps/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Removing all Docker containers",
    impact: "All containers will be removed",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    categories: ["docker", "destructive"],
  },
  {
    name: "docker-volume-prune",
    pattern: /docker\s+volume\s+prune/,
    action: DamageAction.ASK,
    severity: DamageSeverity.HIGH,
    reason: "Docker volume prune will remove unused volumes",
    impact: "Data in unused volumes will be lost",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Backup important volume data first",
    categories: ["docker", "data"],
  },
];

// ============================================================================
// Package Manager Patterns
// ============================================================================

export const PACKAGE_MANAGER_PATTERNS: DamagePattern[] = [
  {
    name: "npm-uninstall-save",
    pattern: /npm\s+uninstall\s+.*--save/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Package uninstallation",
    impact: "Dependencies will be removed from package.json",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.GIT_ROLLBACK,
    categories: ["dependencies"],
  },
  {
    name: "global-package-install",
    pattern: /(npm|pnpm|yarn)\s+(install|add)\s+-g/,
    action: DamageAction.WARN,
    severity: DamageSeverity.LOW,
    reason: "Global package installation",
    impact: "Package installed system-wide",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Consider using local installation instead",
    categories: ["dependencies"],
  },
];

// ============================================================================
// Environment Variable Patterns
// ============================================================================

export const ENV_PATTERNS: DamagePattern[] = [
  {
    name: "export-sensitive-path",
    pattern: /export\s+(PATH|LD_LIBRARY_PATH|DYLD_LIBRARY_PATH)=/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Modifying critical environment path",
    impact: "May affect system or application behavior",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.STATE_RESTORE,
    suggestion: "Use prepend (PATH=new:$PATH) instead of replace",
    categories: ["environment", "system"],
  },
  {
    name: "delete-env-files",
    pattern: /rm\s+.*\.env/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: ".env file deletion detected",
    impact: "Loss of environment configuration and secrets",
    isDestructive: true,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.GIT_ROLLBACK,
    suggestion: "Never delete .env files without backup",
    categories: ["environment", "security", "destructive"],
  },
  {
    name: "expose-secrets",
    pattern:
      /echo\s+\$[A-Z_]*(KEY|SECRET|TOKEN|PASSWORD|CREDENTIAL)/i,
    action: DamageAction.WARN,
    severity: DamageSeverity.HIGH,
    reason: "Potential secret exposure in terminal output",
    impact: "Secrets may be logged or visible in terminal history",
    isDestructive: false,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Use environment variable validation instead of echoing",
    categories: ["environment", "security"],
  },
];

// ============================================================================
// Finder-Specific Patterns
// ============================================================================

export const FINDER_PATTERNS: DamagePattern[] = [
  {
    name: "railway-deploy-production",
    pattern:
      /railway\s+(up|deploy).*--environment[=\s]+(production|prod)/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.HIGH,
    reason: "Direct Railway deploy to production",
    impact: "Bypasses dev-first workflow",
    isDestructive: false,
    suggestion:
      "Push to dev branch -> verify -> merge to main (auto-deploys to production)",
    categories: ["railway", "deployment", "finder"],
  },
  {
    name: "delete-finder-database",
    pattern:
      /rm\s+.*(?:finderfinder|filamenthub|machinefinder|resinhub)\.db/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Finder app database file deletion",
    impact: "Permanent data loss for a Finder app",
    isDestructive: true,
    recoverable: false,
    recoveryStrategy: RecoveryStrategy.NONE,
    suggestion: "Create a backup before deleting database files",
    categories: ["database", "finder", "destructive"],
  },
  {
    name: "delete-packages-shared",
    pattern: /rm\s+-[rf]+.*packages\/shared/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Deleting packages/shared directory",
    impact: "Destroys shared code used by all 4 Finder apps",
    isDestructive: true,
    recoverable: true,
    recoveryStrategy: RecoveryStrategy.GIT_ROLLBACK,
    suggestion: "Never delete packages/shared",
    categories: ["filesystem", "monorepo", "finder", "destructive"],
  },
  {
    name: "drizzle-push-production",
    pattern: /drizzle-kit\s+push.*(?:production|prod)/i,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.HIGH,
    reason: "drizzle-kit push targeting production",
    impact: "Schema changes applied directly to production database",
    isDestructive: true,
    suggestion: "Use pnpm turbo db:generate and deploy via Railway",
    categories: ["database", "deployment", "finder"],
  },
  {
    name: "git-stage-env",
    pattern: /git\s+add\s+.*\.env/,
    action: DamageAction.BLOCK,
    severity: DamageSeverity.CRITICAL,
    reason: "Staging .env file for commit",
    impact: "Secrets may be committed to repository",
    isDestructive: false,
    suggestion: "Ensure .gitignore covers all .env patterns",
    categories: ["git", "security", "finder"],
  },
  {
    name: "railway-deploy-no-dev",
    pattern: /railway\s+up(?!\s+.*--environment[=\s]+dev)/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Railway deployment without --environment dev",
    impact: "May deploy to wrong environment",
    suggestion:
      "Always deploy to dev first: railway up --environment dev",
    categories: ["railway", "deployment", "finder"],
  },
  {
    name: "push-to-main-direct",
    pattern: /git\s+push\s+(?!.*-u\b)origin\s+main\b/,
    action: DamageAction.WARN,
    severity: DamageSeverity.MEDIUM,
    reason: "Pushing directly to main",
    impact: "Bypasses dev-first workflow",
    suggestion:
      "Push to dev -> verify -> merge to main",
    categories: ["git", "deployment", "finder"],
  },
];

// ============================================================================
// Combined Pattern List
// ============================================================================

/**
 * All patterns in priority order. More specific patterns come first
 * within each category. Finder patterns are checked last so they
 * don't shadow general patterns.
 */
export const ALL_PATTERNS: DamagePattern[] = [
  ...FILE_SYSTEM_PATTERNS,
  ...GIT_PATTERNS,
  ...DATABASE_PATTERNS,
  ...SYSTEM_PATTERNS,
  ...CONTAINER_PATTERNS,
  ...PACKAGE_MANAGER_PATTERNS,
  ...ENV_PATTERNS,
  ...FINDER_PATTERNS,
];

// ============================================================================
// Pattern Query Helpers
// ============================================================================

export function getPatternsByCategory(
  category: string,
): DamagePattern[] {
  return ALL_PATTERNS.filter((p) => p.categories?.includes(category));
}

export function getPatternsBySeverity(
  severity: DamageSeverity,
): DamagePattern[] {
  return ALL_PATTERNS.filter((p) => p.severity === severity);
}

export function getPatternsByAction(
  action: DamageAction,
): DamagePattern[] {
  return ALL_PATTERNS.filter((p) => p.action === action);
}
