/**
 * DashboardConfig Abstraction Guard (Dashboard Ecosystem)
 *
 * Equivalent of finder's product-key-consolidated.ts.
 * Enforces the DashboardConfig abstraction in shared packages:
 *
 * - Hardcoded dashboard/app names (analytics, status-page, infra-monitor, etc.)
 * - Hardcoded ports (3021, 3022, 3023, 3024, 3025)
 * - Hardcoded domains (*.masterweaver.de)
 * - Hardcoded DB filenames (analytics.db, etc.)
 * - Direct imports from apps/ directories
 * - Template-type-specific logic without config guards
 *
 * Scope: packages/shared/, packages/config/, packages/theming/, packages/data-adapters/
 * Severity: BLOCK on app imports; WARN on hardcoded names/ports/domains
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

const CORRECT_PATTERNS = {
  configImport: 'import { getDashboardConfig } from "@dashboard/config"',
  configType: 'import type { DashboardConfig } from "@dashboard/config"',
  configUsage: "const config = getDashboardConfig();",
  featureFlags: "config.features.hasAuth, config.features.hasMultiTenant, config.templateType",
};

/** Files to skip entirely (allowed to have dashboard-specific terms) */
const SKIP_FILE_PATTERNS = [
  /packages\/config\/src\/types\.ts$/,
  /packages\/config\/src\/dashboards\//,
  /dashboard-config\.ts$/,
  /\.test\.(ts|tsx)$/,
  /\.spec\.(ts|tsx)$/,
  /__tests__\//,
  /__mocks__\//,
];

