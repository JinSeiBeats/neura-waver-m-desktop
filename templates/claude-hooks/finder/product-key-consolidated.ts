/**
 * Product Key Consolidated Guard (Finder Ecosystem)
 *
 * Merged from shared-package-guard.ts + product-key-validator.ts.
 * Single hook that enforces ALL product-key abstraction rules:
 *
 * From shared-package-guard:
 *   - Hardcoded product entity terms (machineReview, filamentOffer, etc.)
 *   - Direct imports from app directories
 *   - Direct product table imports from @/db/schema
 *
 * From product-key-validator:
 *   - Hardcoded product string literals (PKV001-002)
 *   - Hardcoded route paths (PKV003)
 *   - Hardcoded permission strings (PKV004)
 *   - Hardcoded translation keys (PKV005)
 *   - Direct ID/type column access (PKV006-007)
 *   - SQL table name references (PKV008)
 *   - Wrong schema import (PKV009)
 *
 * Scope: packages/shared/ AND packages/config/
 * Severity: BLOCK on app imports, schema violations, PKV009; WARN on term detection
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
  filePath: string;
  content?: string;
}

interface Issue {
  type: "error" | "warning";
  code: string;
  line: number;
  lineContent: string;
  message: string;
  fix: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Correct patterns for reference in output */
const CORRECT_PATTERNS = {
  productTable: 'import { products } from "@/db/product-schema"',
  productConfig: 'import { getProductConfig } from "@/lib/product-config"',
  productType: 'import type { ProductConfig } from "@finder/config"',
  featureFlags:
    "productConfig.hasReviews, productConfig.hasOffers, productConfig.hasProductFavorites",
};

/** Files to skip entirely (allowed to have product-specific terms) */
const SKIP_FILE_PATTERNS = [
  /packages\/config\/src\/types\.ts$/,
  /product-schema\.ts$/,
  /product-config\.ts$/,
  /\.test\.(ts|tsx)$/,
  /\.spec\.(ts|tsx)$/,
  /__tests__\//,
  /__mocks__\//,
];

