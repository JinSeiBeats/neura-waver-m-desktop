/**
 * Pre-Bash Hook (Finder Ecosystem)
 *
 * Adapted from master-weaver's pre-bash-hook.ts for the Finder monorepo.
 * Prevents destructive commands, blocks unsafe Railway deployments,
 * and warns about potentially dangerous operations.
 *
 * Triggers before Bash commands are executed by Claude Code.
 */

import * as path from "path";
import {
  DamagePatternMatcher,
  DamageAction,
  FileProtectionService,
  FINDER_PROTECTION,
  ProtectionLevel,
} from "./damage-control";

// ============================================================================
// Types
// ============================================================================

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  /** The bash command about to be executed */
  command: string;
  /** Working directory */
  cwd?: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Directories that must never be recursively deleted */
const PROTECTED_DIRS = [
  "apps/",
  "packages/",
  ".claude/",
  ".github/",
  "tools/",
  "apps/finder-finder",
  "apps/filament-finder",
  "apps/machine-finder",
  "apps/resin-finder",
  "apps/worker",
  "packages/shared",
  "packages/config",
  "packages/tsconfig",
];

/** Commands that are always safe -- skip all checks */
const SAFE_COMMANDS = [
  /^ls\b/,
  /^cat\b/,
  /^head\b/,
  /^tail\b/,
  /^wc\b/,
  /^echo\b/,
  /^pwd$/,
  /^git\s+(status|log|diff|branch|show|stash\s+list|tag)\b/,
  /^git\s+remote\s+-v$/,
  /^git\s+push\s+-u\b/,
  /^git\s+push\s+--set-upstream\b/,
  /^git\s+(checkout|switch)\s/,
  /^git\s+pull\b/,
  /^git\s+(add|commit|stash)\b/,
  /^pnpm\s+turbo\s+(build|test|lint|typecheck|dev)\b/,
  /^pnpm\s+(install|add|remove|run|exec)\b/,
  /^node\b/,
  /^npx\b/,
  /^tsx?\b/,
  /^grep\b/,
  /^find\b/,
  /^mkdir\b/,
  /^cp\b/,
  /^mv\b/,
  /^touch\b/,
  /^which\b/,
  /^env$/,
  /^printenv\b/,
  /^date$/,
  /^whoami$/,
];

/** Destructive patterns that should be BLOCKED */
const BLOCKED_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  // Recursive deletion of protected directories
  ...PROTECTED_DIRS.map((dir) => ({
    pattern: new RegExp(
      `rm\\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf|-[a-zA-Z]*f[a-zA-Z]*r)\\s+(\\.?\\/?)${dir.replace("/", "\\/")}`,
      "i"
    ),
    reason: `BLOCKED: Recursive deletion of protected directory '${dir}' is not allowed.`,
  })),

  // Force push to main/master
  {
    pattern: /git\s+push\s+.*--force.*\b(main|master)\b/i,
    reason:
      "BLOCKED: Force pushing to main/master is forbidden. Use a feature branch and PR.",
  },
  {
    pattern: /git\s+push\s+-f\s+.*\b(main|master)\b/i,
    reason:
      "BLOCKED: Force pushing to main/master is forbidden. Use a feature branch and PR.",
  },

  // DROP TABLE in SQL
  {
    pattern: /DROP\s+TABLE/i,
    reason:
      "BLOCKED: DROP TABLE detected. This is destructive and irreversible. Use migrations instead.",
  },

  // DROP DATABASE
  {
    pattern: /DROP\s+DATABASE/i,
    reason:
      "BLOCKED: DROP DATABASE detected. This is destructive and irreversible.",
  },

  // Deleting the entire repo root
  {
    pattern: /rm\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf)\s+[.~]?\/?$/,
    reason: "BLOCKED: Recursive deletion of the repo root is not allowed.",
  },

  // Deleting .git directory
  {
    pattern: /rm\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf)\s+\.git\b/i,
    reason: "BLOCKED: Deleting the .git directory is not allowed.",
  },

  // Deleting node_modules across the entire repo
  {
    pattern: /rm\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf)\s+\*\*\/node_modules/,
    reason:
      "BLOCKED: Use 'pnpm clean' or 'pnpm turbo clean' instead of manual node_modules deletion.",
  },

  // Git add .env files (merged from deploy-safety)
  {
    pattern: /git\s+add\s+.*\.env/,
    reason:
      "BLOCKED: Attempting to stage .env file for commit. .env files contain secrets and should NEVER be committed.",
  },

  // Drizzle push to production (merged from deploy-safety)
  {
    pattern: /drizzle-kit\s+push.*(?:production|prod)/,
    reason:
      "BLOCKED: drizzle-kit push targeting production. Use migrations via `pnpm turbo db:generate` and deploy through normal Railway flow.",
  },
];

