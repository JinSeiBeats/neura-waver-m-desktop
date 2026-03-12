/**
 * Shared Package Guard (Dashboard Ecosystem)
 *
 * Protects packages/shared/ from app-specific contamination.
 * When a file in packages/shared/ is being written or edited, this hook
 * scans the content for:
 *
 * - Direct imports from app directories (apps/analytics, apps/status-page, etc.)
 * - Direct imports from production/ directories
 * - Hardcoded app-specific identifiers that should use DashboardConfig
 *
 * This guard ensures shared code remains truly shared across all dashboard apps.
 */

// ============================================================================
// Types
// ============================================================================

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

interface Violation {
  term: string;
  line: number;
  lineContent: string;
  reason: string;
  suggestion: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Direct imports from app-specific paths -- BLOCK-level */
const APP_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  term: string;
  suggestion: string;
}> = [
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/analytics/,
    term: "import from apps/analytics",
    suggestion: "Shared code must not import from app directories. Use @dashboard/shared or @dashboard/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/status-page/,
    term: "import from apps/status-page",
    suggestion: "Shared code must not import from app directories. Use @dashboard/shared or @dashboard/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/infra-monitor/,
    term: "import from apps/infra-monitor",
    suggestion: "Shared code must not import from app directories. Use @dashboard/shared or @dashboard/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/admin-panel/,
    term: "import from apps/admin-panel",
    suggestion: "Shared code must not import from app directories. Use @dashboard/shared or @dashboard/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*production\//,
    term: "import from production/",
    suggestion: "Shared code must not import from production directories. Use @dashboard/shared or @dashboard/config.",
  },
];

/** App-specific terms that shouldn't appear in shared code */
const APP_SPECIFIC_TERMS: Array<{
  pattern: RegExp;
  term: string;
  suggestion: string;
}> = [
  {
    pattern: /\banalyticsDb\b/,
    term: "analyticsDb",
    suggestion: "Use getDashboardConfig().dbName for the database reference",
  },
  {
    pattern: /\bstatusPageDb\b/,
    term: "statusPageDb",
    suggestion: "Use getDashboardConfig().dbName for the database reference",
  },
  {
    pattern: /\banalyticsPort\b/,
    term: "analyticsPort",
    suggestion: "Use getDashboardConfig().port for the port reference",
  },
  {
    pattern: /\bstatusPagePort\b/,
    term: "statusPagePort",
    suggestion: "Use getDashboardConfig().port for the port reference",
  },
];

/** Lines to whitelist */
const WHITELIST_PATTERNS = [
  /^\s*\/\//,
  /^\s*\*/,
  /^\s*\/\*/,
  /DashboardConfig/,
  /dashboardConfig\./,
  /getDashboardConfig/,
  /from\s+['"]@dashboard\/config['"]/,
  /\.test\.|\.spec\.|__tests__|mock|fixture|__mocks__/i,
  /@example/,
];

// ============================================================================
// Hook Implementation
// ============================================================================

function isSharedPackage(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return normalized.includes("packages/shared/");
}

function isWhitelisted(line: string): boolean {
  return WHITELIST_PATTERNS.some((pattern) => pattern.test(line));
}

function scanContent(content: string): Violation[] {
  const violations: Violation[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    if (isWhitelisted(line)) continue;

    for (const { pattern, term, suggestion } of APP_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          term,
          line: lineNum,
          lineContent: line.trim().slice(0, 120),
          reason: "Direct import from app directory found in shared code",
          suggestion,
        });
      }
    }

    for (const { pattern, term, suggestion } of APP_SPECIFIC_TERMS) {
      if (pattern.test(line)) {
        violations.push({
          term,
          line: lineNum,
          lineContent: line.trim().slice(0, 120),
          reason: `Hardcoded app-specific term '${term}' found in shared code`,
          suggestion,
        });
      }
    }
  }

  return violations;
}

function formatViolations(violations: Violation[]): string {
  const parts: string[] = [];

  parts.push("=== Shared Package Guard: App-Specific Contamination Detected ===");
  parts.push("");
  parts.push(`Found ${violations.length} violation(s) in shared code:`);
  parts.push("");

  const byReason = new Map<string, Violation[]>();
  for (const v of violations) {
    const group = byReason.get(v.reason) || [];
    group.push(v);
    byReason.set(v.reason, group);
  }

  for (const [reason, group] of byReason) {
    parts.push(`[${reason}]`);
    for (const v of group.slice(0, 15)) {
      parts.push(`  Line ${v.line}: ${v.lineContent}`);
      parts.push(`  Fix: ${v.suggestion}`);
    }
    if (group.length > 15) {
      parts.push(`  ... and ${group.length - 15} more`);
    }
    parts.push("");
  }

  parts.push("How to fix:");
  parts.push('  1. Replace app-specific imports with @dashboard/shared or @dashboard/config');
  parts.push('  2. Use getDashboardConfig() for app-specific values (ports, DB names, domains)');
  parts.push('  3. See packages/config/src/types.ts for the DashboardConfig interface');

  return parts.join("\n");
}

export default function sharedPackageGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isSharedPackage(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  const violations = scanContent(content);
  if (violations.length === 0) return { status: "pass" };

  const message = formatViolations(violations);
  console.warn(`\n[shared-package-guard] ${message}\n`);

  const hasAppImports = violations.some((v) =>
    v.reason.includes("Direct import from app directory")
  );

  if (hasAppImports) {
    return {
      status: "block",
      message: message + "\n\nBLOCKED: Shared code must not import from app directories.",
    };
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
      const result = sharedPackageGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[shared-package-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