/** Lines to whitelist (skip validation) — merged from both hooks */
const WHITELIST_PATTERNS = [
  // Comments (single-line, block, JSDoc, inline)
  /^\s*\/\//,
  /^\s*\*/,
  /^\s*\/\*/,

  // JSDoc tags
  /@example/,
  /@param/,
  /@returns/,

  // Type definitions in @finder/config
  /from\s+['"]@finder\/config['"]/,
  /interface\s+ProductConfig/,
  /ProductConfig/,
  /productIdColumn/,
  /typeField/,

  // ProductConfig usage (correctly using abstraction)
  /productConfig\.\w+/,
  /getProductConfig\(/,
  /const\s+\{.*\}\s*=\s*(?:getProductConfig|productConfig)/,

  // Test mocks and fixtures
  /\.test\.|\.spec\.|__tests__|mock|fixture|__mocks__/i,

  // Conditional feature flag checks
  /if\s*\(.*productConfig\.has/,
  /has(Reviews|Offers|ProductFavorites|Manufacturers)/,

  // Product-schema imports (the correct pattern)
  /from\s+['"]@\/db\/product-schema['"]/,

  // Type assertions and generic types
  /as\s+Product\b/,
  /:\s+Product(?:\[\]|<)/,
];

// ============================================================================
// Pattern Definitions
// ============================================================================

/**
 * Hardcoded product entity terms (from shared-package-guard).
 * These are word-boundary matches for product-specific identifiers.
 */
const ENTITY_TERM_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  // Machine-specific
  { pattern: /\bmachineReview[s]?\b/, code: "SPG001", message: "Hardcoded 'machineReview(s)' in shared code", fix: 'Use generic "productReview(s)" via product-schema.ts' },
  { pattern: /\bmachineFavorite[s]?\b/, code: "SPG002", message: "Hardcoded 'machineFavorite(s)' in shared code", fix: 'Use generic "productFavorite(s)" via product-schema.ts' },
  { pattern: /\bmachineOffer[s]?\b/, code: "SPG003", message: "Hardcoded 'machineOffer(s)' in shared code", fix: 'Use generic "productOffer(s)" via product-schema.ts' },
  // Filament-specific
  { pattern: /\bfilamentReview[s]?\b/, code: "SPG004", message: "Hardcoded 'filamentReview(s)' in shared code", fix: 'Use generic "productReview(s)" via product-schema.ts' },
  { pattern: /\bfilamentFavorite[s]?\b/, code: "SPG005", message: "Hardcoded 'filamentFavorite(s)' in shared code", fix: 'Use generic "productFavorite(s)" via product-schema.ts' },
  { pattern: /\bfilamentOffer[s]?\b/, code: "SPG006", message: "Hardcoded 'filamentOffer(s)' in shared code", fix: 'Use generic "productOffer(s)" via product-schema.ts' },
  // Resin-specific
  { pattern: /\bresinReview[s]?\b/, code: "SPG007", message: "Hardcoded 'resinReview(s)' in shared code", fix: 'Use generic "productReview(s)" via product-schema.ts' },
  { pattern: /\bresinFavorite[s]?\b/, code: "SPG008", message: "Hardcoded 'resinFavorite(s)' in shared code", fix: 'Use generic "productFavorite(s)" via product-schema.ts' },
  { pattern: /\bresinOffer[s]?\b/, code: "SPG009", message: "Hardcoded 'resinOffer(s)' in shared code", fix: 'Use generic "productOffer(s)" via product-schema.ts' },
  // FinderApp-specific
  { pattern: /\bfinderApps\b(?!\s*\/\/)/, code: "SPG010", message: "Hardcoded 'finderApps' table name in shared code", fix: 'Use generic "products" from product-schema.ts' },
];

/**
 * Product-key abstraction patterns (from product-key-validator).
 * Detects missing ProductConfig usage where product references exist.
 */
const ABSTRACTION_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  // String literals
  { pattern: /['"](?:machines|filaments|resins|finderApps)['"]/, code: "PKV001", message: "Hardcoded product plural string", fix: "const { plural } = getProductConfig();" },
  { pattern: /['"](?:machine|filament|resin|finderApp)['"]/, code: "PKV002", message: "Hardcoded product singular string", fix: "const { singular } = getProductConfig();" },
  // Route paths
  { pattern: /['"]\/(?:machines|filaments|resins|finder-apps)(?:\/|['"])/, code: "PKV003", message: "Hardcoded product route path", fix: "const { productRoute } = getProductConfig();" },
  // Permission strings
  { pattern: /['"]management\.(?:machines|filaments|resins|finderApps)['"]/, code: "PKV004", message: "Hardcoded management permission", fix: "const { managementPermission } = getProductConfig();" },
  // Translation keys
  { pattern: /['"](?:machine_detail|filament_detail|resin_detail|finder_detail)['"]/, code: "PKV005", message: "Hardcoded detail page translation key", fix: "const { detailPageKey } = getProductConfig();" },
  // Direct ID column access (covers machineId, filamentId, resinId, finderAppId)
  { pattern: /\.(machineId|filamentId|resinId|finderAppId)\b/, code: "PKV006", message: "Direct product ID column access", fix: 'Access via "products" table from product-schema.ts' },
  // Direct type field access (covers machineType, materialType, resinType)
  { pattern: /\.(machineType|materialType|resinType|category)\b(?!.*productConfig)/, code: "PKV007", message: "Direct type field access", fix: "const { typeField } = getProductConfig();" },
  // SQL table names
  { pattern: /(?:from|join|into|update|table)\s+['"]?(?:machines|filaments|resins|finder_apps)['"]?\b/i, code: "PKV008", message: "Hardcoded table name in SQL/query", fix: 'import { products } from "@/db/product-schema"' },
];

/**
 * App directory import patterns (from shared-package-guard).
 * These are BLOCK-level violations.
 */
const APP_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /from\s+['"](?:\.\.\/)*apps\/finder-finder/, code: "SPG011", message: "Direct import from apps/finder-finder", fix: "Use @finder/shared or @finder/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/filament-finder/, code: "SPG012", message: "Direct import from apps/filament-finder", fix: "Use @finder/shared or @finder/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/machine-finder/, code: "SPG013", message: "Direct import from apps/machine-finder", fix: "Use @finder/shared or @finder/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/resin-finder/, code: "SPG014", message: "Direct import from apps/resin-finder", fix: "Use @finder/shared or @finder/config instead." },
];

/**
 * Schema import patterns (from shared-package-guard).
 * These are BLOCK-level violations.
 */
const SCHEMA_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /from\s+['"]@\/db\/schema['"]\s*.*\b(machines|filaments|resins|finderApps)\b/, code: "SPG015", message: "Direct product table import from @/db/schema", fix: 'Import "products" from "@/db/product-schema" instead.' },
  { pattern: /import\s+\{[^}]*\b(machines|filaments|resins|finderApps)\b[^}]*\}\s+from/, code: "SPG016", message: "Named import of product table", fix: 'Import "products" from "@/db/product-schema" for the generic reference.' },
];

// ============================================================================
// Hook Implementation
// ============================================================================

function isInScope(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("packages/shared/") ||
    normalized.includes("packages/config/")
  );
}

function shouldSkipFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return SKIP_FILE_PATTERNS.some((p) => p.test(normalized));
}

function isWhitelisted(line: string): boolean {
  return WHITELIST_PATTERNS.some((p) => p.test(line));
}

function scanContent(content: string): Issue[] {
  const issues: Issue[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    if (isWhitelisted(line)) continue;

    // Check entity term patterns (from shared-package-guard)
    for (const { pattern, code, message, fix } of ENTITY_TERM_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ type: "warning", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
      }
    }

    // Check abstraction patterns (from product-key-validator)
    for (const { pattern, code, message, fix } of ABSTRACTION_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ type: "warning", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
      }
    }

    // Check app import patterns (BLOCK-level)
    for (const { pattern, code, message, fix } of APP_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ type: "error", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
      }
    }

    // Check schema import patterns (BLOCK-level)
    for (const { pattern, code, message, fix } of SCHEMA_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ type: "error", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
      }
    }
  }

  // PKV009: Check for wrong schema import pattern
  const usesProductRef = /\bproducts\b/.test(content) || /productReview|productOffer|productFavorite/.test(content);
  const importsProductSchema = /from\s+['"]@\/db\/product-schema['"]/.test(content);
  const importsDirect = /from\s+['"]@\/db\/schema['"]/.test(content);

  if (usesProductRef && !importsProductSchema && importsDirect) {
    issues.push({
      type: "error",
      code: "PKV009",
      line: 1,
      lineContent: "",
      message: 'File imports from "@/db/schema" but uses product references. Use "@/db/product-schema" instead.',
      fix: 'Change: import { products } from "@/db/product-schema"',
    });
  }

  return issues;
}

function formatIssues(issues: Issue[], filePath: string): string {
  const parts: string[] = [];
  const fileName = path.basename(filePath);

  parts.push(`=== Product Key Guard: ${fileName} ===`);
  parts.push("");

  const errors = issues.filter((i) => i.type === "error");
  const warnings = issues.filter((i) => i.type === "warning");

  if (errors.length > 0) {
    parts.push(`Errors (${errors.length}) — will BLOCK:`);
    for (const issue of errors) {
      parts.push(`  [${issue.code}] Line ${issue.line}: ${issue.message}`);
      if (issue.lineContent) parts.push(`    > ${issue.lineContent}`);
      parts.push(`    Fix: ${issue.fix}`);
    }
    parts.push("");
  }

  if (warnings.length > 0) {
    parts.push(`Warnings (${warnings.length}):`);
    for (const issue of warnings.slice(0, 25)) {
      parts.push(`  [${issue.code}] Line ${issue.line}: ${issue.message}`);
      if (issue.lineContent) parts.push(`    > ${issue.lineContent}`);
      parts.push(`    Fix: ${issue.fix}`);
    }
    if (warnings.length > 25) {
      parts.push(`  ... and ${warnings.length - 25} more`);
    }
    parts.push("");
  }

  parts.push("Correct Patterns:");
  parts.push(`  Product table:  ${CORRECT_PATTERNS.productTable}`);
  parts.push(`  Product config: ${CORRECT_PATTERNS.productConfig}`);
  parts.push(`  Product type:   ${CORRECT_PATTERNS.productType}`);
  parts.push(`  Feature flags:  ${CORRECT_PATTERNS.featureFlags}`);

  return parts.join("\n");
}

export default function productKeyConsolidated(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isInScope(filePath)) return { status: "pass" };
  if (shouldSkipFile(filePath)) return { status: "pass" };

  const content = input.content || "";
  if (!content) return { status: "pass" };

  const issues = scanContent(content);
  if (issues.length === 0) return { status: "pass" };

  const message = formatIssues(issues, filePath);
  const hasErrors = issues.some((i) => i.type === "error");

  if (hasErrors) {
    console.error(`\n[product-key-guard] ${message}\n`);
    return { status: "block", message: message + "\n\nBLOCKED: Product-key abstraction violations must be fixed." };
  }

  console.warn(`\n[product-key-guard] ${message}\n`);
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
      const result = productKeyConsolidated(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[product-key-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
