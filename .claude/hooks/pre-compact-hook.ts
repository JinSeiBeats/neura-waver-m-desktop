/**
 * PreCompact Hook (master-weaver-master)
 *
 * Captures current task state before context compaction.
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

function captureContext(cwd: string) {
  let branch = "unknown";
  let changedFiles: string[] = [];

  try {
    branch = execSync("git branch --show-current", { cwd, encoding: "utf8" }).trim();
  } catch { /* ignore */ }

  try {
    const status = execSync("git status --porcelain", { cwd, encoding: "utf8" }).trim();
    if (status) changedFiles = status.split("\n").map((l) => l.trim().replace(/^[A-Z?]+\s+/, ""));
  } catch { /* ignore */ }

  const areas = ["packages/", "templates/", "audit/", "cli/"];
  const affectedAreas = areas.filter((area) => changedFiles.some((f) => f.includes(area)));

  return { timestamp: new Date().toISOString(), branch, changedFiles: changedFiles.slice(0, 20), affectedAreas };
}

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
process.stdin.on("end", () => {
  try {
    const raw = JSON.parse(inputData);
    const cwd = raw.cwd || process.cwd();
    const ctx = captureContext(cwd);

    const logsDir = path.join(cwd, ".claude", "logs");
    if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

    const content = [
      `# Pre-Compact Context (${ctx.timestamp})`,
      "", `**Branch:** ${ctx.branch}`,
      `**Affected areas:** ${ctx.affectedAreas.length > 0 ? ctx.affectedAreas.join(", ") : "none"}`,
      "",
      ctx.changedFiles.length > 0
        ? `**Changed files (${ctx.changedFiles.length}):**\n${ctx.changedFiles.map((f) => `- ${f}`).join("\n")}`
        : "**Changed files:** none",
    ].join("\n");

    fs.writeFileSync(path.join(logsDir, "compact-context.md"), content, "utf8");
    process.stderr.write(`[pre-compact] Context saved. Branch: ${ctx.branch}, ${ctx.changedFiles.length} files changed.`);
  } catch (err) {
    process.stderr.write(`[pre-compact] Failed: ${err}`);
  }
  process.exit(0);
});
