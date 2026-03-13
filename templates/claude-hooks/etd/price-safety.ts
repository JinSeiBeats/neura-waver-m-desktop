/**
 * Price Safety Hook (ETD Ecosystem)
 *
 * Pre-write hook that warns about floating-point price operations.
 * All prices in ETD are stored and computed as integer cents.
 * Floats introduce rounding errors in financial calculations.
 *
 * Scope: any .ts/.tsx/.js/.jsx file
 * Severity: WARN (floating-point prices are a data integrity risk, not an outright block)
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

/** Patterns that indicate risky floating-point price operations */
const FLOAT_PRICE_PATTERNS: Array<{ pattern: RegExp; label: string; fix: string }> = [
  {
    pattern: /parseFloat\s*\([^)]*(?:price|cost|amount|fee|total|cents?)\b/i,
    label: "parseFloat() on a price variable",
    fix: "Use parseInt(value, 10) — prices are stored as integer cents",
  },
  {
    pattern: /(?:price|cost|amount|fee|total)\s*\*\s*0\./i,
    label: "floating-point multiplication on price (e.g. price * 0.19)",
    fix: "Multiply in integer cents: Math.round(price * 19 / 100)",
  },
  {
    pattern: /(?:price|cost|amount|fee|total)\s*\/\s*100(?!\s*\)?\s*;?\s*\/\/\s*cents)/i,
    label: "dividing price by 100 without a comment clarifying display-only intent",
    fix: "Add a comment: // display only — value is in cents",
  },
  {
    pattern: /Number\.parseFloat\s*\([^)]*(?:price|cost|amount)\b/i,
    label: "Number.parseFloat() on a price variable",
    fix: "Use Number.parseInt() — prices are integer cents",
  },
  {
    pattern: /(?:price|cost|amount|fee)\s*=\s*[\d]+\.[\d]+\b/,
    label: "decimal literal assigned to a price variable",
    fix: "Use integer cents: e.g. 1500 instead of 15.00",
  },
];

/** Files to skip (display/formatting utilities are allowed to use floats) */
const SKIP_PATTERNS = [
  /format-?price\.(ts|js)$/i,
  /currency-?format\.(ts|js)$/i,
  /display-?price\.(ts|js)$/i,
  /\.test\.(ts|js)$/,
  /\.spec\.(ts|js)$/,
  /__tests__[\\/]/,
];

// ============================================================================
// Implementation
// ============================================================================

function shouldSkip(filePath: string): boolean {
  return SKIP_PATTERNS.some((p) => p.test(filePath));
}

interface FloatIssue {
  label: string;
  fix: string;
  lineNum: number;
  lineContent: string;
}

function findFloatIssues(content: string): FloatIssue[] {
  const issues: FloatIssue[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip comments
    if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) continue;

    for (const { pattern, label, fix } of FLOAT_PRICE_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ label, fix, lineNum: i + 1, lineContent: line.trim().slice(0, 120) });
        break; // one warning per line
      }
    }
  }

  return issues;
}

export default function priceSafety(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  // Only check TS/JS files
  if (!/\.(ts|tsx|js|jsx)$/.test(filePath)) return { status: "pass" };

  if (shouldSkip(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  const issues = findFloatIssues(content);
  if (issues.length === 0) return { status: "pass" };

  const lines = issues.map(
    (issue) =>
      `  Line ${issue.lineNum}: ${issue.label}\n    > ${issue.lineContent}\n    Fix: ${issue.fix}`
  );

  const msg = [
    `=== Price Safety Warning ===`,
    ``,
    `File: ${filePath}`,
    ``,
    `Potential floating-point price issue(s) (${issues.length}):`,
    ...lines,
    ``,
    `ETD Convention: all prices are stored and computed as integer cents.`,
    `The only place floats are acceptable is display formatting:`,
    `  import { formatPrice } from "@/lib/format-price";`,
    `  formatPrice(1500) // → "€15.00"`,
  ].join("\n");

  process.stderr.write(`\n[price-safety] ${msg}\n`);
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
      const result = priceSafety(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[price-safety] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
