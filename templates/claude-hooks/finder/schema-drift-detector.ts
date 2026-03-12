/**
 * Schema Drift Detector (Finder Ecosystem)
 *
 * Detects potential schema drift between apps when database schemas are modified:
 * - When any app's schema.ts is modified, warns about potential drift
 * - Lists shared tables that should be identical across apps
 * - Flags if migration numbering might conflict
 * - Suggests running typecheck across all apps
 *
 * In the Finder monorepo, each app has its own SQLite database with:
 * - Shared tables (users, sessions, posts, etc.) that MUST be identical
 * - App-specific tables (product tables, reviews, offers) that differ per app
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

interface SchemaChange {
  type: "shared-table" | "app-specific-table" | "migration" | "index" | "unknown";
  tableName: string | null;
  app: string | null;
  description: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Apps in the ecosystem */
const FINDER_APPS = [
  "finder-finder",
  "filament-finder",
  "machine-finder",
  "resin-finder",
] as const;

/**
 * Tables that MUST be identical across all 4 apps.
 * Any change to these in one app must be replicated to all others.
 */
const SHARED_TABLES = [
  // Auth/user tables
  "users",
  "accounts",
  "sessions",
  "verificationTokens",
  "authenticators",

  // Community tables
  "posts",
  "comments",
  "votes",
  "commentVotes",
  "postReports",
  "commentReports",

  // Collections
  "collections",
  "collectionItems",
  "collectionFavorites",

  // Moderation
  "moderationLogs",
  "moderationActions",

  // User classes/permissions
  "userClasses",
  "userClassPermissions",
  "userClassAssignments",

  // Partner/outreach
  "partnerOutreach",

  // SEO
  "seoAudits",
  "seoAuditPages",

  // Notifications
  "notifications",

  // Dev tools
  "railwayDeployEvents",

  // Email
  "emailAccounts",
  "emailMessages",
  "emailSyncState",
];

/**
 * App-specific tables that are expected to differ between apps.
 * Changes to these only affect the specific app.
 */
const APP_SPECIFIC_TABLES: Record<string, string[]> = {
  "finder-finder": ["finderApps"],
  "filament-finder": [
    "filaments",
    "filamentReviews",
    "filamentOffers",
    "filamentFavorites",
    "shopSources",
  ],
  "machine-finder": [
    "machines",
    "machineReviews",
    "machineOffers",
    "machineFavorites",
    "shopSources",
  ],
  "resin-finder": [
    "resins",
    "resinReviews",
    "resinOffers",
    "resinFavorites",
    "shopSources",
  ],
};

// ============================================================================
// Detection Logic
// ============================================================================

/**
 * Determine which app a file belongs to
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
 * Check if a file is a schema file
 */
function isSchemaFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.endsWith("/schema.ts") ||
    normalized.endsWith("/product-schema.ts")
  );
}

/**
 * Check if a file is a migration file
 */
function isMigrationFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("/drizzle/") &&
    (normalized.endsWith(".sql") || normalized.endsWith("meta/_journal.json"))
  );
}

/**
 * Extract table names from schema content
 */
