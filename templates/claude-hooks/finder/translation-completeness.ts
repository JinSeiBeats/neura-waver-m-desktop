/**
 * Translation Completeness Guard (Finder Ecosystem)
 *
 * Ensures translation consistency across the 10 locales:
 * - When new translation keys are added, checks if they exist in all locales
 * - When shared translation keys are modified, verifies consistency
 * - Warns about hardcoded strings in components that should be translated
 *
 * Locales: cs, de, en, es, fr, it, nl, pl, pt, sv
 * Only de and en are routed (appear in URLs), but all 10 are supported.
 */

import * as fs from "fs";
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
  /** Working directory */
  cwd?: string;
}

interface TranslationIssue {
  type: "missing-locale" | "hardcoded-string" | "key-mismatch" | "new-key";
  locale?: string;
  key?: string;
  message: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** All supported locales */
const ALL_LOCALES = [
  "cs",
  "de",
  "en",
  "es",
  "fr",
  "it",
  "nl",
  "pl",
  "pt",
  "sv",
] as const;

/** Routed locales (appear in URL paths) */
const ROUTED_LOCALES = ["de", "en"] as const;

/** Finder apps */
const FINDER_APPS = [
  "finder-finder",
  "filament-finder",
  "machine-finder",
  "resin-finder",
] as const;

/**
 * Patterns that indicate hardcoded user-facing strings in components.
 * These strings should likely use translation functions instead.
 */
const HARDCODED_STRING_PATTERNS: Array<{
  pattern: RegExp;
  message: string;
}> = [
  // JSX text content (plain text between tags)
  {
    pattern: />([A-Z][a-z]+(?:\s+[a-z]+){2,})</,
    message:
      "Possible hardcoded English sentence in JSX. Consider using t() or useTranslations().",
  },

  // Button/label text
  {
    pattern:
      /(?:label|title|placeholder|alt|aria-label)\s*=\s*["']([A-Z][a-zA-Z\s]{5,})["']/,
    message:
      "Hardcoded attribute text. Use translation key: t('key') instead of a literal string.",
  },

  // Error messages
  {
    pattern: /(?:message|error|toast)\s*[:=]\s*["']([A-Z][a-zA-Z\s]{10,})["']/,
    message:
      "Hardcoded error/message text. Use t() for user-facing messages.",
  },

  // Alert/confirm dialogs
  {
    pattern: /(?:alert|confirm|prompt)\s*\(\s*["']([^"']{10,})["']/,
    message:
      "Hardcoded dialog text. Use translation function for user-facing dialogs.",
  },
];

/**
 * Files where hardcoded strings are acceptable (no translation needed)
 */
const HARDCODED_STRING_WHITELIST = [
  // Config files
  /product-config\.ts$/,
  /\.config\.(ts|js|mjs)$/,

  // Database files
  /\/db\//,
  /\/drizzle\//,
  /schema\.ts$/,

  // Server actions (internal messages)
  /\/actions\//,

  // Test files
  /\.test\.(ts|tsx)$/,
  /\.spec\.(ts|tsx)$/,
  /__tests__\//,

  // Type definitions
  /\.d\.ts$/,

  // API routes (typically JSON responses)
  /\/api\//,

  // Utilities
  /\/lib\//,
  /\/utils\//,
];

// ============================================================================
// Detection Logic
// ============================================================================

/**
 * Check if a file is a translation/messages file
 */
function isTranslationFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("/messages/") &&
    (normalized.endsWith(".json") || normalized.endsWith(".ts"))
  );
}

/**
 * Check if a file is a component file that should use translations
 */
function isComponentFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    (normalized.endsWith(".tsx") || normalized.endsWith(".jsx")) &&
    (normalized.includes("/components/") ||
      normalized.includes("/app/")) &&
    !HARDCODED_STRING_WHITELIST.some((pattern) => pattern.test(normalized))
  );
}

