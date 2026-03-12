/**
 * On-Error Hook (master-weaver-master)
 *
 * Provides error categorization and recovery suggestions.
 */

import * as fs from "fs";
import * as path from "path";

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  tool: string;
  error: string;
  exitCode?: number;
  command?: string;
  cwd?: string;
}

type ErrorCategory = "build" | "type" | "lint" | "test" | "dependency" | "permission" | "not-found" | "network" | "git" | "unknown";

interface ErrorAnalysis {
  category: ErrorCategory;
  rootCause: string;
  recovery: string[];
  severity: "low" | "medium" | "high" | "critical";
}

const ERROR_PATTERNS: Array<{
  patterns: RegExp[];
  category: ErrorCategory;
  rootCause: string;
  recovery: string[];
  severity: ErrorAnalysis["severity"];
}> = [
  {
    patterns: [/build failed/i, /failed to compile/i],
    category: "build", rootCause: "Build process failed",
    recovery: ["Run build with --verbose for details", "Check for type errors first with typecheck"],
    severity: "high",
  },
  {
    patterns: [/TS\d{4}:/, /type '.*' is not assignable/i, /cannot find module/i],
    category: "type", rootCause: "TypeScript type checking failed",
    recovery: ["Run typecheck for all type errors", "If 'module not found', run pnpm install", "Check tsconfig paths"],
    severity: "high",
  },
  {
    patterns: [/eslint/i, /lint.*error/i],
    category: "lint", rootCause: "Linting errors",
    recovery: ["Run lint with --fix for auto-fixable issues"],
    severity: "low",
  },
  {
    patterns: [/test.*failed/i, /FAIL\s+/, /vitest.*failed/i],
    category: "test", rootCause: "Test suite failure",
    recovery: ["Run the specific failing test for details"],
    severity: "medium",
  },
  {
    patterns: [/ERESOLVE/i, /pnpm.*ERR/i, /could not resolve/i],
    category: "dependency", rootCause: "Package dependency resolution failed",
    recovery: ["Run pnpm install from root", "Check workspace references in package.json"],
    severity: "medium",
  },
  {
    patterns: [/EACCES/i, /permission denied/i],
    category: "permission", rootCause: "File system permission error",
    recovery: ["Check file ownership and permissions"],
    severity: "high",
  },
  {
    patterns: [/ENOENT/i, /no such file or directory/i],
    category: "not-found", rootCause: "Required file or directory not found",
    recovery: ["Check file path for typos", "For missing node_modules: run pnpm install"],
    severity: "medium",
  },
  {
    patterns: [/ECONNREFUSED/i, /ETIMEDOUT/i, /fetch failed/i],
    category: "network", rootCause: "Network connectivity issue",
    recovery: ["Check internet connectivity", "Verify target service is running"],
    severity: "medium",
  },
  {
    patterns: [/fatal:/i, /merge conflict/i, /not a git repository/i],
    category: "git", rootCause: "Git operation failed",
    recovery: ["Run git status to see current state", "For conflicts: resolve, git add, git commit"],
    severity: "medium",
  },
];

function analyzeError(input: HookInput): ErrorAnalysis {
  const errorText = input.error || "";
  for (const ep of ERROR_PATTERNS) {
    for (const pattern of ep.patterns) {
      if (pattern.test(errorText)) {
        return { category: ep.category, rootCause: ep.rootCause, recovery: ep.recovery, severity: ep.severity };
      }
    }
  }
  return {
    category: "unknown", rootCause: "Unrecognized error",
    recovery: ["Read the full error message", "Check recent changes with git diff"],
    severity: "medium",
  };
}

function logError(input: HookInput, analysis: ErrorAnalysis): void {
  try {
    const logDir = path.resolve(input.cwd || process.cwd(), ".claude", "logs");
    const logPath = path.join(logDir, "errors.jsonl");
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    const entry = {
      timestamp: new Date().toISOString(),
      tool: input.tool, command: input.command, exitCode: input.exitCode,
      category: analysis.category, rootCause: analysis.rootCause, severity: analysis.severity,
      errorPreview: (input.error || "").slice(0, 500),
    };
    fs.appendFileSync(logPath, JSON.stringify(entry) + "\n");
  } catch { /* don't block on log errors */ }
}

export default function onErrorHook(input: HookInput): HookResult {
  const analysis = analyzeError(input);
  logError(input, analysis);
  const parts = [
    `--- Error Analysis ---`,
    `Category: ${analysis.category} | Severity: ${analysis.severity}`,
    `Root Cause: ${analysis.rootCause}`,
    "", "Recovery Steps:",
    ...analysis.recovery.map((s) => `  - ${s}`),
  ];
  const message = parts.join("\n");
  console.warn(`\n[on-error-hook] ${message}\n`);
  return { status: "warn", message };
}

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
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
    onErrorHook(input);
    process.exit(0);
  } catch (err) {
    process.stderr.write(`[on-error-hook] Failed to parse input: ${err}`);
    process.exit(0);
  }
});