function extractTableChanges(content: string): string[] {
  const tables: string[] = [];

  // Match sqliteTable("tableName", ...) or pgTable("tableName", ...) with quotes or backticks
  const tablePattern = /(?:sqlite|pg|mysql)Table\s*\(\s*['"`](\w+)['"`]/g;
  let match;
  while ((match = tablePattern.exec(content)) !== null) {
    tables.push(match[1]);
  }

  // Match export const tableName = sqliteTable(...)
  const exportPattern =
    /export\s+const\s+(\w+)\s*=\s*(?:sqlite|pg|mysql)Table/g;
  while ((match = exportPattern.exec(content)) !== null) {
    tables.push(match[1]);
  }

  return [...new Set(tables)];
}

/**
 * Classify a table change
 */
function classifyTableChange(
  tableName: string,
  app: string | null
): SchemaChange["type"] {
  if (SHARED_TABLES.includes(tableName)) {
    return "shared-table";
  }

  if (app && APP_SPECIFIC_TABLES[app]?.includes(tableName)) {
    return "app-specific-table";
  }

  return "unknown";
}

/**
 * Analyze schema changes in the content
 */
function analyzeSchemaChanges(
  content: string,
  filePath: string
): SchemaChange[] {
  const changes: SchemaChange[] = [];
  const app = detectApp(filePath);
  const tables = extractTableChanges(content);

  for (const table of tables) {
    const type = classifyTableChange(table, app);
    changes.push({
      type,
      tableName: table,
      app,
      description:
        type === "shared-table"
          ? `Shared table '${table}' modified in ${app || "unknown"} -- must be synced to all apps`
          : type === "app-specific-table"
            ? `App-specific table '${table}' modified in ${app || "unknown"}`
            : `Table '${table}' modified in ${app || "unknown"} (unrecognized table)`,
    });
  }

  return changes;
}

/**
 * Check for migration numbering conflicts
 */
function checkMigrationConflicts(
  filePath: string,
  cwd: string
): string[] {
  const warnings: string[] = [];
  const app = detectApp(filePath);

  if (!app || app === "shared") return warnings;

  // Check if other apps have pending migrations with similar timestamps
  const drizzleDir = path.resolve(cwd, `apps/${app}/drizzle`);
  if (!fs.existsSync(drizzleDir)) return warnings;

  // Warn about migration ordering
  warnings.push(
    `Migration file detected for ${app}. Ensure migration numbering does not conflict ` +
      "with other apps if shared tables are involved."
  );

  // Check if shared tables are being migrated
  try {
    const migrationContent = fs.readFileSync(filePath, "utf-8");
    for (const sharedTable of SHARED_TABLES) {
      if (migrationContent.includes(sharedTable)) {
        warnings.push(
          `Migration modifies shared table '${sharedTable}'. ` +
            "This same migration must be created for ALL other apps: " +
            FINDER_APPS.filter((a) => a !== app).join(", ")
        );
      }
    }
  } catch {
    // File might not exist yet during write hook
  }

  return warnings;
}

/**
 * Format the analysis into a readable message
 */
function formatAnalysis(
  changes: SchemaChange[],
  migrationWarnings: string[],
  app: string | null
): string {
  const parts: string[] = [];

  parts.push("=== Schema Drift Detector ===");
  parts.push("");

  // Shared table changes (critical)
  const sharedChanges = changes.filter((c) => c.type === "shared-table");
  if (sharedChanges.length > 0) {
    parts.push("SHARED TABLE CHANGES (must be synced across all apps):");
    for (const change of sharedChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
    parts.push("  Affected apps that need the same change:");
    for (const otherApp of FINDER_APPS) {
      if (otherApp !== app) {
        parts.push(`    - apps/${otherApp}/src/db/schema.ts`);
      }
    }
    parts.push("");
  }

  // App-specific changes (informational)
  const appChanges = changes.filter((c) => c.type === "app-specific-table");
  if (appChanges.length > 0) {
    parts.push("App-specific table changes (no cross-app impact):");
    for (const change of appChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
  }

  // Unknown tables
  const unknownChanges = changes.filter((c) => c.type === "unknown");
  if (unknownChanges.length > 0) {
    parts.push("Unrecognized tables (check if shared or app-specific):");
    for (const change of unknownChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
  }

  // Migration warnings
  if (migrationWarnings.length > 0) {
    parts.push("Migration warnings:");
    for (const warning of migrationWarnings) {
      parts.push(`  - ${warning}`);
    }
    parts.push("");
  }

  // Action items
  parts.push("Recommended actions:");
  parts.push("  1. Run `pnpm turbo typecheck` to verify type consistency across all apps");
  parts.push("  2. Run `pnpm turbo test` to check for regressions");
  if (sharedChanges.length > 0) {
    parts.push(
      "  3. Create matching migrations for ALL apps with shared table changes"
    );
    parts.push(
      "  4. Verify the shared schema in packages/shared/src/db/ is updated"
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
export default function schemaDriftDetector(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");
  const content = input.content || "";
  const cwd = input.cwd || process.cwd();

  // Only check schema and migration files
  if (!isSchemaFile(filePath) && !isMigrationFile(filePath)) {
    return { status: "pass" };
  }

  const app = detectApp(filePath);

  // Analyze schema changes
  const changes = content ? analyzeSchemaChanges(content, filePath) : [];

  // Check migration conflicts
  const migrationWarnings = isMigrationFile(filePath)
    ? checkMigrationConflicts(filePath, cwd)
    : [];

  // If no notable changes found, pass silently
  if (changes.length === 0 && migrationWarnings.length === 0) {
    return { status: "pass" };
  }

  const message = formatAnalysis(changes, migrationWarnings, app);
  console.warn(`\n[schema-drift-detector] ${message}\n`);

  // Block if shared tables are changed (these need manual verification)
  const hasSharedTableChanges = changes.some(
    (c) => c.type === "shared-table"
  );
  if (hasSharedTableChanges) {
    return {
      status: "warn",
      message:
        message +
        "\n\nWARNING: Shared table changes detected. Ensure ALL apps receive matching updates.",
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
        cwd: raw.cwd,
      };
      const result = schemaDriftDetector(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[schema-drift-detector] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
