/**
 * Pre-Write Hook (Finder Ecosystem)
 *
 * Adapted from master-weaver's pre-write-hook.ts for the Finder monorepo.
 * Protects critical files from unintentional edits:
 * - WARN when editing files in packages/shared (affects all 4 apps)
 * - BLOCK editing schema.ts without explicit confirmation
 * - BLOCK editing product-config.ts in apps/ (app-specific, intentional)
 * - WARN when editing Dockerfiles
 * - WARN when editing .github/workflows/
 *
 * Triggers before Write/Edit/MultiEdit tools are executed.
 */

import * as path from "path";
import {
  FileProtectionService,
  FINDER_PROTECTION,
  ProtectionLevel,
} from "./damage-control";

// ============================================================================
// Damage Control: 3-Tier File Protection
// ============================================================================

const protectionService = new FileProtectionService(FINDER_PROTECTION);

// ============================================================================
// Types
// ============================================================================

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  /** The file path being written to */
  filePath: string;
  /** The content being written (may be partial for edits) */
  content?: string;
  /** The operation type */
  operation?: "write" | "edit" | "multiEdit";
}

// ============================================================================
// Configuration
// ============================================================================

/** Finder apps in the monorepo */
const FINDER_APPS = [
  "finder-finder",
  "filament-finder",
  "machine-finder",
  "resin-finder",
] as const;

/**
 * Files that are BLOCKED from editing (require explicit user confirmation).
 * These are high-impact files where accidental edits cause cross-app breakage.
 */
const BLOCKED_FILE_PATTERNS: Array<{
  pattern: RegExp;
  reason: string;
}> = [
  // Schema files -- changes here affect database structure across apps
  {
    pattern: /packages\/shared\/src\/db\/schema\.ts$/,
    reason:
      "BLOCKED: packages/shared/src/db/schema.ts defines shared database tables for ALL 4 apps. " +
      "Modifying this file can cause migration drift and data loss. " +
      "Confirm this change is intentional and run `pnpm turbo typecheck` after editing.",
  },

  // Product config in apps/ -- these are deliberately app-specific
  {
    pattern: /apps\/[^/]+\/src\/lib\/product-config\.ts$/,
    reason:
      "BLOCKED: product-config.ts is an app-specific configuration file. " +
      "Each app has its own product-config.ts that maps to the ProductConfig interface. " +
      "Editing this file is intentional and should only be done for the specific app. " +
      "Confirm you are editing the correct app's config.",
  },

  // Product schema re-exports in apps/ -- critical for product key abstraction
  {
    pattern: /apps\/[^/]+\/src\/db\/product-schema\.ts$/,
    reason:
      "BLOCKED: product-schema.ts re-exports the app's product table as 'products'. " +
      "This is the bridge between shared code and app-specific tables. " +
      "Changes here break the product-key abstraction. Confirm this is intentional.",
  },

  // Lock files should not be manually edited
  {
    pattern: /pnpm-lock\.yaml$/,
    reason:
      "BLOCKED: pnpm-lock.yaml should not be manually edited. " +
      "Run `pnpm install` to regenerate it.",
  },

  // .env files
  {
    pattern: /\.env(?:\.local|\.production|\.development)?$/,
    reason:
      "BLOCKED: .env files may contain secrets. " +
      "Ensure no credentials are hardcoded. Check .gitignore before committing.",
  },
];

/**
 * Files that trigger WARNINGS when edited.
 * These are important but not dangerous enough to block.
 */
