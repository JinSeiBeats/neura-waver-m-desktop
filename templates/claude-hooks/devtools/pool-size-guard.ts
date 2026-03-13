/**
 * pool-size-guard.ts
 *
 * Claude Code pre-tool hook for devtools ecosystem.
 * Warns when pool configuration values exceed safe limits.
 * Guards against accidentally setting maxPool > 20 or minPool > 10.
 *
 * Strictness: WARN (unsafe limits should be reviewed, not hard-blocked)
 * Triggers: Write|Edit to pool config files, .env files, config TypeScript files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

interface PoolViolation {
  configKey: string;
  value: number;
  limit: number;
  line: number;
  lineContent: string;
}

// ============================================================================
// Configuration
// ============================================================================

const POOL_LIMITS: Record<string, number> = {
  maxPool: 20,
  max_pool: 20,
  MAX_POOL: 20,
  MAX_POOL_SIZE: 20,
  maxPoolSize: 20,
  minPool: 10,
  min_pool: 10,
  MIN_POOL: 10,
  MIN_POOL_SIZE: 10,
  minPoolSize: 10,
};

// ============================================================================
// Helpers
// ============================================================================

function isPoolConfigFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/").toLowerCase();
  return (
    normalized.includes("pool") ||
    normalized.includes("config") ||
    normalized.includes(".env") ||
    normalized.endsWith(".config.ts") ||
    normalized.endsWith(".config.js") ||
    normalized.includes("pool-manager") ||
    normalized.includes("pool-config")
  );
}

/**
 * Extract numeric value from assignment patterns:
 *   maxPool: 25
 *   maxPool = 25
 *   MAX_POOL=25
 *   "maxPool": 25
 */
function extractPoolAssignment(
  line: string
): { key: string; value: number } | null {
  // Match: key: value, key = value, key=value (with optional quotes around key)
  const assignPattern =
    /['"]?(max_?pool(?:_?size)?|min_?pool(?:_?size)?)['"]?\s*[:=]\s*(\d+)/i;
  const match = assignPattern.exec(line);
  if (!match) return null;

  const key = match[1];
  const value = parseInt(match[2], 10);
  if (isNaN(value)) return null;

  return { key, value };
}

function scanContent(content: string): PoolViolation[] {
  const violations: PoolViolation[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const lineNum = i + 1;

    // Skip comments
    if (
      trimmed.startsWith("//") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("*")
    ) {
      continue;
    }

    const assignment = extractPoolAssignment(line);
    if (!assignment) continue;

    const { key, value } = assignment;

    // Find the canonical limit for this key
    const canonicalKey = Object.keys(POOL_LIMITS).find(
      (k) => k.toLowerCase() === key.toLowerCase()
    );
    if (!canonicalKey) continue;

    const limit = POOL_LIMITS[canonicalKey];
    if (value > limit) {
      violations.push({
        configKey: canonicalKey,
        value,
        limit,
        line: lineNum,
        lineContent: trimmed.slice(0, 100),
      });
    }
  }

  return violations;
}

function formatMessage(violations: PoolViolation[]): string {
  const parts: string[] = [
    "=== Pool Size Guard: Configuration Limit Exceeded ===",
    "",
    `Found ${violations.length} pool configuration value(s) exceeding safe limits:`,
    "",
  ];

  for (const v of violations) {
    parts.push(
      `  Line ${v.line}: ${v.configKey} = ${v.value} (limit: ${v.limit})`
    );
    parts.push(`  Content: ${v.lineContent}`);
    parts.push("");
  }

  parts.push("Safe pool size limits:");
  parts.push("  maxPool / MAX_POOL_SIZE: 20 containers maximum");
  parts.push(
    "  minPool / MIN_POOL_SIZE: 10 containers maximum (leave headroom)"
  );
  parts.push("");
  parts.push(
    "Exceeding these limits can exhaust system memory and Docker daemon resources."
  );
  parts.push(
    "If you intentionally need a larger pool, update POOL_LIMITS in pool-size-guard.ts."
  );

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

export default function poolSizeGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isPoolConfigFile(filePath)) {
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

  const message = formatMessage(violations);
  process.stderr.write(`\n[pool-size-guard] ${message}\n`);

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
      const result = poolSizeGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[pool-size-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
