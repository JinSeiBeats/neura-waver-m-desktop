/**
 * Deploy Safety Hook (Finder Ecosystem)
 *
 * Deployment safety checks for the Finder monorepo:
 * - Warn if pushing directly to main branch
 * - Warn if .env files are being committed
 * - Check DATABASE_URL patterns for correctness
 * - Verify Dockerfile references turbo prune
 * - Validate Railway deployment patterns
 *
 * Works with both bash commands (pre-bash) and file writes (pre-write).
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
  /** For bash hooks: the command */
  command?: string;
  /** For write hooks: the file path */
  filePath?: string;
  /** For write hooks: the content */
  content?: string;
  /** Working directory */
  cwd?: string;
}

// ============================================================================
// Configuration
// ============================================================================

/** Valid Finder app names for Railway services */
const FINDER_APPS = [
  "finder-finder",
  "filament-finder",
  "machine-finder",
  "resin-finder",
] as const;

/** Expected database filenames per app */
const DB_NAMES: Record<string, string> = {
  "finder-finder": "finderfinder.db",
  "filament-finder": "filamenthub.db",
  "machine-finder": "machinefinder.db",
  "resin-finder": "resinhub.db",
};

/** Production domains */
const PROD_DOMAINS: Record<string, string> = {
  "finder-finder": "finderfinder.org",
  "filament-finder": "filamentfinder.org",
  "machine-finder": "machinefinder.org",
  "resin-finder": "resinfinder.org",
};

// ============================================================================
// Bash Command Checks
// ============================================================================

/**
 * Check bash commands for deployment safety
 */
function checkBashCommand(command: string): HookResult {
  const cmd = command.trim();
  const warnings: string[] = [];
  const blocks: string[] = [];

  // 1. Check for direct push to main
  if (/git\s+push\s+.*\bmain\b/.test(cmd) && !/--force/.test(cmd)) {
    warnings.push(
      "Pushing to main branch. Workflow: push to dev first, verify, then merge to main. " +
        "Are you sure you want to push directly to main?"
    );
  }

  // 2. Check for git add of .env files
  if (/git\s+add\s+.*\.env/.test(cmd)) {
    blocks.push(
      "BLOCKED: Attempting to stage .env file for commit. " +
        ".env files contain secrets and should NEVER be committed. " +
        "Verify .gitignore includes .env patterns."
    );
  }

  // 3. Check for Railway deploy without environment flag
  if (
    /railway\s+(up|deploy)/.test(cmd) &&
    !/(--environment|--env)[=\s]+dev/.test(cmd)
  ) {
    warnings.push(
      "Railway deployment detected without specifying dev environment. " +
        "Always deploy to dev first: `railway up --environment dev`"
    );
  }

  // 4. Check for Railway deploy to production
  if (/railway\s+(up|deploy).*--environment[=\s]+(production|prod)/.test(cmd)) {
    warnings.push(
      "Direct Railway deployment to production detected. " +
        "The correct workflow is: push to dev branch -> Railway auto-deploys to dev -> " +
        "verify -> merge to main -> Railway auto-deploys to production."
    );
  }

  // 5. Check for docker build without proper context
  if (/docker\s+build/.test(cmd) && !/turbo\s+prune/.test(cmd)) {
    warnings.push(
      "Docker build detected. Ensure the Dockerfile uses `turbo prune` for the monorepo. " +
        "Each app's Dockerfile should prune to only include its dependencies."
    );
  }

  // 6. Check for database file operations
  if (
    /(?:rm|mv|cp)\s+.*\.(db|sqlite)/.test(cmd) &&
    !/backup|bak|copy/.test(cmd)
  ) {
    warnings.push(
      "Database file operation detected. Ensure you are not accidentally deleting or " +
        "overwriting a production database. Expected DB names: " +
        Object.values(DB_NAMES).join(", ")
    );
  }

  // 7. Check for drizzle push to production
  if (
    /drizzle-kit\s+push/.test(cmd) &&
    /production|prod/.test(cmd)
  ) {
    blocks.push(
      "BLOCKED: drizzle-kit push targeting production. " +
        "Use migrations via `pnpm turbo db:generate` and deploy through the normal Railway flow."
    );
  }

  // Return result
  if (blocks.length > 0) {
    const message = blocks.join("\n");
    console.error(`\n[deploy-safety] ${message}\n`);
    return { status: "block", message };
  }

  if (warnings.length > 0) {
    const message = warnings.join("\n");
    console.warn(`\n[deploy-safety] ${message}\n`);
    return { status: "warn", message };
  }

  return { status: "pass" };
}

