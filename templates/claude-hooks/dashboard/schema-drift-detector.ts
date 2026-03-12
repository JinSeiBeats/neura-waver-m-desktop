/**
 * Schema Drift Detector (Dashboard Ecosystem)
 *
 * Detects potential schema drift when database schemas are modified:
 * - When any app's schema.ts is modified, warns about potential drift
 * - Lists shared tables that should be identical across dashboard apps
 * - Flags migration conflicts
 * - Suggests running typecheck across all apps
 *
 * In the Dashboard monorepo, each app has its own SQLite database with:
 * - Shared tables (tenants, users, auditLogs, etc.) that MUST be identical
 * - App-specific tables (metrics, statusChecks, etc.) that differ per app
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
  filePath: string;
  content?: string;
  cwd?: string;
}

interface SchemaChange {
  type: "shared-table" | "app-specific-table" | "migration" | "unknown";
  tableName: string | null;
  app: string | null;
  description: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Known dashboard apps */
const DASHBOARD_APPS = [
  "analytics",
] as const;

/**
 * Tables that MUST be identical across all dashboard apps.
 * Any change to these in one app must be replicated to all others.
 */
const SHARED_TABLES = [
  // Multi-tenant
  "tenants",
  "tenantDomains",
  "tenantBranding",

  // Auth/user tables
  "users",
  "accounts",
  "sessions",

  // Audit & logging
  "auditLogs",
  "activityLogs",

  // Notifications
  "notifications",
  "notificationPreferences",

  // Settings
  "settings",
  "featureFlags",
];

/**
 * App-specific tables that are expected to differ between apps.
 */
const APP_SPECIFIC_TABLES: Record<string, string[]> = {
  "analytics": [
    "metrics",
    "dashboards",
    "widgets",
    "dataSources",
    "queries",
    "alerts",
    "alertRules",
  ],
};

// ============================================================================
// Detection Logic
// ============================================================================

function detectApp(filePath: string): string | null {
  const normalized = filePath.replace(/\\/g, "/");
  for (const app of DASHBOARD_APPS) {
    if (normalized.includes(`apps/${app}/`)) {
      return app;
    }
  }
  if (normalized.includes("packages/shared/")) {
    return "shared";
  }
  return null;
}

function isSchemaFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return normalized.endsWith("/schema.ts") || normalized.includes("/db/schema");
}

function isMigrationFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("/drizzle/") &&
    (normalized.endsWith(".sql") || normalized.endsWith("meta/_journal.json"))
  );
}

function extractTableChanges(content: string): string[] {
  const tables: string[] = [];

  const tablePattern = /(?:sqlite|pg|mysql)Table\s*\(\s*['"`](\w+)['"`]/g;
  let match;
  while ((match = tablePattern.exec(content)) !== null) {
    tables.push(match[1]);
  }

  const exportPattern = /export\s+const\s+(\w+)\s*=\s*(?:sqlite|pg|mysql)Table/g;
  while ((match = exportPattern.exec(content)) !== null) {
    tables.push(match[1]);
  }

  return [...new Set(tables)];
}

function classifyTableChange(tableName: string, app: string | null): SchemaChange["type"] {
  if (SHARED_TABLES.includes(tableName)) return "shared-table";
  if (app && APP_SPECIFIC_TABLES[app]?.includes(tableName)) return "app-specific-table";
  return "unknown";
}

function analyzeSchemaChanges(content: string, filePath: string): SchemaChange[] {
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

function checkMigrationConflicts(filePath: string, cwd: string): string[] {
  const warnings: string[] = [];
  const app = detectApp(filePath);

  if (!app || app === "shared") return warnings;

  warnings.push(
    `Migration file detected for ${app}. Ensure migration numbering does not conflict with other apps if shared tables are involved.`
  );

  try {
    const migrationContent = fs.readFileSync(filePath, "utf-8");
    for (const sharedTable of SHARED_TABLES) {
      if (migrationContent.includes(sharedTable)) {
        warnings.push(
          `Migration modifies shared table '${sharedTable}'. This same migration must be created for ALL other apps: ` +
            DASHBOARD_APPS.filter((a) => a !== app).join(", ")
        );
      }
    }
  } catch {
    // File might not exist yet during write hook
  }

  return warnings;
}

function formatAnalysis(changes: SchemaChange[], migrationWarnings: string[], app: string | null): string {
  const parts: string[] = [];

  parts.push("=== Schema Drift Detector (Dashboard) ===");
  parts.push("");

  const sharedChanges = changes.filter((c) => c.type === "shared-table");
  if (sharedChanges.length > 0) {
    parts.push("SHARED TABLE CHANGES (must be synced across all apps):");
    for (const change of sharedChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
    parts.push("  Affected apps that need the same change:");
    for (const otherApp of DASHBOARD_APPS) {
      if (otherApp !== app) {
        parts.push(`    - apps/${otherApp}/src/db/schema.ts`);
      }
    }
    parts.push("");
  }

  const appChanges = changes.filter((c) => c.type === "app-specific-table");
  if (appChanges.length > 0) {
    parts.push("App-specific table changes (no cross-app impact):");
    for (const change of appChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
  }

  const unknownChanges = changes.filter((c) => c.type === "unknown");
  if (unknownChanges.length > 0) {
    parts.push("Unrecognized tables (check if shared or app-specific):");
    for (const change of unknownChanges) {
      parts.push(`  - ${change.description}`);
    }
    parts.push("");
  }

  if (migrationWarnings.length > 0) {
    parts.push("Migration warnings:");
    for (const warning of migrationWarnings) {
      parts.push(`  - ${warning}`);
    }
    parts.push("");
  }

  parts.push("Recommended actions:");
  parts.push("  1. Run `pnpm turbo typecheck` to verify type consistency across all apps");
  parts.push("  2. Run `pnpm turbo test` to check for regressions");
  if (sharedChanges.length > 0) {
    parts.push("  3. Create matching migrations for ALL apps with shared table changes");
    parts.push("  4. Verify the shared schema in packages/shared/src/db/ is updated");
  }

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

export default function schemaDriftDetector(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");
  const content = input.content || "";
  const cwd = input.cwd || process.cwd();

  if (!isSchemaFile(filePath) && !isMigrationFile(filePath)) {
    return { status: "pass" };
  }

  const app = detectApp(filePath);
  const changes = content ? analyzeSchemaChanges(content, filePath) : [];
  const migrationWarnings = isMigrationFile(filePath) ? checkMigrationConflicts(filePath, cwd) : [];

  if (changes.length === 0 && migrationWarnings.length === 0) {
    return { status: "pass" };
  }

  const message = formatAnalysis(changes, migrationWarnings, app);
  console.warn(`\n[schema-drift-detector] ${message}\n`);

  const hasSharedTableChanges = changes.some((c) => c.type === "shared-table");
  if (hasSharedTableChanges) {
    return {
      status: "warn",
      message: message + "\n\nWARNING: Shared table changes detected. Ensure ALL apps receive matching updates.",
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
