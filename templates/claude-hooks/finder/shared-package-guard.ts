/**
 * Shared Package Guard (Finder Ecosystem)
 *
 * Protects packages/shared/ from product-specific contamination.
 * When a file in packages/shared/ is being written or edited, this hook
 * scans the content for:
 *
 * - Hardcoded product terms: "machineId", "filamentReview", "resinType", etc.
 * - Direct imports from app-specific paths: "apps/finder-finder", "apps/machine-finder"
 * - Product table imports: `from "@/db/schema"` (should use product-schema.ts)
 *
 * Allows:
 * - product-config.ts references and generic terms like "product", "productReview"
 * - Type definitions, comments, test mocks
 *
 * This is a critical guard for the ~70% shared code architecture.
 */

// ============================================================================
// Types
// ============================================================================

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  /** The file path being written to */
  filePath: string;
  /** The content being written */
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

/**
 * Hardcoded product-specific terms that should NOT appear in shared code.
 * These terms indicate that shared code has been contaminated with
 * app-specific references.
 */
const PRODUCT_SPECIFIC_TERMS: Array<{
  pattern: RegExp;
  term: string;
  suggestion: string;
}> = [
  // Machine-specific
  {
    pattern: /\bmachineId\b/,
    term: "machineId",
    suggestion: 'Use productConfig.productIdColumn or generic "productId"',
  },
  {
    pattern: /\bmachineType\b/,
    term: "machineType",
    suggestion: "Use productConfig.typeField or generic type reference",
  },
  {
    pattern: /\bmachineReview[s]?\b/,
    term: "machineReview(s)",
    suggestion: 'Use generic "productReview(s)" via product-schema.ts',
  },
  {
    pattern: /\bmachineFavorite[s]?\b/,
    term: "machineFavorite(s)",
    suggestion: 'Use generic "productFavorite(s)" via product-schema.ts',
  },
  {
    pattern: /\bmachineOffer[s]?\b/,
    term: "machineOffer(s)",
    suggestion: 'Use generic "productOffer(s)" via product-schema.ts',
  },

  // Filament-specific
  {
    pattern: /\bfilamentId\b/,
    term: "filamentId",
    suggestion: 'Use productConfig.productIdColumn or generic "productId"',
  },
  {
    pattern: /\bmaterialType\b/,
    term: "materialType",
    suggestion: "Use productConfig.typeField or generic type reference",
  },
  {
    pattern: /\bfilamentReview[s]?\b/,
    term: "filamentReview(s)",
    suggestion: 'Use generic "productReview(s)" via product-schema.ts',
  },
  {
    pattern: /\bfilamentFavorite[s]?\b/,
    term: "filamentFavorite(s)",
    suggestion: 'Use generic "productFavorite(s)" via product-schema.ts',
  },
  {
    pattern: /\bfilamentOffer[s]?\b/,
    term: "filamentOffer(s)",
    suggestion: 'Use generic "productOffer(s)" via product-schema.ts',
  },

  // Resin-specific
  {
    pattern: /\bresinId\b/,
    term: "resinId",
    suggestion: 'Use productConfig.productIdColumn or generic "productId"',
  },
  {
    pattern: /\bresinType\b/,
    term: "resinType",
    suggestion: "Use productConfig.typeField or generic type reference",
  },
  {
    pattern: /\bresinReview[s]?\b/,
    term: "resinReview(s)",
    suggestion: 'Use generic "productReview(s)" via product-schema.ts',
  },
  {
    pattern: /\bresinFavorite[s]?\b/,
    term: "resinFavorite(s)",
    suggestion: 'Use generic "productFavorite(s)" via product-schema.ts',
  },
  {
    pattern: /\bresinOffer[s]?\b/,
    term: "resinOffer(s)",
    suggestion: 'Use generic "productOffer(s)" via product-schema.ts',
  },

  // FinderFinder-specific (finder apps table)
  {
    pattern: /\bfinderAppId\b/,
    term: "finderAppId",
    suggestion: 'Use productConfig.productIdColumn or generic "productId"',
  },
  {
    pattern: /\bfinderApps\b(?!\s*\/\/)/,
    term: "finderApps",
    suggestion:
      "Use generic 'products' from product-schema.ts, not the app-specific table name",
  },
];

/**
 * Direct imports from app-specific paths that should NOT appear in shared code.
 */
const APP_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  term: string;
  suggestion: string;
}> = [
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/finder-finder/,
    term: "import from apps/finder-finder",
    suggestion:
      "Shared code must not import from app directories. Use @finder/shared or @finder/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/filament-finder/,
    term: "import from apps/filament-finder",
    suggestion:
      "Shared code must not import from app directories. Use @finder/shared or @finder/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/machine-finder/,
    term: "import from apps/machine-finder",
    suggestion:
      "Shared code must not import from app directories. Use @finder/shared or @finder/config.",
  },
  {
    pattern: /from\s+['"](?:\.\.\/)*apps\/resin-finder/,
    term: "import from apps/resin-finder",
    suggestion:
      "Shared code must not import from app directories. Use @finder/shared or @finder/config.",
  },
];