/** Patterns that trigger warnings but don't block */
const WARNING_PATTERNS: Array<{ pattern: RegExp; message: string }> = [
  // Railway deploy without specifying environment
  {
    pattern: /railway\s+up(?!\s+.*--environment[=\s]+dev)/,
    message:
      "WARNING: Railway deployment detected without --environment dev. Always deploy to dev first, then verify before merging to main.",
  },

  // Direct git push (not to dev) — exclude push -u (setting upstream)
  {
    pattern: /git\s+push\s+(?!.*-u\b)origin\s+main\b/,
    message:
      "WARNING: Pushing directly to main. The workflow is: push to dev -> verify -> merge to main.",
  },

  // Editing .env files via bash
  {
    pattern: /(?:echo|cat|printf|tee)\s+.*>\s*\.env/,
    message:
      "WARNING: Writing to .env file. Ensure no secrets are committed. Check .gitignore.",
  },

  // Resetting git state
  {
    pattern: /git\s+reset\s+--hard/,
    message:
      "WARNING: Hard git reset. This discards all uncommitted changes. Ensure this is intentional.",
  },

  // Deleting git branches
  {
    pattern: /git\s+branch\s+-[dD]\s/,
    message:
      "WARNING: Deleting a git branch. Ensure the branch has been merged or is no longer needed.",
  },

  // Running database migrations in production context
  {
    pattern: /pnpm\s+(turbo\s+)?db:(push|drop|migrate)\b/,
    message:
      "WARNING: Database migration command detected. Ensure you are targeting the correct environment.",
  },

  // Installing global packages
  {
    pattern: /pnpm\s+add\s+-g\b/,
    message:
      "WARNING: Installing a global package. Prefer local dependencies in package.json.",
  },

  // chmod or chown
  {
    pattern: /(?:chmod|chown)\s+/,
    message:
      "WARNING: Changing file permissions/ownership. Verify this is necessary and targets correct files.",
  },

  // Curl piped to shell
  {
    pattern: /curl\s+.*\|\s*(bash|sh|zsh)\b/,
    message:
      "WARNING: Piping curl output to a shell. This can execute arbitrary code. Verify the source.",
  },

  // Turbo prune (not destructive but important)
  {
    pattern: /turbo\s+prune\b/,
    message:
      "INFO: Running turbo prune. This creates a pruned monorepo for Docker builds.",
  },

  // Railway deploy to production (merged from deploy-safety)
  {
    pattern: /railway\s+(up|deploy).*--environment[=\s]+(production|prod)/,
    message:
      "WARNING: Direct Railway deployment to production. Correct workflow: push to dev -> auto-deploy -> verify -> merge to main -> auto-deploy to production.",
  },

  // Docker build without turbo prune (merged from deploy-safety)
  {
    pattern: /docker\s+build/,
    message:
      "WARNING: Docker build detected. Ensure the Dockerfile uses `turbo prune` for the monorepo.",
  },

  // Database file operations (merged from deploy-safety)
  {
    pattern: /(?:rm|mv|cp)\s+.*\.(db|sqlite)/,
    message:
      "WARNING: Database file operation detected. Verify you are not affecting production data. Expected DB names: finderfinder.db, filamenthub.db, machinefinder.db, resinhub.db",
  },
];

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * Normalize command for matching (trim, collapse whitespace)
 */
function normalizeCommand(cmd: string): string {
  return cmd.trim().replace(/\s+/g, " ");
}

/**
 * Check if a command is in the safe list
 */
function isSafeCommand(cmd: string): boolean {
  return SAFE_COMMANDS.some((pattern) => pattern.test(cmd));
}

/**
 * Check if command matches any blocked pattern
 */
function checkBlocked(cmd: string): { blocked: boolean; reason?: string } {
  for (const { pattern, reason } of BLOCKED_PATTERNS) {
    if (pattern.test(cmd)) {
      return { blocked: true, reason };
    }
  }
  return { blocked: false };
}

/**
 * Check if command matches any warning pattern
 */
function checkWarnings(cmd: string): string[] {
  const warnings: string[] = [];
  for (const { pattern, message } of WARNING_PATTERNS) {
    if (pattern.test(cmd)) {
      warnings.push(message);
    }
  }
  return warnings;
}

/**
 * Detect if the command targets a specific Finder app
 */
function detectTargetApp(
  cmd: string
): { app: string; directory: string } | null {
  const appPatterns: Array<{
    name: string;
    dir: string;
    pattern: RegExp;
  }> = [
    {
      name: "FinderFinder",
      dir: "apps/finder-finder",
      pattern: /finder-finder/i,
    },
    {
      name: "FilamentFinder",
      dir: "apps/filament-finder",
      pattern: /filament-finder/i,
    },
    {
      name: "MachineFinder",
      dir: "apps/machine-finder",
      pattern: /machine-finder/i,
    },
    {
      name: "ResinFinder",
      dir: "apps/resin-finder",
      pattern: /resin-finder/i,
    },
  ];

  for (const { name, dir, pattern } of appPatterns) {
    if (pattern.test(cmd)) {
      return { app: name, directory: dir };
    }
  }
  return null;
}