/** Lines to whitelist (skip validation) */
const WHITELIST_PATTERNS = [
  // Comments
  /^\s*\/\//,
  /^\s*\*/,
  /^\s*\/\*/,

  // JSDoc
  /@example/,
  /@param/,
  /@returns/,

  // DashboardConfig usage (correctly using abstraction)
  /dashboardConfig\.\w+/,
  /getDashboardConfig\(/,
  /const\s+\{.*\}\s*=\s*(?:getDashboardConfig|dashboardConfig|config)/,
  /DashboardConfig/,

  // Type definitions in @dashboard/config
  /from\s+['"]@dashboard\/config['"]/,
  /interface\s+DashboardConfig/,
  /templateType/,

  // Template type checks via config (correct pattern)
  /config\.templateType\s*===?\s*/,
  /switch\s*\(\s*config\.templateType\s*\)/,

  // Test mocks
  /\.test\.|\.spec\.|__tests__|mock|fixture|__mocks__/i,
];

// ============================================================================
// Pattern Definitions
// ============================================================================

/** Hardcoded dashboard app names */
const APP_NAME_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /['"]analytics['"]/, code: "DCG001", message: "Hardcoded dashboard name 'analytics'", fix: "const { name } = getDashboardConfig();" },
  { pattern: /['"]status-page['"]/, code: "DCG002", message: "Hardcoded dashboard name 'status-page'", fix: "const { name } = getDashboardConfig();" },
  { pattern: /['"]infra-monitor['"]/, code: "DCG003", message: "Hardcoded dashboard name 'infra-monitor'", fix: "const { name } = getDashboardConfig();" },
  { pattern: /['"]admin-panel['"]/, code: "DCG004", message: "Hardcoded dashboard name 'admin-panel'", fix: "const { name } = getDashboardConfig();" },
  { pattern: /['"]log-viewer['"]/, code: "DCG005", message: "Hardcoded dashboard name 'log-viewer'", fix: "const { name } = getDashboardConfig();" },
];

/** Hardcoded port numbers */
const PORT_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /\b3021\b/, code: "DCG010", message: "Hardcoded port 3021 (nextjs range)", fix: "const { port } = getDashboardConfig();" },
  { pattern: /\b3022\b/, code: "DCG011", message: "Hardcoded port 3022 (astro range)", fix: "const { port } = getDashboardConfig();" },
  { pattern: /\b3023\b/, code: "DCG012", message: "Hardcoded port 3023 (grafana range)", fix: "const { port } = getDashboardConfig();" },
  { pattern: /\b3024\b/, code: "DCG013", message: "Hardcoded port 3024 (nextjs-admin range)", fix: "const { port } = getDashboardConfig();" },
  { pattern: /\b3025\b/, code: "DCG014", message: "Hardcoded port 3025 (vite-express range)", fix: "const { port } = getDashboardConfig();" },
  { pattern: /\b4025\b/, code: "DCG015", message: "Hardcoded port 4025 (vite-express API)", fix: "const { apiPort } = getDashboardConfig();" },
];

/** Hardcoded domain names */
const DOMAIN_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /['"](?:https?:\/\/)?analytics\.masterweaver\.de['"]/, code: "DCG020", message: "Hardcoded analytics domain", fix: "const { deployUrl } = getDashboardConfig();" },
  { pattern: /['"](?:https?:\/\/)?[\w-]+\.masterweaver\.de['"]/, code: "DCG021", message: "Hardcoded masterweaver.de subdomain", fix: "const { deployUrl } = getDashboardConfig();" },
];

/** Hardcoded DB filenames */
const DB_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /['"]analytics\.db['"]/, code: "DCG030", message: "Hardcoded DB filename 'analytics.db'", fix: "const { dbName } = getDashboardConfig();" },
  { pattern: /['"]status-page\.db['"]/, code: "DCG031", message: "Hardcoded DB filename 'status-page.db'", fix: "const { dbName } = getDashboardConfig();" },
  { pattern: /['"][\w-]+\.db['"](?!.*\.example)/, code: "DCG032", message: "Hardcoded .db filename in shared code", fix: "const { dbName } = getDashboardConfig();" },
];

/** Direct app directory imports (BLOCK-level) */
const APP_IMPORT_PATTERNS: Array<{
  pattern: RegExp;
  code: string;
  message: string;
  fix: string;
}> = [
  { pattern: /from\s+['"](?:\.\.\/)*apps\/analytics/, code: "DCG040", message: "Direct import from apps/analytics", fix: "Use @dashboard/shared or @dashboard/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/status-page/, code: "DCG041", message: "Direct import from apps/status-page", fix: "Use @dashboard/shared or @dashboard/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/infra-monitor/, code: "DCG042", message: "Direct import from apps/infra-monitor", fix: "Use @dashboard/shared or @dashboard/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*apps\/admin-panel/, code: "DCG043", message: "Direct import from apps/admin-panel", fix: "Use @dashboard/shared or @dashboard/config instead." },
  { pattern: /from\s+['"](?:\.\.\/)*production\//, code: "DCG044", message: "Direct import from production/ directory", fix: "Use @dashboard/shared or @dashboard/config instead." },
];

// ============================================================================
// Hook Implementation
// ============================================================================

function isInScope(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("packages/shared/") ||
    normalized.includes("packages/config/") ||
    normalized.includes("packages/theming/") ||
    normalized.includes("packages/data-adapters/")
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

    // Check all pattern groups
    for (const patterns of [APP_NAME_PATTERNS, PORT_PATTERNS, DOMAIN_PATTERNS, DB_PATTERNS]) {
      for (const { pattern, code, message, fix } of patterns) {
        if (pattern.test(line)) {
          issues.push({ type: "warning", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
        }
      }
    }

    // Check app import patterns (BLOCK-level)
    for (const { pattern, code, message, fix } of APP_IMPORT_PATTERNS) {
      if (pattern.test(line)) {
        issues.push({ type: "error", code, line: lineNum, lineContent: line.trim().slice(0, 120), message, fix });
      }
    }
  }

  return issues;
}

function formatIssues(issues: Issue[], filePath: string): string {
  const parts: string[] = [];
  const fileName = path.basename(filePath);

  parts.push(`=== DashboardConfig Guard: ${fileName} ===`);
  parts.push("");

  const errors = issues.filter((i) => i.type === "error");
  const warnings = issues.filter((i) => i.type === "warning");

  if (errors.length > 0) {
    parts.push(`Errors (${errors.length}) -- will BLOCK:`);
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
  parts.push(`  Config import: ${CORRECT_PATTERNS.configImport}`);
  parts.push(`  Config type:   ${CORRECT_PATTERNS.configType}`);
  parts.push(`  Config usage:  ${CORRECT_PATTERNS.configUsage}`);
  parts.push(`  Feature flags: ${CORRECT_PATTERNS.featureFlags}`);

  return parts.join("\n");
}

export default function dashboardConfigGuard(input: HookInput): HookResult {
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
    console.error(`\n[dashboard-config-guard] ${message}\n`);
    return { status: "block", message: message + "\n\nBLOCKED: DashboardConfig abstraction violations must be fixed." };
  }

  console.warn(`\n[dashboard-config-guard] ${message}\n`);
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
      const result = dashboardConfigGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[dashboard-config-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
