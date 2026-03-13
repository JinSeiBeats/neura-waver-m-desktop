/**
 * sse-state-guard.ts
 *
 * Claude Code pre-tool hook for design ecosystem.
 * Prevents direct state mutations in design-state-store.ts.
 * All shared state must flow through publish/update functions to ensure
 * SSE broadcast to all connected design apps.
 *
 * Strictness: BLOCK (prevents direct state mutations that bypass SSE broadcast)
 * Triggers: Write|Edit to design-state-store.ts files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

/**
 * Approved function names that are allowed to mutate shared state.
 * These functions contain the SSE broadcast logic and are the only
 * sanctioned entry points for state changes.
 */
const APPROVED_MUTATION_FUNCTIONS = [
  "publishState",
  "publishTheme",
  "publishDesignSystem",
  "publishLayouts",
  "updateState",
];

/**
 * Checks whether the file is the design state store.
 */
function isDesignStateStore(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return normalized.includes("design-state-store");
}

/**
 * Determines whether a mutation pattern occurs inside an approved function body.
 *
 * Strategy: walk backward from the mutation line to find the nearest function
 * declaration. If it is one of the approved mutation functions, the mutation
 * is considered safe.
 */
function isMutationInsideApprovedFunction(
  lines: string[],
  mutationLineIndex: number,
): boolean {
  // Walk backward looking for a function declaration
  for (let i = mutationLineIndex; i >= 0; i--) {
    const line = lines[i];

    // Match function declarations: function name(, const name = (, name(, export function name(
    // Also match method declarations: name() {, async name() {
    for (const funcName of APPROVED_MUTATION_FUNCTIONS) {
      const patterns = [
        new RegExp(`function\\s+${funcName}\\s*\\(`),
        new RegExp(`const\\s+${funcName}\\s*=`),
        new RegExp(`(let|var)\\s+${funcName}\\s*=`),
        new RegExp(`^\\s*(export\\s+)?(async\\s+)?function\\s+${funcName}\\b`),
        new RegExp(`^\\s*(export\\s+)?(async\\s+)?${funcName}\\s*\\(`),
        new RegExp(`\\.${funcName}\\s*=\\s*(async\\s+)?\\(`),
        new RegExp(`${funcName}\\s*:\\s*(async\\s+)?function`),
        new RegExp(`${funcName}\\s*:\\s*(async\\s+)?\\(`),
      ];

      if (patterns.some((p) => p.test(line))) {
        return true;
      }
    }

    // If we hit another function/class declaration that is NOT approved, stop
    if (
      /^\s*(export\s+)?(async\s+)?function\s+\w+/.test(line) ||
      /^\s*class\s+\w+/.test(line)
    ) {
      return false;
    }
  }

  return false;
}

/**
 * Scans content for direct state mutation patterns that bypass the
 * approved publish/update functions.
 */
function detectDirectMutations(content: string): string[] {
  const violations: string[] = [];
  const lines = content.split("\n");

  // Patterns that indicate direct state mutation
  const mutationPatterns: Array<{
    pattern: RegExp;
    description: string;
  }> = [
    {
      // state = something (direct reassignment)
      pattern: /\bstate\s*=\s*(?!==)/,
      description: "Direct state reassignment",
    },
    {
      // state.property = something (direct property mutation)
      pattern: /\bstate\.\w+\s*=\s*(?!==)/,
      description: "Direct state property mutation",
    },
    {
      // Object.assign(state, ...)
      pattern: /Object\.assign\s*\(\s*state\b/,
      description: "Object.assign on state",
    },
    {
      // { ...state, } spread mutation pattern (in assignment context)
      pattern: /=\s*\{\s*\.\.\.state\s*,/,
      description: "Spread mutation of state",
    },
    {
      // delete state.property
      pattern: /\bdelete\s+state\.\w+/,
      description: "Direct state property deletion",
    },
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Skip comments
    if (trimmedLine.startsWith("//") || trimmedLine.startsWith("*")) {
      continue;
    }

    // Skip import/type/interface lines
    if (
      trimmedLine.startsWith("import ") ||
      trimmedLine.startsWith("type ") ||
      trimmedLine.startsWith("interface ")
    ) {
      continue;
    }

    for (const { pattern, description } of mutationPatterns) {
      if (pattern.test(line)) {
        // Check if this mutation is inside an approved function
        if (!isMutationInsideApprovedFunction(lines, i)) {
          violations.push(`Line ${i + 1}: ${description} — "${trimmedLine.substring(0, 80)}"`);
        }
      }
    }
  }

  return violations;
}

/**
 * Main hook function.
 */
export default function sseStateGuard(input: HookInput): HookResult {
  const { filePath, content } = input;

  // Only guard the design-state-store file
  if (!isDesignStateStore(filePath)) {
    return { status: "pass" };
  }

  // No content to validate
  if (!content || content.trim().length === 0) {
    return { status: "pass" };
  }

  const violations = detectDirectMutations(content);

  if (violations.length === 0) {
    return { status: "pass" };
  }

  const approvedList = APPROVED_MUTATION_FUNCTIONS.map((f) => `${f}()`).join(", ");

  const message = [
    "Direct state mutation detected in design-state-store.ts.",
    "Use publishState()/publishTheme() methods instead to ensure SSE broadcast to all connected apps.",
    "",
    `Found ${violations.length} violation(s):`,
    ...violations.map((v) => `  - ${v}`),
    "",
    `Approved mutation functions: ${approvedList}`,
    "All state changes must go through these functions so that SSE events",
    "are broadcast to Design Hub, Playground, Theme Studio, Layout Builder, and UI Generator.",
  ].join("\n");

  return { status: "block", message };
}

// CLI entry point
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
      const result = sseStateGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[sse-state-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