/**
 * Detect which app a file belongs to
 */
function detectApp(filePath: string): string | null {
  const normalized = filePath.replace(/\\/g, "/");
  for (const app of FINDER_APPS) {
    if (normalized.includes(`apps/${app}/`)) {
      return app;
    }
  }
  if (normalized.includes("packages/shared/")) {
    return "shared";
  }
  return null;
}

/**
 * Extract the locale from a translation file path
 */
function extractLocale(filePath: string): string | null {
  const normalized = filePath.replace(/\\/g, "/");

  // Pattern: messages/en.json or messages/en/common.json
  const localeMatch = normalized.match(
    /\/messages\/([a-z]{2})(?:\.json|\/)/
  );
  return localeMatch ? localeMatch[1] : null;
}

/**
 * Extract translation keys from JSON content
 */
function extractTranslationKeys(
  content: string,
  prefix: string = ""
): string[] {
  const keys: string[] = [];

  try {
    const parsed = JSON.parse(content);

    function walk(obj: Record<string, unknown>, currentPrefix: string): void {
      for (const [key, value] of Object.entries(obj)) {
        const fullKey = currentPrefix ? `${currentPrefix}.${key}` : key;
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          walk(value as Record<string, unknown>, fullKey);
        } else {
          keys.push(fullKey);
        }
      }
    }

    walk(parsed, prefix);
  } catch (err) {
    // Not valid JSON — warn but don't block
    process.stderr.write(`[translation-completeness] Warning: Failed to parse translation JSON: ${err}\n`);
  }

  return keys;
}

/**
 * Check for missing locales when a translation file is being written
 */
function checkMissingLocales(
  filePath: string,
  content: string,
  cwd: string
): TranslationIssue[] {
  const issues: TranslationIssue[] = [];
  const locale = extractLocale(filePath);
  const app = detectApp(filePath);

  if (!locale || !app) return issues;

  // Determine the messages directory
  const normalized = filePath.replace(/\\/g, "/");
  const messagesDir = normalized.substring(
    0,
    normalized.indexOf("/messages/") + "/messages/".length
  );

  // Extract keys from the content being written
  const newKeys = extractTranslationKeys(content);
  if (newKeys.length === 0) return issues;

  // Check each other locale for the same keys
  for (const otherLocale of ALL_LOCALES) {
    if (otherLocale === locale) continue;

    // Determine the corresponding file for the other locale
    const otherFilePath = normalized.replace(
      `/messages/${locale}`,
      `/messages/${otherLocale}`
    );

    // Convert to OS path for file reading
    const osPath = path.resolve(cwd, otherFilePath);

    if (!fs.existsSync(osPath)) {
      issues.push({
        type: "missing-locale",
        locale: otherLocale,
        message: `Translation file for locale '${otherLocale}' does not exist: ${otherFilePath}`,
      });
      continue;
    }

    try {
      const otherContent = fs.readFileSync(osPath, "utf-8");
      const otherKeys = extractTranslationKeys(otherContent);

      // Find keys in the new content that are missing from the other locale
      const missingKeys = newKeys.filter((k) => !otherKeys.includes(k));

      if (missingKeys.length > 0) {
        issues.push({
          type: "missing-locale",
          locale: otherLocale,
          key: missingKeys.slice(0, 5).join(", "),
          message:
            `${missingKeys.length} key(s) missing in '${otherLocale}' locale: ` +
            missingKeys.slice(0, 5).join(", ") +
            (missingKeys.length > 5
              ? ` ... and ${missingKeys.length - 5} more`
              : ""),
        });
      }
    } catch {
      // Could not read other locale file
    }
  }

  return issues;
}

/**
 * Check for hardcoded user-facing strings in component files
 */
