/**
 * Product Key Validator (Finder Ecosystem)
 *
 * Validates that shared code follows the product-key abstraction pattern.
 * Scans files in packages/shared/ for:
 *
 * - Hardcoded product terms that should use ProductConfig
 * - Incorrect import patterns (direct product table imports)
 * - Missing ProductConfig usage where product references exist
 *
 * Suggests correct imports and patterns when violations are found.
 *
 * Whitelist:
 * - Type definitions in @finder/config
 * - Comments and JSDoc
 * - Test mocks and fixtures
 * - product-config.ts itself (it defines the mapping)
 */

import * as path from "path";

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

interface ValidationIssue {
  type: "error" | "warning" | "suggestion";
  line: number;
  code: string;
  message: string;
  fix: string;
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * The correct way to reference products in shared code
 */
const CORRECT_PATTERNS = {
  productTable: {
    correct: 'import { products } from "@/db/product-schema"',
    incorrect: [
      'import { machines } from "@/db/schema"',
      'import { filaments } from "@/db/schema"',
      'import { resins } from "@/db/schema"',
      'import { finderApps } from "@/db/schema"',
    ],
  },
  productConfig: {
    correct: 'import { getProductConfig } from "@/lib/product-config"',
    notes: "Use productConfig.singular, productConfig.plural, etc.",
  },
  productType: {
    correct: 'import type { ProductConfig } from "@finder/config"',
    notes:
      "For type-level references to the product config shape, use the shared package type.",
  },
  featureFlags: {
    correct:
      "productConfig.hasReviews, productConfig.hasOffers, productConfig.hasProductFavorites",
    notes:
      "Always check feature flags before accessing reviews/offers/favorites tables.",
  },
};

/**
 * Patterns that indicate ProductConfig SHOULD be used but ISN'T
 */
const MISSING_ABSTRACTION_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  // String literals that should use productConfig
  {
    pattern: /['"](?:machines|filaments|resins|finderApps)['"]/,
    code: "PKV001",
    message:
      "Hardcoded product plural string. Use productConfig.plural instead.",
    fix: 'const { plural } = getProductConfig(); // then use `plural` variable',
  },
  {
    pattern: /['"](?:machine|filament|resin|finderApp)['"]/,
    code: "PKV002",
    message:
      "Hardcoded product singular string. Use productConfig.singular instead.",
    fix: 'const { singular } = getProductConfig(); // then use `singular` variable',
  },

  // Route paths that should use productConfig
  {
    pattern:
      /['"]\/(?:machines|filaments|resins|finder-apps)(?:\/|['"])/,
    code: "PKV003",
    message:
      "Hardcoded product route path. Use productConfig.productRoute instead.",
    fix: "const { productRoute } = getProductConfig();",
  },

  // Permission strings that should use productConfig
  {
    pattern:
      /['"]management\.(?:machines|filaments|resins|finderApps)['"]/,
    code: "PKV004",
    message:
      "Hardcoded management permission. Use productConfig.managementPermission instead.",
    fix: "const { managementPermission } = getProductConfig();",
  },

  // Translation keys that should use productConfig
  {
    pattern:
      /['"](?:machine_detail|filament_detail|resin_detail|finder_detail)['"]/,
    code: "PKV005",
    message:
      "Hardcoded detail page translation key. Use productConfig.detailPageKey instead.",
    fix: "const { detailPageKey } = getProductConfig();",
  },

  // Direct product ID column references
  {
    pattern: /\.(machineId|filamentId|resinId|finderAppId)\b/,
    code: "PKV006",
    message:
      "Direct product ID column access. Use the generic column name from product-schema.ts.",
    fix: 'Access via the "products" table exported from product-schema.ts',
  },

  // Direct type field references
  {
    pattern:
      /\.(machineType|materialType|resinType|category)\b(?!.*productConfig)/,
    code: "PKV007",
    message:
      "Direct type field access. Use productConfig.typeField for dynamic references.",
    fix: "const { typeField } = getProductConfig();",
  },

  // Direct table name references in SQL/queries
  {
    pattern:
      /(?:from|join|into|update|table)\s+['"]?(?:machines|filaments|resins|finder_apps)['"]?\b/i,
    code: "PKV008",
    message:
      "Hardcoded table name in SQL/query. Use the products table from product-schema.ts.",
    fix: 'import { products } from "@/db/product-schema"; // use `products` in queries',
  },
];

/**
 * Lines to whitelist (skip validation)
 */
const WHITELIST_LINE_PATTERNS = [
  // Comments
  /^\s*\/\//,
  /^\s*\*/,
  /^\s*\/\*/,

  // JSDoc
  /@example/,
  /@param/,
  /@returns/,

  // Type imports from @finder/config
  /from\s+['"]@finder\/config['"]/,

  // ProductConfig interface definition
  /interface\s+ProductConfig/,

  // productConfig references (correctly using abstraction)
  /productConfig\.\w+/,
  /getProductConfig\(/,
  // Destructured productConfig
  /const\s+\{.*\}\s*=\s*(?:getProductConfig|productConfig)/,

  // Test files and mocks
  /\.test\.|\.spec\.|__tests__|mock|fixture|__mocks__/i,

  // Conditional feature flag checks
  /if\s*\(.*productConfig\.has/,

  // Import of product-schema (this IS the correct pattern)
  /from\s+['"]@\/db\/product-schema['"]/,

  // Type assertions and generic types
  /as\s+Product\b/,
  /:\s+Product(?:\[\]|<)/,
];

/**
 * Files to skip entirely (these are allowed to have product-specific terms)
 */
const SKIP_FILE_PATTERNS = [
  // ProductConfig type definition itself
  /packages\/config\/src\/types\.ts$/,

  // Product-schema files (these define the abstraction bridge)
  /product-schema\.ts$/,

  // Product-config files (these define the mapping)
  /product-config\.ts$/,

  // Test files
  /\.test\.(ts|tsx)$/,
  /\.spec\.(ts|tsx)$/,
  /__tests__\//,
  /__mocks__\//,
];

// ============================================================================
// Hook Implementation
// ============================================================================

/**
 * Check if file is in the shared package scope
 */
function isSharedScope(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("packages/shared/") ||
    normalized.includes("packages/config/")
  );
}

/**
 * Check if file should be skipped entirely
 */
function shouldSkipFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return SKIP_FILE_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Check if a line is whitelisted
 */
function isLineWhitelisted(line: string): boolean {
  return WHITELIST_LINE_PATTERNS.some((pattern) => pattern.test(line));
}

/**
 * Validate content for product-key abstraction compliance
 */
function validateContent(
  content: string,
  filePath: string
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Skip whitelisted lines
    if (isLineWhitelisted(line)) {
      continue;
    }

    // Check all missing abstraction patterns
    for (const { pattern, code, message, fix } of MISSING_ABSTRACTION_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({
          type: "warning",
          line: lineNum,
          code,
          message,
          fix,
        });
      }
    }
  }

  // Check for files that use product tables but don't import product-schema
  const usesProductRef =
    /\bproducts\b/.test(content) ||
    /productReview|productOffer|productFavorite/.test(content);
  const importsProductSchema =
    /from\s+['"]@\/db\/product-schema['"]/.test(content);

  if (usesProductRef && !importsProductSchema) {
    // Check if it imports from @/db/schema directly instead
    const importsDirect = /from\s+['"]@\/db\/schema['"]/.test(content);
    if (importsDirect) {
      issues.push({
        type: "error",
        line: 1,
        code: "PKV009",
        message:
          'File imports from "@/db/schema" but uses product references. Use "@/db/product-schema" instead.',
        fix: 'Change: import { products } from "@/db/product-schema"',
      });
    }
  }

  return issues;
}

/**
 * Format issues into a readable message
 */
function formatIssues(issues: ValidationIssue[], filePath: string): string {
  const parts: string[] = [];
  const fileName = path.basename(filePath);

  parts.push(`=== Product Key Validator: ${fileName} ===`);
  parts.push("");

  const errors = issues.filter((i) => i.type === "error");
  const warnings = issues.filter((i) => i.type === "warning");
  const suggestions = issues.filter((i) => i.type === "suggestion");

  if (errors.length > 0) {
    parts.push(`Errors (${errors.length}):`);
    for (const issue of errors) {
      parts.push(`  [${issue.code}] Line ${issue.line}: ${issue.message}`);
      parts.push(`    Fix: ${issue.fix}`);
    }
    parts.push("");
  }

  if (warnings.length > 0) {
    parts.push(`Warnings (${warnings.length}):`);
    for (const issue of warnings.slice(0, 25)) {
      parts.push(`  [${issue.code}] Line ${issue.line}: ${issue.message}`);
      parts.push(`    Fix: ${issue.fix}`);
    }
    if (warnings.length > 25) {
      parts.push(`  ... and ${warnings.length - 25} more warnings`);
    }
    parts.push("");
  }

  if (suggestions.length > 0) {
    parts.push(`Suggestions (${suggestions.length}):`);
    for (const issue of suggestions) {
      parts.push(`  [${issue.code}] ${issue.message}`);
    }
    parts.push("");
  }

  parts.push("Correct Patterns:");
  parts.push(`  Product table:  ${CORRECT_PATTERNS.productTable.correct}`);
  parts.push(`  Product config: ${CORRECT_PATTERNS.productConfig.correct}`);
  parts.push(`  Product type:   ${CORRECT_PATTERNS.productType.correct}`);
  parts.push(`  Feature flags:  ${CORRECT_PATTERNS.featureFlags.correct}`);

  return parts.join("\n");
}

/**
 * Main hook function
 */
export default function productKeyValidator(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  // Only validate files in shared scope
  if (!isSharedScope(filePath)) {
    return { status: "pass" };
  }

  // Skip files that are allowed to have product-specific terms
  if (shouldSkipFile(filePath)) {
    return { status: "pass" };
  }

  const content = input.content || "";
  if (!content) {
    return { status: "pass" };
  }

  // Validate content
  const issues = validateContent(content, filePath);

  if (issues.length === 0) {
    return { status: "pass" };
  }

  const message = formatIssues(issues, filePath);
  console.warn(`\n[product-key-validator] ${message}\n`);

  // Block on errors, warn on warnings
  const hasErrors = issues.some((i) => i.type === "error");
  if (hasErrors) {
    return {
      status: "block",
      message: message + "\n\nBLOCKED: Product-key abstraction violations must be fixed.",
    };
  }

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
      const result = productKeyValidator(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[product-key-validator] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
