/**
 * Order State Guard Hook (ETD Ecosystem)
 *
 * Pre-write hook that warns when order state transition logic is modified.
 * Direct status assignments (order.status = "...") are flagged — all
 * transitions must go through the state machine transition functions.
 *
 * Scope: **/orders/** and **/state-machine/**
 * Severity: WARN for direct status assignments, BLOCK is not used here
 *           (transition functions are the enforcement point at runtime)
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** File patterns that contain order state logic */
const ORDER_FILE_PATTERNS = [
  /[\\/]orders[\\/]/,
  /[\\/]state-machine[\\/]/,
  /order-status\.(ts|js)$/,
  /order-transitions?\.(ts|js)$/,
  /order-states?\.(ts|js)$/,
];

/** Patterns that indicate a direct (unsafe) status assignment */
const DIRECT_ASSIGNMENT_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\.status\s*=\s*['"`](draft|listed|reserved|sold|fulfilled|cancelled)['"`]/, label: "direct status string assignment" },
  { pattern: /status:\s*['"`](draft|listed|reserved|sold|fulfilled|cancelled)['"`]/, label: "inline status in object literal" },
  { pattern: /set\(\s*\{[^}]*status\s*:\s*['"`](draft|listed|reserved|sold|fulfilled)['"`]/, label: "direct status in db.update set()" },
];

/** Patterns that indicate correct transition function usage */
const SAFE_PATTERNS = [
  /transitionOrderStatus\(/,
  /orderStateMachine\./,
  /applyTransition\(/,
  /ORDER_STATUS\./,
];

const SKIP_PATTERNS = [
  /\.test\.(ts|js)$/,
  /\.spec\.(ts|js)$/,
  /__tests__[\\/]/,
  /order-states?\.(ts|js)$/,   // the definition file itself is allowed
  /order-status-constants\.(ts|js)$/,
];

// ============================================================================
// Implementation
// ============================================================================

function isOrderFile(filePath: string): boolean {
  return ORDER_FILE_PATTERNS.some((p) => p.test(filePath));
}

function shouldSkip(filePath: string): boolean {
  return SKIP_PATTERNS.some((p) => p.test(filePath));
}

function hasSafePattern(content: string): boolean {
  return SAFE_PATTERNS.some((p) => p.test(content));
}

interface DirectAssignment {
  label: string;
  lineNum: number;
  lineContent: string;
}

function findDirectAssignments(content: string): DirectAssignment[] {
  const found: DirectAssignment[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip comments
    if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) continue;

    for (const { pattern, label } of DIRECT_ASSIGNMENT_PATTERNS) {
      if (pattern.test(line)) {
        found.push({ label, lineNum: i + 1, lineContent: line.trim().slice(0, 120) });
      }
    }
  }

  return found;
}

export default function orderStateGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isOrderFile(filePath)) return { status: "pass" };
  if (shouldSkip(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  const assignments = findDirectAssignments(content);
  if (assignments.length === 0) return { status: "pass" };

  const lines = assignments.map((a) => `  Line ${a.lineNum}: ${a.label}\n    > ${a.lineContent}`);

  const msg = [
    `=== Order State Guard Warning ===`,
    ``,
    `File: ${filePath}`,
    ``,
    `Direct order status assignment(s) detected (${assignments.length}):`,
    ...lines,
    ``,
    `All order status changes must go through the state machine:`,
    `  import { transitionOrderStatus } from "@/lib/order-states";`,
    `  await transitionOrderStatus(db, orderId, "fulfilled");`,
    ``,
    `Direct assignments bypass transition guards, validation, and audit logging.`,
    hasSafePattern(content)
      ? `Note: This file also uses transitionOrderStatus — verify the direct assignments are intentional.`
      : ``,
  ].filter((l) => l !== undefined).join("\n");

  process.stderr.write(`\n[order-state-guard] ${msg}\n`);
  return { status: "warn", message: msg };
}

// ============================================================================
// CLI Entry Point
// ============================================================================

if (require.main === module) {
  let inputData = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => { inputData += chunk; });
  process.stdin.on("end", () => {
    try {
      const raw = JSON.parse(inputData);
      const ti = raw.tool_input ?? raw;
      const input: HookInput = {
        filePath: ti.file_path ?? ti.filePath ?? "",
        content: ti.content ?? ti.new_string ?? "",
      };
      const result = orderStateGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[order-state-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