function checkHardcodedStrings(
  content: string,
  filePath: string
): TranslationIssue[] {
  const issues: TranslationIssue[] = [];

  // Skip if not a component file
  if (!isComponentFile(filePath)) return issues;

  // Check if the file imports a translation function
  const usesTranslation =
    /useTranslations|getTranslations|useFormatter|\bt\s*\(/.test(content);

  // If the file already uses translations, only warn about specific patterns
  // If it doesn't use translations at all but has user-facing text, that's more concerning
  for (const { pattern, message } of HARDCODED_STRING_PATTERNS) {
    const matches = content.match(pattern);
    if (matches) {
      issues.push({
        type: "hardcoded-string",
        message: usesTranslation
          ? `${message} (file uses translations but some strings may be missed)`
          : `${message} (file does not import any translation function)`,
      });
    }
  }

  return issues;
}

/**
 * Format issues into a readable message
 */
function formatIssues(
  issues: TranslationIssue[],
  filePath: string
): string {
  const parts: string[] = [];
  const fileName = path.basename(filePath);

  parts.push(`=== Translation Completeness Guard: ${fileName} ===`);
  parts.push("");

  // Group by type
  const missingLocale = issues.filter((i) => i.type === "missing-locale");
  const hardcodedStrings = issues.filter(
    (i) => i.type === "hardcoded-string"
  );
  const keyMismatches = issues.filter((i) => i.type === "key-mismatch");

  if (missingLocale.length > 0) {
    parts.push(
      `Missing Translations (${missingLocale.length} locales affected):`
    );
    for (const issue of missingLocale) {
      parts.push(`  [${issue.locale}] ${issue.message}`);
    }
    parts.push("");
    parts.push("  Supported locales: " + ALL_LOCALES.join(", "));
    parts.push("  Routed locales: " + ROUTED_LOCALES.join(", "));
    parts.push("");
  }

  if (hardcodedStrings.length > 0) {
    parts.push(`Hardcoded Strings (${hardcodedStrings.length} found):`);
    for (const issue of hardcodedStrings.slice(0, 15)) {
      parts.push(`  - ${issue.message}`);
    }
    if (hardcodedStrings.length > 15) {
      parts.push(`  ... and ${hardcodedStrings.length - 15} more`);
    }
    parts.push("");
  }

  if (keyMismatches.length > 0) {
    parts.push(`Key Mismatches (${keyMismatches.length} found):`);
    for (const issue of keyMismatches) {
      parts.push(`  - ${issue.message}`);
    }
    parts.push("");
  }

  // Recommendations
  parts.push("Recommendations:");
  if (missingLocale.length > 0) {
    parts.push(
      "  1. Add missing keys to all locale files, or use a translation sync tool"
    );
    parts.push(
      "  2. Run: node tools/translation-sync/check-translations.js"
    );
  }
  if (hardcodedStrings.length > 0) {
    parts.push(
      "  - Replace hardcoded strings with t('key') from useTranslations()"
    );
    parts.push(
      "  - Import: import { useTranslations } from 'next-intl';"
    );
  }

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

/**
 * Main hook function
 */
export default function translationCompleteness(
  input: HookInput
): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");
  const content = input.content || "";
  const cwd = input.cwd || process.cwd();

  const allIssues: TranslationIssue[] = [];

  // Check translation files for missing locales
  if (isTranslationFile(filePath) && content) {
    const localeIssues = checkMissingLocales(filePath, content, cwd);
    allIssues.push(...localeIssues);
  }

  // Check component files for hardcoded strings
  if (isComponentFile(filePath) && content) {
    const stringIssues = checkHardcodedStrings(content, filePath);
    allIssues.push(...stringIssues);
  }

  if (allIssues.length === 0) {
    return { status: "pass" };
  }

  const message = formatIssues(allIssues, filePath);
  console.warn(`\n[translation-completeness] ${message}\n`);

  // Missing locale translations are more serious (warn)
  // Hardcoded strings are less serious (also warn, but informational)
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
        cwd: raw.cwd,
      };
      const result = translationCompleteness(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[translation-completeness] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
