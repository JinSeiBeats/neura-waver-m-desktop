/**
 * On-Error Hook (Finder Ecosystem)
 *
 * Adapted from master-weaver's on-error-hook.ts for the Finder monorepo.
 * Provides error handling and recovery suggestions:
 * - Logs errors with context (which app, which file)
 * - Suggests recovery steps based on error patterns
 * - If build fails, suggests running turbo build with verbose
 * - Categorizes errors for actionable triage
 *
 * Triggers when a tool returns an error.
 */

import * as fs from "fs";
import * as path from "path";

// ============================================================================
// Types
// ============================================================================

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  /** The tool that errored */
  tool: string;
  /** The error message */
  error: string;
  /** Exit code (for bash commands) */
  exitCode?: number;
  /** The command that was run (for bash errors) */
  command?: string;
  /** Working directory */
  cwd?: string;
}

type ErrorCategory =
  | "build"
  | "type"
  | "lint"
  | "test"
  | "dependency"
  | "permission"
  | "not-found"
  | "network"
  | "git"
  | "database"
  | "turbo"
  | "docker"
  | "unknown";

interface ErrorAnalysis {
  category: ErrorCategory;
  rootCause: string;
  recovery: string[];
  affectedApp: string | null;
  affectedFile: string | null;
  severity: "low" | "medium" | "high" | "critical";
}

// ============================================================================
// Error Patterns
// ============================================================================

const ERROR_PATTERNS: Array<{
  patterns: RegExp[];
  category: ErrorCategory;
  rootCause: string;
  recovery: string[];
  severity: ErrorAnalysis["severity"];
}> = [
  // Build errors
  {
    patterns: [
      /build failed/i,
      /failed to compile/i,
      /error during build/i,
      /next build.*failed/i,
    ],
    category: "build",
    rootCause: "Build process failed",
    recovery: [
      "Run `pnpm turbo build --verbose` to see detailed error output",
      "Check if the error is in shared code or app-specific code",
      "Clear build cache: `rm -rf apps/*/\.next` then retry",
      "If it's a type error, run `pnpm turbo typecheck` first",
    ],
    severity: "high",
  },

  // Turbo-specific errors
  {
    patterns: [
      /turbo.*error/i,
      /turbo.*failed/i,
      /turbo.*ENOENT/i,
      /no tasks found/i,
    ],
    category: "turbo",
    rootCause: "Turborepo task orchestration error",
    recovery: [
      "Check turbo.json for correct pipeline configuration",
      "Ensure all workspace packages have the required scripts in package.json",
      "Run `pnpm turbo daemon clean` to reset turbo cache",
      "Try running the command with `--force` to skip cache",
    ],
    severity: "medium",
  },

  // TypeScript type errors
  {
    patterns: [
      /TS\d{4}:/,
      /type '.*' is not assignable/i,
      /property '.*' does not exist/i,
      /cannot find module/i,
      /module not found/i,
    ],
    category: "type",
    rootCause: "TypeScript type checking failed",
    recovery: [
      "Run `pnpm turbo typecheck` to see all type errors across apps",
      "If in shared code, check that product-key abstraction is followed",
      "If 'module not found', run `pnpm install` to ensure all deps are installed",
      "Check tsconfig paths and workspace references",
    ],
    severity: "high",
  },

  // Lint errors
  {
    patterns: [/eslint/i, /lint.*error/i, /prettier.*error/i],
    category: "lint",
    rootCause: "Code linting or formatting errors",
    recovery: [
      "Run `pnpm turbo lint --filter=<affected-app>` for details",
      "Try auto-fix: `pnpm turbo lint -- --fix`",
      "For Prettier issues: `pnpm prettier --write <file>`",
    ],
    severity: "low",
  },

  // Test failures
  {
    patterns: [
      /test.*failed/i,
      /FAIL\s+/,
      /vitest.*failed/i,
      /AssertionError/i,
      /expected.*to (be|equal|match|have)/i,
    ],
    category: "test",
    rootCause: "Test suite failure",
    recovery: [
      "Run `pnpm turbo test` to see all failing tests",
      "For a specific app: `pnpm turbo test --filter=<app>`",
      "For shared tests: `pnpm turbo test --filter=@finder/shared`",
      "Run individual test: `pnpm vitest run <test-file>`",
    ],
    severity: "medium",
  },

  // Dependency errors
  {
    patterns: [
      /ERESOLVE/i,
      /peer dep/i,
      /pnpm.*ERR/i,
      /npm.*ERR/i,
      /version conflict/i,
      /could not resolve/i,
      /lockfile/i,
    ],
    category: "dependency",
    rootCause: "Package dependency resolution failed",
    recovery: [
      "Run `pnpm install` from the monorepo root",
      "If lockfile issues: `rm pnpm-lock.yaml && pnpm install`",
      "Check workspace:* references in package.json files",
      "For peer dependency conflicts: check version ranges in packages/shared/package.json",
    ],
    severity: "medium",
  },

  // Permission errors
  {
    patterns: [/EACCES/i, /permission denied/i, /access denied/i],
    category: "permission",
    rootCause: "File system permission error",
    recovery: [
      "Check file ownership and permissions",
      "On Railway: ensure RAILWAY_RUN_UID=0 is set",
      "For /app/data: check volume mount permissions",
    ],
    severity: "high",
  },

  // File not found
  {
    patterns: [
      /ENOENT/i,
      /no such file or directory/i,
      /file not found/i,
      /does not exist/i,
    ],
    category: "not-found",
    rootCause: "Required file or directory not found",
    recovery: [
      "Check the file path for typos",
      "If it's a workspace reference, ensure the package exists in pnpm-workspace.yaml",
      "For missing node_modules: run `pnpm install`",
      "For missing build artifacts: run `pnpm turbo build`",
    ],
    severity: "medium",
  },

  // Network errors
  {
    patterns: [
      /ECONNREFUSED/i,
      /ETIMEDOUT/i,
      /ENOTFOUND/i,
      /network error/i,
      /socket hang up/i,
      /fetch failed/i,
    ],
    category: "network",
    rootCause: "Network connectivity issue",
    recovery: [
      "Check internet connectivity",
      "If connecting to Railway: verify service URLs and environment variables",
      "For npm/pnpm: try `pnpm store prune` then retry",
      "Check if the target service is running",
    ],
    severity: "medium",
  },

  // Git errors
  {
    patterns: [
      /fatal:/i,
      /merge conflict/i,
      /not a git repository/i,
      /Your local changes.*would be overwritten/i,
      /refusing to merge/i,
    ],
    category: "git",
    rootCause: "Git operation failed",
    recovery: [
      "Run `git status` to see current state",
      "For merge conflicts: resolve conflicts, then `git add` and `git commit`",
      "For uncommitted changes: `git stash` or `git commit`",
      "For detached HEAD: `git checkout dev` or `git checkout main`",
    ],
    severity: "medium",
  },

  // Database errors
  {
    patterns: [
      /SQLITE_ERROR/i,
      /database.*locked/i,
      /no such table/i,
      /UNIQUE constraint/i,
      /foreign key constraint/i,
      /drizzle.*error/i,
    ],
    category: "database",
    rootCause: "Database operation failed",
    recovery: [
      "Check DATABASE_URL environment variable",
      "If 'no such table': run migrations with `pnpm turbo db:push --filter=<app>`",
      "If 'database locked': check for concurrent connections",
      "For constraint violations: check data integrity",
      "On Railway: verify the volume is mounted at /app/data",
    ],
    severity: "high",
  },

  // Docker errors
  {
    patterns: [
      /docker.*error/i,
      /dockerfile.*error/i,
      /COPY.*failed/i,
      /docker build.*failed/i,
    ],
    category: "docker",
    rootCause: "Docker build or runtime error",
    recovery: [
      "Check Dockerfile references to turbo prune output",
      "Ensure .dockerignore includes node_modules and .next",
      "Verify that the app directory exists in the turbo prune output",
      "Check that start.sh has execute permissions",
    ],
    severity: "high",
  },
];

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * Detect which app is affected by the error
 */