// ============================================================================
// File Content Checks
// ============================================================================

/**
 * Check file content for deployment safety
 */
function checkFileContent(filePath: string, content: string): HookResult {
  const normalized = filePath.replace(/\\/g, "/");
  const fileName = path.basename(normalized);
  const warnings: string[] = [];
  const blocks: string[] = [];

  // 1. Check .env files being created/written
  if (/\.env(?:\.\w+)?$/.test(fileName)) {
    // Check for production secrets
    if (
      /RAILWAY_API_TOKEN|LOGTO_CLIENT_SECRET|AUTH_SECRET/.test(content)
    ) {
      blocks.push(
        "BLOCKED: Writing production secrets to .env file. " +
          "Set these via Railway dashboard or `railway variables set`. " +
          "Never commit secrets to the repository."
      );
    }

    // Check DATABASE_URL format
    const dbUrlMatch = content.match(/DATABASE_URL\s*=\s*(.+)/);
    if (dbUrlMatch) {
      const dbUrl = dbUrlMatch[1].trim();

      // Verify it uses /app/data/ path for Railway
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

      // Check for valid db names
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
    // Verify turbo prune usage
    if (!content.includes("turbo prune")) {
      warnings.push(
        "Dockerfile does not reference `turbo prune`. " +
          "In the monorepo, Dockerfiles should use turbo prune to create a minimal workspace. " +
          "Example: RUN turbo prune <app-name> --docker"
      );
    }

    // Verify volume mount
    if (content.includes("/app/data") && !content.includes("VOLUME")) {
      warnings.push(
        "Dockerfile references /app/data but does not declare a VOLUME. " +
          "Railway volumes must be configured via the Railway dashboard, " +
          "but the Dockerfile should handle the case where the volume is not mounted."
      );
    }

    // Check for start.sh reference
    if (!content.includes("start.sh") && !content.includes("CMD")) {
      warnings.push(
        "Dockerfile has no CMD or start.sh reference. " +
          "Each app should use start.sh for volume validation and seed logic."
      );
    }

    // Check RAILWAY_RUN_UID
    if (content.includes("RAILWAY") && !content.includes("RAILWAY_RUN_UID")) {
      warnings.push(
        "Dockerfile references Railway but does not set RAILWAY_RUN_UID. " +
          "Set RAILWAY_RUN_UID=0 as an env var for proper file permissions."
      );
    }
  }

  // 3. Check .github/workflows files
  if (normalized.includes(".github/workflows/")) {
    // Check for secrets references
    if (
      content.includes("${{ secrets.") &&
      !content.includes("GITHUB_TOKEN")
    ) {
      warnings.push(
        "Workflow references repository secrets. " +
          "Ensure all referenced secrets are configured in GitHub repository settings."
      );
    }

    // Check for proper branch filters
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
        "Remember: volumes MUST be configured via the Railway dashboard, not in config files. " +
        "The config file is for build/deploy settings only."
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
    console.error(`\n[deploy-safety] ${message}\n`);
    return { status: "block", message };
  }

  if (warnings.length > 0) {
    const message = warnings.join("\n");
    console.warn(`\n[deploy-safety] ${message}\n`);
    return { status: "warn", message };
  }

  return { status: "pass" };
}

// ============================================================================
// Main Hook
// ============================================================================

/**
 * Main hook function -- handles both bash and write contexts
 */
export default function deploySafety(input: HookInput): HookResult {
  // Bash command check
  if (input.command) {
    return checkBashCommand(input.command);
  }

  // File write check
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
        command: ti.command ?? raw.command,
        filePath: ti.file_path ?? ti.filePath ?? "",
        content: ti.content ?? ti.new_string ?? "",
        cwd: raw.cwd,
      };
      const result = deploySafety(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[deploy-safety] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