/**
 * Product table imports that should use product-schema.ts instead.
 */
const SCHEMA_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  term: string;
  suggestion: string;
}> = [
  {
    pattern:
      /from\s+['"]@\/db\/schema['"]\s*.*\b(machines|filaments|resins|finderApps)\b/,
    term: "Direct product table import from @/db/schema",
    suggestion:
      'Import "products" from "@/db/product-schema" instead of directly importing product tables.',
  },
  {
    pattern:
      /import\s+\{[^}]*\b(machines|filaments|resins|finderApps)\b[^}]*\}\s+from/,
    term: "Named import of product table",
    suggestion:
      'Import "products" from "@/db/product-schema" for the generic product table reference.',
  },
];

/**
 * Lines that are whitelisted (allowed even with product-specific terms)
 */
const WHITELIST_PATTERNS = [
  // Comments (single-line, block, JSDoc)
  /^\s*\/\//,
  /^\s*\*/,
  /^\s*\/\*/,
  /\/\/.*$/,  // Inline comments at end of line

  // Type definitions in @finder/config (these define the interface)
  /ProductConfig/,
  /productIdColumn/,
  /typeField/,

  // String literals in product-config references (including destructured)
  /productConfig\./,
  /getProductConfig/,
  /const\s+\{.*\}\s*=\s*(?:getProductConfig|productConfig)/,

  // Test mocks and fixtures
  /mock/i,
  /fixture/i,
  /test.*data/i,

  // JSDoc examples
  /@example/,

  // Import of ProductConfig type itself
  /from\s+['"]@finder\/config['"]/,

  // Conditional feature flags (hasReviews, hasOffers, etc.)
  /has(Reviews|Offers|ProductFavorites|Manufacturers)/,

  // Product-schema imports (the correct pattern)
  /from\s+['"]@\/db\/product-schema['"]/,
];

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * Check if a file path is in the shared package
 */
function isSharedPackage(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return normalized.includes("packages/shared/");
}

/**
 * Check if a line is whitelisted
 */
function isWhitelisted(line: string): boolean {
  return WHITELIST_PATTERNS.some((pattern) => pattern.test(line));
}

/**
 * Scan content for product-specific contamination
 */
function scanContent(content: string): Violation[] {
  const violations: Violation[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Skip whitelisted lines
    if (isWhitelisted(line)) {
      continue;
    }

    // Check product-specific terms
    for (const { pattern, term, suggestion } of PRODUCT_SPECIFIC_TERMS) {
      if (pattern.test(line)) {
        violations.push({
          term,
          line: lineNum,
          lineContent: line.trim().slice(0, 120),
          reason: `Hardcoded product-specific term '${term}' found in shared code`,
          suggestion,
        });
      }
    }

    // Check app import patterns
    for (const { pattern, term, suggestion } of APP_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          term,
          line: lineNum,
          lineContent: line.trim().slice(0, 120),
          reason: `Direct import from app directory found in shared code`,
          suggestion,
        });
      }
    }

    // Check schema import patterns
    for (const { pattern, term, suggestion } of SCHEMA_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          term,
          line: lineNum,
          lineContent: line.trim().slice(0, 120),
          reason: `Direct product table import found in shared code`,
          suggestion,
        });
      }
    }
  }

  return violations;
}

/**
 * Format violations into a readable message
 */
function formatViolations(violations: Violation[]): string {
  const parts: string[] = [];

  parts.push(
    "=== Shared Package Guard: Product-Specific Contamination Detected ==="
  );
  parts.push("");
  parts.push(
    `Found ${violations.length} violation(s) in shared code that break product-key abstraction:`
  );
  parts.push("");

  // Group by type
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
  parts.push(
    '  1. Replace hardcoded product terms with ProductConfig references'
  );
  parts.push(
    '  2. Import "products" from "@/db/product-schema" instead of app-specific tables'
  );
  parts.push(
    "  3. Use @finder/config for type definitions, not app-specific types"
  );
  parts.push(
    '  4. See packages/config/src/types.ts for the ProductConfig interface'
  );

  return parts.join("\n");
}

/**
 * Main hook function
 */
export default function sharedPackageGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  // Only check files in packages/shared/
  if (!isSharedPackage(filePath)) {
    return { status: "pass" };
  }

  const content = input.content || "";
  if (!content) {
    return { status: "pass" };
  }

  // Scan for violations
  const violations = scanContent(content);

  if (violations.length === 0) {
    return { status: "pass" };
  }

  const message = formatViolations(violations);
  console.warn(`\n[shared-package-guard] ${message}\n`);

  // Block if there are direct app imports or schema violations (these are serious)
  const hasAppImports = violations.some((v) =>
    v.reason.includes("Direct import from app directory")
  );
  const hasSchemaViolations = violations.some((v) =>
    v.reason.includes("Direct product table import")
  );

  if (hasAppImports || hasSchemaViolations) {
    return {
      status: "block",
      message:
        message +
        "\n\nBLOCKED: Shared code must not import from app directories or use direct product table names.",
    };
  }

  // Warn for hardcoded terms (less severe, could be intentional)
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