/**
 * Main hook function
 */
export default function preBashHook(input: HookInput): HookResult {
  const cmd = normalizeCommand(input.command);

  // Skip checks for safe commands
  if (isSafeCommand(cmd)) {
    return { status: "pass" };
  }

  // Check for blocked patterns (hard block)
  const blockResult = checkBlocked(cmd);
  if (blockResult.blocked) {
    console.error(`\n[pre-bash-hook] ${blockResult.reason}\n`);
    return {
      status: "block",
      message: blockResult.reason,
    };
  }

  // Check for warning patterns
  const warnings = checkWarnings(cmd);
  if (warnings.length > 0) {
    for (const warning of warnings) {
      console.warn(`\n[pre-bash-hook] ${warning}`);
    }

    // Detect which app is being targeted for context
    const targetApp = detectTargetApp(cmd);
    if (targetApp) {
      console.warn(
        `[pre-bash-hook] Target app: ${targetApp.app} (${targetApp.directory})`
      );
    }

    return {
      status: "warn",
      message: warnings.join("\n"),
    };
  }

  // Run damage-control pattern library (supplemental coverage)
  const dcResult = checkDamageControl(cmd);
  if (dcResult.isDangerous) {
    if (dcResult.action === DamageAction.BLOCK) {
      const message = `[damage-control] BLOCKED: ${dcResult.reason} — ${dcResult.impact}`;
      console.error(`\n${message}\n`);
      return { status: "block", message };
    }
    if (
      dcResult.action === DamageAction.ASK ||
      dcResult.action === DamageAction.WARN
    ) {
      const parts = [`[damage-control] WARNING: ${dcResult.reason}`];
      if (dcResult.suggestion) {
        parts.push(`Suggestion: ${dcResult.suggestion}`);
      }
      const message = parts.join(". ");
      console.warn(`\n${message}`);
      return { status: "warn", message };
    }
  }

  // Check rm commands against no-delete file protection
  const noDeleteResult = checkNoDeleteProtection(cmd);
  if (noDeleteResult.blocked) {
    console.error(`\n[pre-bash-hook] ${noDeleteResult.reason}\n`);
    return { status: "block", message: noDeleteResult.reason };
  }

  return { status: "pass" };
}

// ============================================================================
// Damage Control Integration
// ============================================================================

const dcMatcher = new DamagePatternMatcher();
const dcProtection = new FileProtectionService(FINDER_PROTECTION);

/**
 * Run the damage-control pattern library against a command.
 * This catches patterns not covered by the inline BLOCKED/WARNING lists.
 */
function checkDamageControl(cmd: string) {
  return dcMatcher.matchString(cmd);
}

/**
 * For rm commands, extract target paths and check against
 * the no-delete/zero-access file protection tiers.
 */
function checkNoDeleteProtection(
  cmd: string,
): { blocked: boolean; reason?: string } {
  if (!/^rm\s/.test(cmd)) {
    return { blocked: false };
  }

  // Extract file paths from rm command (skip flags)
  const pathMatch = cmd.match(/^rm\s+(?:-[a-zA-Z]+\s+)*(.+)/);
  if (!pathMatch) return { blocked: false };

  const targets = pathMatch[1].split(/\s+/).filter((t) => !t.startsWith("-"));
  for (const target of targets) {
    const level = dcProtection.getProtectionLevel(target);
    if (
      level === ProtectionLevel.NO_DELETE ||
      level === ProtectionLevel.ZERO_ACCESS
    ) {
      return {
        blocked: true,
        reason: `BLOCKED: Cannot delete '${target}' — ${level} protection.`,
      };
    }
  }

  return { blocked: false };
}

// ============================================================================
// CLI Entry Point (for direct execution by Claude Code hooks)
// ============================================================================

if (require.main === module) {
  // Read from stdin (Claude Code passes hook context as JSON)
  let inputData = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    inputData += chunk;
  });
  process.stdin.on("end", () => {
    try {
      const raw = JSON.parse(inputData);
      // Claude Code sends { tool_name, tool_input: { command } }
      const input: HookInput = {
        command: raw.tool_input?.command ?? raw.command ?? "",
        cwd: raw.tool_input?.cwd ?? raw.cwd,
      };
      const result = preBashHook(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked by pre-bash-hook");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning from pre-bash-hook");
      }
      process.exit(0);
    } catch (err) {
      console.error("[pre-bash-hook] Failed to parse input:", err);
      // Fail open -- don't block on hook errors
      process.exit(0);
    }
  });
}