const WARNING_FILE_PATTERNS: Array<{
  pattern: RegExp;
  message: string;
}> = [
  // Anything in packages/shared
  {
    pattern: /packages\/shared\//,
    message:
      "WARNING: Editing a shared package file. Changes here affect ALL 4 Finder apps. " +
      "Run `pnpm turbo test` to verify no regressions across apps.",
  },

  // packages/config (ProductConfig types)
  {
    pattern: /packages\/config\//,
    message:
      "WARNING: Editing @finder/config package. This defines ProductConfig types used by all apps. " +
      "Ensure backward compatibility with existing app configs.",
  },

  // Dockerfiles
  {
    pattern: /Dockerfile/i,
    message:
      "WARNING: Editing a Dockerfile. Ensure turbo prune references are correct " +
      "and the volume mount path (/app/data) is preserved.",
  },

  // GitHub Actions workflows
  {
    pattern: /\.github\/workflows\//,
    message:
      "WARNING: Editing a GitHub Actions workflow. " +
      "Changes here affect CI/CD for the entire monorepo. Test carefully.",
  },

  // Turbo configuration
  {
    pattern: /turbo\.json$/,
    message:
      "WARNING: Editing turbo.json. This affects build orchestration for all apps. " +
      "Ensure pipeline dependencies are correct.",
  },

  // pnpm workspace configuration
  {
    pattern: /pnpm-workspace\.yaml$/,
    message:
      "WARNING: Editing pnpm-workspace.yaml. This defines the monorepo workspace structure.",
  },

  // tsconfig files
  {
    pattern: /tsconfig.*\.json$/,
    message:
      "WARNING: Editing TypeScript configuration. Run `pnpm turbo typecheck` after changes.",
  },

  // next.config files
  {
    pattern: /next\.config\.(mjs|ts|js)$/,
    message:
      "WARNING: Editing Next.js config. This affects build behavior and runtime for the app.",
  },

  // Migration files
  {
    pattern: /drizzle\/.*\.sql$/,
    message:
      "WARNING: Editing a migration file. Existing migrations should never be modified. " +
      "Create a new migration instead with `pnpm turbo db:generate`.",
  },

  // Auth configuration
  {
    pattern: /src\/lib\/auth\.(ts|config\.ts)$/,
    message:
      "WARNING: Editing auth configuration. This affects login/session behavior. " +
      "Test authentication flow after changes.",
  },

  // start.sh scripts
  {
    pattern: /start\.sh$/,
    message:
      "WARNING: Editing start.sh. This runs on every container start in Railway. " +
      "Ensure volume validation and seed logic are preserved.",
  },

  // Rate limiter
  {
    pattern: /rate-limit\.ts$/,
    message:
      "WARNING: Editing rate limiter. This is shared infrastructure. " +
      "Changes affect API protection for all apps.",
  },
];

// ============================================================================
// Content Validation Rules
// ============================================================================

/**
 * Content-level checks applied to written content
 */
