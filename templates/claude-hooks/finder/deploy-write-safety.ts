/**
 * Deploy Write Safety Hook (Finder Ecosystem)
 *
 * File content validation for deployment-critical files:
 * - .env files: check for production secrets, DATABASE_URL format
 * - Dockerfiles: turbo prune, volume mount, start.sh, RAILWAY_RUN_UID
 * - GitHub workflows: secrets references, branch filters
 * - Railway config: volume reminder
 * - start.sh: volume validation logic
 *
 * Bash command checks have been merged into pre-bash-hook.ts.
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
  content: string;
  cwd?: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Expected database filenames per app */
const DB_NAMES: Record<string, string> = {
  "finder-finder": "finderfinder.db",
  "filament-finder": "filamenthub.db",
  "machine-finder": "machinefinder.db",
  "resin-finder": "resinhub.db",
};

// ============================================================================
// File Content Checks
// ============================================================================

function checkFileContent(filePath: string, content: string): HookResult {
  const normalized = filePath.replace(/\\/g, "/");
  const fileName = path.basename(normalized);
  const warnings: string[] = [];
  const blocks: string[] = [];

  // 1. Check .env files being created/written
  if (/\.env(?:\.\w+)?$/.test(fileName)) {
    if (
      /RAILWAY_API_TOKEN|LOGTO_CLIENT_SECRET|AUTH_SECRET/.test(content)
    ) {
      blocks.push(
        "BLOCKED: Writing production secrets to .env file. " +
          "Set these via Railway dashboard or `railway variables set`. " +
          "Never commit secrets to the repository."
      );
    }

    const dbUrlMatch = content.match(/DATABASE_URL\s*=\s*(.+)/);
    if (dbUrlMatch) {
      const dbUrl = dbUrlMatch[1].trim();

      if (
        dbUrl.includes(".db") &&
        !dbUrl.includes("/app/data/") &&
        !dbUrl.includes("./")
      ) {
        warnings.push(
          "DATABASE_URL does not use /app/data/ path. " +
            "On Railway, the volume is mounted at /app/data/. " +
            `Expected format: DATABASE_URL=/app/data/<dbname>.db`
        );
      }

      const dbFileName = dbUrl.split("/").pop()?.trim();
      if (dbFileName && dbFileName.endsWith(".db")) {
        const validNames = Object.values(DB_NAMES);
        if (!validNames.includes(dbFileName)) {
          warnings.push(
            `DATABASE_URL references '${dbFileName}' which is not a recognized DB name. ` +
              `Valid names: ${validNames.join(", ")}`
          );
        }
      }
    }
  }

  // 2. Check Dockerfiles
  if (/Dockerfile/i.test(fileName)) {
    if (!content.includes("turbo prune")) {
      warnings.push(
        "Dockerfile does not reference `turbo prune`. " +
          "Dockerfiles should use turbo prune to create a minimal workspace."
      );
    }

    if (content.includes("/app/data") && !content.includes("VOLUME")) {
      warnings.push(
        "Dockerfile references /app/data but does not declare a VOLUME. " +
          "Railway volumes must be configured via the Railway dashboard."
      );
    }

    if (!content.includes("start.sh") && !content.includes("CMD")) {
      warnings.push(
        "Dockerfile has no CMD or start.sh reference. " +
          "Each app should use start.sh for volume validation and seed logic."
      );
    }

    if (content.includes("RAILWAY") && !content.includes("RAILWAY_RUN_UID")) {
      warnings.push(
        "Dockerfile references Railway but does not set RAILWAY_RUN_UID. " +
          "Set RAILWAY_RUN_UID=0 as an env var for proper file permissions."
      );
    }
  }

  // 3. Check .github/workflows files
  if (normalized.includes(".github/workflows/")) {
    if (
      content.includes("${{ secrets.") &&
      !content.includes("GITHUB_TOKEN")
    ) {
      warnings.push(
        "Workflow references repository secrets. " +
          "Ensure all referenced secrets are configured in GitHub repository settings."
      );
    }

    if (
      content.includes("push:") &&
      !content.includes("branches:")
    ) {
      warnings.push(
        "Workflow push trigger has no branch filter. " +
          "Consider restricting to specific branches (dev, main)."
      );
    }
  }

  // 4. Check Railway config files
  if (fileName === "railway.toml" || fileName === "railway.json") {
    warnings.push(
      "Editing Railway config file. " +
        "Remember: volumes MUST be configured via the Railway dashboard, not in config files."
    );
  }

  // 5. Check start.sh
  if (fileName === "start.sh") {
    if (!content.includes("RAILWAY") && !content.includes("volume")) {
      warnings.push(
        "start.sh does not include volume validation logic. " +
          "On Railway, start.sh should check if the data volume is mounted."
      );
    }
  }

  // Return result
  if (blocks.length > 0) {
    const message = blocks.join("\n");
    console.error(`\n[deploy-write-safety] ${message}\n`);
    return { status: "block", message };
  }

  if (warnings.length > 0) {
    const message = warnings.join("\n");
    console.warn(`\n[deploy-write-safety] ${message}\n`);
    return { status: "warn", message };
  }

  return { status: "pass" };
}

// ============================================================================
// Main Hook
// ============================================================================

export default function deployWriteSafety(input: HookInput): HookResult {
  if (input.filePath && input.content) {
    return checkFileContent(input.filePath, input.content);
  }
  return { status: "pass" };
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
      const result = deployWriteSafety(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[deploy-write-safety] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
