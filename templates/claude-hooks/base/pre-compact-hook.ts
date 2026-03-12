/**
 * PreCompact Hook
 *
 * Fires before context compaction (manual /compact or auto-compact).
 * Captures current task state so it can be re-injected after compaction.
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

interface CompactContext {
  timestamp: string;
  branch: string;
  changedFiles: string[];
  affectedApps: string[];
}

function captureContext(cwd: string): CompactContext {
  let branch = "unknown";
  let changedFiles: string[] = [];

  try {
    branch = execSync("git branch --show-current", { cwd, encoding: "utf8" }).trim();
  } catch { /* ignore */ }

  try {
    const status = execSync("git status --porcelain", { cwd, encoding: "utf8" }).trim();
    if (status) {
      changedFiles = status.split("\n").map((l) => l.trim().replace(/^[A-Z?]+\s+/, ""));
    }
  } catch { /* ignore */ }

  const appDirs = ["finder-finder", "filament-finder", "machine-finder", "resin-finder"];
  const affectedApps = appDirs.filter((app) =>
    changedFiles.some((f) => f.includes(`apps/${app}/`))
  );

  if (changedFiles.some((f) => f.includes("packages/shared/"))) {
    affectedApps.push("packages/shared (ALL APPS)");
  }

  return {
    timestamp: new Date().toISOString(),
    branch,
    changedFiles: changedFiles.slice(0, 20),
    affectedApps,
  };
}

if (require.main === module) {
  let inputData = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    inputData += chunk;
  });
  process.stdin.on("end", () => {
    try {
      const raw = JSON.parse(inputData);
      const cwd = raw.cwd || process.cwd();

      const ctx = captureContext(cwd);

      // Write context to file for SessionStart hook to pick up
      const logsDir = path.join(cwd, ".claude", "logs");
      if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
      }

      const contextFile = path.join(logsDir, "compact-context.md");
      const content = [
        `# Pre-Compact Context (${ctx.timestamp})`,
        "",
        `**Branch:** ${ctx.branch}`,
        `**Affected apps:** ${ctx.affectedApps.length > 0 ? ctx.affectedApps.join(", ") : "none detected"}`,
        "",
        ctx.changedFiles.length > 0
          ? `**Changed files (${ctx.changedFiles.length}):**\n${ctx.changedFiles.map((f) => `- ${f}`).join("\n")}`
          : "**Changed files:** none",
      ].join("\n");

      fs.writeFileSync(contextFile, content, "utf8");

      // Output to stderr so Claude sees it in compacted context
      process.stderr.write(
        `[pre-compact] Context saved. Branch: ${ctx.branch}, ` +
        `${ctx.affectedApps.length} apps affected, ` +
        `${ctx.changedFiles.length} files changed.`
      );
    } catch (err) {
      process.stderr.write(`[pre-compact] Failed: ${err}`);
    }
    process.exit(0);
  });
}
