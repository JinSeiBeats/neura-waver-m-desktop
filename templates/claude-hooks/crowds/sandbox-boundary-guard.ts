/**
 * sandbox-boundary-guard.ts
 *
 * Claude Code pre-tool hook for crowds ecosystem.
 * Warns when sandbox code imports from outside the sandbox directory
 * or uses shared-state patterns (globals, shared memory references).
 *
 * Strictness: BLOCK for cross-boundary imports, WARN for global state patterns
 * Triggers: Write|Edit to files under src/sandbox/ or src/execution/
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

interface Violation {
  type: "import-boundary" | "global-state";
  line: number;
  lineContent: string;
  suggestion: string;
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * Import patterns that indicate a sandbox file is reaching outside its boundary.
 * Sandbox code must be self-contained and not import from app modules.
 */
const CROSS_BOUNDARY_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  suggestion: string;
}> = [
  {
    pattern: /from\s+['"](?:\.\.\/){2,}/,
    suggestion: "Sandbox files must not import from parent directories. Keep sandbox code self-contained.",
  },
  {
    pattern: /from\s+['"]@\/(?!sandbox)/,
    suggestion: "Sandbox files must not import from app paths (@/...). Use only sandbox-local imports.",
  },
  {
    pattern: /require\s*\(\s*['"](?:\.\.\/){2,}/,
    suggestion: "Sandbox files must not require from parent directories. Keep sandbox code self-contained.",
  },
];

/**
 * Patterns that indicate shared state between sandboxes.
 * Global let/var declarations in sandbox context create cross-execution state contamination.
 */
const GLOBAL_STATE_PATTERNS: Array<{
  pattern: RegExp;
  description: string;
  suggestion: string;
}> = [
  {
    pattern: /^(?:export\s+)?(?:let|var)\s+\w+\s*[=;]/m,
    description: "Module-level let/var declaration",
    suggestion: "Use const for sandbox-scoped values, or pass state explicitly as function parameters.",
  },
  {
    pattern: /global\s*\.\s*\w+\s*=/,
    description: "Direct global object assignment",
    suggestion: "Never write to the global object in sandbox code — state must be per-execution.",
  },
  {
    pattern: /process\.env\s*\[.*\]\s*=/,
    description: "process.env mutation",
    suggestion: "Never mutate process.env in sandbox code — it leaks across executions.",
  },
  {
    pattern: /globalThis\s*\.\s*\w+\s*=/,
    description: "globalThis assignment",
    suggestion: "Never assign to globalThis in sandbox code.",
  },
];

// ============================================================================
// Helpers
// ============================================================================

function isSandboxFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("/sandbox/") ||
    normalized.includes("/execution/") ||
    normalized.includes("/runners/")
  );
}

function scanContent(content: string): Violation[] {
  const violations: Violation[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const lineNum = i + 1;

    // Skip comments
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) {
      continue;
    }

    // Check cross-boundary imports
    for (const { pattern, suggestion } of CROSS_BOUNDARY_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          type: "import-boundary",
          line: lineNum,
          lineContent: trimmed.slice(0, 100),
          suggestion,
        });
      }
    }

    // Check global state patterns
    for (const { pattern, description, suggestion } of GLOBAL_STATE_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          type: "global-state",
          line: lineNum,
          lineContent: trimmed.slice(0, 100),
          suggestion: `${description}: ${suggestion}`,
        });
      }
    }
  }

  return violations;
}

function formatMessage(violations: Violation[], filePath: string): string {
  const parts: string[] = [
    `=== Sandbox Boundary Guard: Violations in ${filePath.split("/").pop()} ===`,
    "",
    `Found ${violations.length} violation(s):`,
    "",
  ];

  const importViolations = violations.filter((v) => v.type === "import-boundary");
  const stateViolations = violations.filter((v) => v.type === "global-state");

  if (importViolations.length > 0) {
    parts.push("[Cross-Boundary Imports]");
    for (const v of importViolations) {
      parts.push(`  Line ${v.line}: ${v.lineContent}`);
      parts.push(`  Fix: ${v.suggestion}`);
    }
    parts.push("");
  }

  if (stateViolations.length > 0) {
    parts.push("[Shared State Patterns]");
    for (const v of stateViolations) {
      parts.push(`  Line ${v.line}: ${v.lineContent}`);
      parts.push(`  Fix: ${v.suggestion}`);
    }
    parts.push("");
  }

  parts.push("Sandbox files must be fully isolated: no cross-boundary imports, no shared state.");

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

export default function sandboxBoundaryGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isSandboxFile(filePath)) {
    return { status: "pass" };
  }

  const content = input.content || "";
  if (!content) {
    return { status: "pass" };
  }

  const violations = scanContent(content);

  if (violations.length === 0) {
    return { status: "pass" };
  }

  const message = formatMessage(violations, filePath);
  const hasImportViolations = violations.some((v) => v.type === "import-boundary");

  if (hasImportViolations) {
    return { status: "block", message };
  }

  return { status: "warn", message };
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
      const ti = raw.tool_input ?? raw;
      const input: HookInput = {
        filePath: ti.file_path ?? ti.filePath ?? "",
        content: ti.content ?? ti.new_string ?? "",
      };
      const result = sandboxBoundaryGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[sandbox-boundary-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
