/**
 * Admin Route Safety Hook (Admin Ecosystem)
 *
 * Pre-write hook that blocks creation of API routes that export handler
 * functions without importing auth middleware. Every admin route must
 * protect itself before processing a request.
 *
 * Scope: files under app/api/ or pages/api/
 * Severity: BLOCK when a route handler is defined without auth middleware import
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

/** Path patterns that indicate an API route file */
const API_ROUTE_PATTERNS = [
  /[\\/]app[\\/]api[\\/]/,
  /[\\/]pages[\\/]api[\\/]/,
  /[\\/]api[\\/].*route\.(ts|js)$/,
];

/** Patterns that confirm a route handler is defined in the file */
const HANDLER_PATTERNS = [
  /export\s+async\s+function\s+GET\b/,
  /export\s+async\s+function\s+POST\b/,
  /export\s+async\s+function\s+PUT\b/,
  /export\s+async\s+function\s+PATCH\b/,
  /export\s+async\s+function\s+DELETE\b/,
  /export\s+default\s+async\s+function\s+handler\b/,
  /export\s+const\s+GET\s*=/,
  /export\s+const\s+POST\s*=/,
];

/** Import patterns that indicate auth middleware is present */
const AUTH_IMPORT_PATTERNS = [
  /import.*requireRole/,
  /import.*withAuth/,
  /import.*authMiddleware/,
  /import.*requireAuth/,
  /import.*getServerSession/,
  /import.*verifySession/,
  /from\s+['"].*[\\/]auth['"]/,
  /from\s+['"].*[\\/]middleware['"]/,
];

/** Files to skip (public endpoints, webhooks, health) */
const SKIP_PATTERNS = [
  /[\\/]api[\\/]health/,
  /[\\/]api[\\/]webhook/,
  /[\\/]api[\\/]public[\\/]/,
  /\.test\.(ts|js)$/,
  /\.spec\.(ts|js)$/,
];

// ============================================================================
// Implementation
// ============================================================================

function isApiRoute(filePath: string): boolean {
  return API_ROUTE_PATTERNS.some((p) => p.test(filePath));
}

function shouldSkip(filePath: string): boolean {
  return SKIP_PATTERNS.some((p) => p.test(filePath));
}

function hasRouteHandler(content: string): boolean {
  return HANDLER_PATTERNS.some((p) => p.test(content));
}

function hasAuthImport(content: string): boolean {
  return AUTH_IMPORT_PATTERNS.some((p) => p.test(content));
}

export default function adminRouteSafety(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isApiRoute(filePath)) return { status: "pass" };
  if (shouldSkip(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  if (!hasRouteHandler(content)) return { status: "pass" };

  if (hasAuthImport(content)) return { status: "pass" };

  const msg = [
    `=== Admin Route Safety: BLOCKED ===`,
    ``,
    `File: ${filePath}`,
    ``,
    `This file defines route handler(s) (GET/POST/PUT/PATCH/DELETE) but`,
    `does not import any auth middleware. Admin routes must be protected.`,
    ``,
    `Fix — add one of these at the top of the file:`,
    `  import { requireRole } from "@/lib/auth/middleware";`,
    `  import { withAuth } from "@/lib/auth/with-auth";`,
    `  import { getServerSession } from "next-auth";`,
    ``,
    `Then wrap or guard the handler:`,
    `  export async function GET(req: Request) {`,
    `    const session = await requireRole(req, "admin");`,
    `    // ... handler logic`,
    `  }`,
    ``,
    `If this is a public endpoint, add it to the skip list or move it`,
    `outside the /api/admin/ path.`,
  ].join("\n");

  process.stderr.write(`\n[admin-route-safety] ${msg}\n`);
  return { status: "block", message: msg };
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
      const result = adminRouteSafety(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[admin-route-safety] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