function detectAffectedApp(error: string, command?: string): string | null {
  const text = `${error} ${command || ""}`;
  const appPatterns = [
    { name: "finder-finder", pattern: /finder-finder/i },
    { name: "filament-finder", pattern: /filament-finder/i },
    { name: "machine-finder", pattern: /machine-finder/i },
    { name: "resin-finder", pattern: /resin-finder/i },
    { name: "@finder/shared", pattern: /packages\/shared|@finder\/shared/i },
    { name: "@finder/config", pattern: /packages\/config|@finder\/config/i },
  ];

  for (const { name, pattern } of appPatterns) {
    if (pattern.test(text)) {
      return name;
    }
  }
  return null;
}

/**
 * Extract file path from error message
 */
function extractAffectedFile(error: string): string | null {
  // Common patterns for file paths in error messages
  const filePatterns = [
    /(?:in|at|from)\s+['"]?([^\s'"]+\.(ts|tsx|js|jsx|json|sql|yaml|yml))['"]?/i,
    /(['"]?(?:\.\/|\/|apps\/|packages\/)[^\s'"]+\.(ts|tsx|js|jsx|json|sql))['"]?/,
    /File:\s*['"]?([^\s'"]+\.(ts|tsx|js|jsx|json|sql))['"]?/i,
  ];

  for (const pattern of filePatterns) {
    const match = error.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

/**
 * Analyze the error and categorize it
 */
function analyzeError(input: HookInput): ErrorAnalysis {
  const errorText = input.error || "";
  const command = input.command || "";

  // Find matching error pattern
  for (const ep of ERROR_PATTERNS) {
    for (const pattern of ep.patterns) {
      if (pattern.test(errorText) || pattern.test(command)) {
        return {
          category: ep.category,
          rootCause: ep.rootCause,
          recovery: ep.recovery,
          affectedApp: detectAffectedApp(errorText, command),
          affectedFile: extractAffectedFile(errorText),
          severity: ep.severity,
        };
      }
    }
  }

  // Unknown error
  return {
    category: "unknown",
    rootCause: "Unrecognized error",
    recovery: [
      "Read the full error message carefully",
      "Check if the error is related to a specific app or shared code",
      "Run `pnpm turbo build --verbose` for more details",
      "Check recent changes with `git diff`",
    ],
    affectedApp: detectAffectedApp(errorText, command),
    affectedFile: extractAffectedFile(errorText),
    severity: "medium",
  };
}

/**
 * Log error to a structured log file
 */
function logError(input: HookInput, analysis: ErrorAnalysis): void {
  try {
    const logDir = path.resolve(
      input.cwd || process.cwd(),
      ".claude",
      "logs"
    );
    const logPath = path.join(logDir, "errors.jsonl");

    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const entry = {
      timestamp: new Date().toISOString(),
      tool: input.tool,
      command: input.command,
      exitCode: input.exitCode,
      category: analysis.category,
      rootCause: analysis.rootCause,
      affectedApp: analysis.affectedApp,
      affectedFile: analysis.affectedFile,
      severity: analysis.severity,
      errorPreview: (input.error || "").slice(0, 500),
    };

    fs.appendFileSync(logPath, JSON.stringify(entry) + "\n");
  } catch (err) {
    // Don't block on log errors, but notify via stderr
    process.stderr.write(`[on-error-hook] Warning: Failed to write error log: ${err}\n`);
  }
}

/**
 * Format the error analysis into a readable message
 */
function formatAnalysis(input: HookInput, analysis: ErrorAnalysis): string {
  const parts: string[] = [];

  parts.push(`--- Error Analysis ---`);
  parts.push(
    `Category: ${analysis.category} | Severity: ${analysis.severity}`
  );
  parts.push(`Root Cause: ${analysis.rootCause}`);

  if (analysis.affectedApp) {
    parts.push(`Affected: ${analysis.affectedApp}`);
  }
  if (analysis.affectedFile) {
    parts.push(`File: ${analysis.affectedFile}`);
  }

  if (input.exitCode !== undefined) {
    parts.push(`Exit Code: ${input.exitCode}`);
  }

  parts.push("");
  parts.push("Recovery Steps:");
  for (const step of analysis.recovery) {
    parts.push(`  - ${step}`);
  }

  // Add ecosystem-specific tips
  if (
    analysis.category === "build" ||
    analysis.category === "type" ||
    analysis.category === "turbo"
  ) {
    parts.push("");
    parts.push("Ecosystem Tips:");
    parts.push(
      "  - If error is in shared code: all 4 apps may be affected"
    );
    parts.push(
      "  - Run `pnpm turbo build --filter=<app>` to isolate which app fails"
    );
    parts.push("  - Check if product-key abstraction is being followed");
  }

  if (analysis.category === "database") {
    parts.push("");
    parts.push("Database Tips:");
    parts.push("  - Each app has its own SQLite database");
    parts.push(
      "  - DB names: finderfinder.db, filamenthub.db, machinefinder.db, resinhub.db"
    );
    parts.push("  - Volume mount: /app/data on Railway");
  }

  return parts.join("\n");
}

/**
 * Main hook function
 */
export default function onErrorHook(input: HookInput): HookResult {
  const analysis = analyzeError(input);

  // Log the error
  logError(input, analysis);

  // Format the analysis message
  const message = formatAnalysis(input, analysis);

  // Output the analysis
  console.warn(`\n[on-error-hook] ${message}\n`);

  // Always pass (don't block on errors, just provide analysis)
  return {
    status: "warn",
    message,
  };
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
      const error = raw.tool_result?.error ?? raw.error ?? raw.message ?? "";
      const input: HookInput = {
        tool: raw.tool_name ?? raw.tool ?? "",
        error: typeof error === "string" ? error : JSON.stringify(error),
        exitCode: raw.tool_result?.exitCode ?? raw.exitCode,
        command: raw.tool_input?.command ?? raw.command,
        cwd: raw.cwd,
      };
      const result = onErrorHook(input);
      process.stderr.write(result.message || "");
      process.exit(0); // Always exit 0 -- error hooks should not block
    } catch (err) {
      process.stderr.write(`[on-error-hook] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