const CONTENT_CHECKS: Array<{
  /** Files this check applies to (null = all files) */
  filePattern: RegExp | null;
  /** Pattern to look for in content */
  contentPattern: RegExp;
  /** Warning message */
  message: string;
  /** Whether to block or just warn */
  severity: "warn" | "block";
}> = [
  // Hardcoded secrets in any file
  {
    filePattern: null,
    contentPattern:
      /(?:api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9+/=_-]{20,}['"]/i,
    message:
      "WARNING: Possible hardcoded secret detected. Use environment variables instead.",
    severity: "warn",
  },

  // Hardcoded localhost URLs in non-config files
  {
    filePattern: /\.(ts|tsx|js|jsx)$/,
    contentPattern: /['"]https?:\/\/localhost:\d+['"]/,
    message:
      "WARNING: Hardcoded localhost URL detected. Use environment variables for configurable URLs.",
    severity: "warn",
  },

  // console.log in shared components (should use proper logging)
  // Exclude comments, JSDoc examples, and string literals
  {
    filePattern: /packages\/shared\/.*\.(ts|tsx)$/,
    contentPattern: /^(?!\s*\/\/|\s*\*|\s*\/\*).*console\.log\(/m,
    message:
      "WARNING: console.log found in shared code. Consider removing or using a proper logger.",
    severity: "warn",
  },

  // Direct database file path references
  {
    filePattern: /\.(ts|tsx|js|jsx)$/,
    contentPattern:
      /['"](?:finderfinder|filamenthub|machinefinder|resinhub)\.db['"]/,
    message:
      "WARNING: Hardcoded database filename. Use DATABASE_URL environment variable.",
    severity: "warn",
  },
];

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * Normalize file path to use forward slashes and be relative to repo root
 */
function normalizePath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

/**
 * Extract the app name from a file path, if applicable
 */
function extractAppName(filePath: string): string | null {
  const match = filePath.match(
    /apps\/(finder-finder|filament-finder|machine-finder|resin-finder)\//
  );
  return match ? match[1] : null;
}

/**
 * Check if the file path matches a blocked pattern
 */
function checkBlocked(
  filePath: string
): { blocked: boolean; reason?: string } {
  for (const { pattern, reason } of BLOCKED_FILE_PATTERNS) {
    if (pattern.test(filePath)) {
      return { blocked: true, reason };
    }
  }
  return { blocked: false };
}

/**
 * Check if the file path matches any warning patterns
 */
function checkWarnings(filePath: string): string[] {
  const warnings: string[] = [];
  for (const { pattern, message } of WARNING_FILE_PATTERNS) {
    if (pattern.test(filePath)) {
      warnings.push(message);
    }
  }
  return warnings;
}

/**
 * Check content for problematic patterns
 */
function checkContent(filePath: string, content: string): string[] {
  const issues: string[] = [];

  for (const check of CONTENT_CHECKS) {
    // Skip if file pattern doesn't match
    if (check.filePattern && !check.filePattern.test(filePath)) {
      continue;
    }

    if (check.contentPattern.test(content)) {
      issues.push(check.message);
    }
  }

  return issues;
}

/**
 * Main hook function
 */
export default function preWriteHook(input: HookInput): HookResult {
  const filePath = normalizePath(input.filePath);
  const content = input.content || "";

  // 3-tier file protection check (damage-control library)
  const protLevel = protectionService.getProtectionLevel(filePath);
  if (protLevel === ProtectionLevel.ZERO_ACCESS) {
    const message = `BLOCKED: Zero-access protection on '${filePath}'. This file is protected for security reasons.`;
    console.error(`\n[pre-write-hook] ${message}\n`);
    return { status: "block", message };
  }
  if (protLevel === ProtectionLevel.READ_ONLY) {
    const message = `BLOCKED: Read-only protection on '${filePath}'. Write operations are not allowed on build artifacts and dependencies.`;
    console.error(`\n[pre-write-hook] ${message}\n`);
    return { status: "block", message };
  }

  // Check for blocked files (existing inline patterns)
  const blockResult = checkBlocked(filePath);
  if (blockResult.blocked) {
    const appName = extractAppName(filePath);
    const appContext = appName ? ` (App: ${appName})` : "";
    const fullMessage = `${blockResult.reason}${appContext}`;

    console.error(`\n[pre-write-hook] ${fullMessage}\n`);
    return {
      status: "block",
      message: fullMessage,
    };
  }

  // Collect warnings
  const allWarnings: string[] = [];

  // File-level warnings
  const fileWarnings = checkWarnings(filePath);
  allWarnings.push(...fileWarnings);

  // Content-level warnings
  if (content) {
    const contentWarnings = checkContent(filePath, content);
    allWarnings.push(...contentWarnings);
  }

  // Add app context if applicable
  const appName = extractAppName(filePath);
  if (appName && allWarnings.length > 0) {
    allWarnings.unshift(`[Context: editing file in app '${appName}']`);
  }

  if (allWarnings.length > 0) {
    for (const warning of allWarnings) {
      console.warn(`[pre-write-hook] ${warning}`);
    }
    return {
      status: "warn",
      message: allWarnings.join("\n"),
    };
  }

  return { status: "pass" };
}

// ============================================================================
// CLI Entry Point
// ============================================================================

if (require.main === module) {
  let inputData = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    inputData += chunk;
  });
  process.stdin.on("end", () => {
    try {
      const raw = JSON.parse(inputData);
      // Claude Code sends { tool_name, tool_input: { file_path, content, old_string, new_string } }
      const ti = raw.tool_input ?? raw;
      const input: HookInput = {
        filePath: ti.file_path ?? ti.filePath ?? "",
        content: ti.content ?? ti.new_string ?? "",
      };
      const result = preWriteHook(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked by pre-write-hook");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning from pre-write-hook");
      }
      process.exit(0);
    } catch (err) {
      console.error("[pre-write-hook] Failed to parse input:", err);
      process.exit(0);
    }
  });
}
