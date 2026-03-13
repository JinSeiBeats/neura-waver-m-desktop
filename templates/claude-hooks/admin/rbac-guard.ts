/**
 * RBAC Guard Hook (Admin Ecosystem)
 *
 * Pre-write hook that warns when auth middleware or role definition files
 * are modified without corresponding test file updates.
 *
 * Scope: **/middleware/** and **/roles/**
 * Severity: WARN (does not block — requires human review)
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

/** Patterns that indicate we are modifying auth-critical code */
const AUTH_CRITICAL_PATTERNS = [
  /[\\/]middleware[\\/]/,
  /[\\/]roles[\\/]/,
  /roles?\.(ts|js)$/,
  /permissions?\.(ts|js)$/,
  /auth-middleware\.(ts|js)$/,
  /rbac\.(ts|js)$/,
];

/** What a corresponding test file might look like */
const TEST_SUFFIXES = [
  ".test.ts",
  ".test.js",
  ".spec.ts",
  ".spec.js",
];

const TEST_DIR_PATTERNS = [
  /__tests__[\\/]/,
  /[\\/]test[\\/]/,
];

// ============================================================================
// Implementation
// ============================================================================

function isAuthCriticalFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return AUTH_CRITICAL_PATTERNS.some((p) => p.test(normalized));
}

function isTestFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    TEST_SUFFIXES.some((s) => normalized.endsWith(s)) ||
    TEST_DIR_PATTERNS.some((p) => p.test(normalized))
  );
}

function deriveExpectedTestPath(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/");
  const base = normalized.replace(/\.(ts|tsx|js|jsx)$/, "");
  return `${base}.test.ts (or .spec.ts)`;
}

export default function rbacGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  // Skip if this IS a test file
  if (isTestFile(filePath)) return { status: "pass" };

  // Only warn for auth-critical files
  if (!isAuthCriticalFile(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  const expectedTest = deriveExpectedTestPath(filePath);
  const msg = [
    `=== RBAC Guard Warning ===`,
    ``,
    `Modifying auth-critical file: ${filePath}`,
    ``,
    `Required action:`,
    `  1. Ensure a test file exists: ${expectedTest}`,
    `  2. Update tests to cover any new role checks or permission changes`,
    `  3. Verify the audit trail is tested for any destructive operations`,
    ``,
    `If tests already exist and are updated, this warning can be ignored.`,
    `If adding a new role or permission, also update src/lib/roles.ts.`,
  ].join("\n");

  process.stderr.write(`\n[rbac-guard] ${msg}\n`);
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
      const result = rbacGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[rbac-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
