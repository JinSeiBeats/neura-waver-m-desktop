/**
 * SessionStart Hook (master-weaver-master)
 *
 * Fires on session startup and after compaction.
 * Injects git state and meta-repo context.
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

function getGitContext(cwd: string): string {
  const parts: string[] = [];

  try {
    const branch = execSync("git branch --show-current", { cwd, encoding: "utf8" }).trim();
    parts.push(`Branch: ${branch}`);
  } catch { /* ignore */ }

  try {
    const status = execSync("git status --porcelain", { cwd, encoding: "utf8" }).trim();
    if (status) {
      const files = status.split("\n").map((l) => l.trim());
      const areas = ["packages/", "templates/", "audit/", "cli/"];
      const affected = areas.filter((area) => files.some((f) => f.includes(area)));
      parts.push(`Uncommitted changes: ${files.length} files`);
      if (affected.length > 0) parts.push(`Affected areas: ${affected.join(", ")}`);
    } else {
      parts.push("Working tree clean");
    }
  } catch { /* ignore */ }

  return parts.join(" | ");
}

function getCompactContext(cwd: string): string | null {
  const contextFile = path.join(cwd, ".claude", "logs", "compact-context.md");
  try {
    if (fs.existsSync(contextFile)) return fs.readFileSync(contextFile, "utf8");
  } catch { /* ignore */ }
  return null;
}

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
process.stdin.on("end", () => {
  try {
    const raw = JSON.parse(inputData);
    const cwd = raw.cwd || process.cwd();
    const source = raw.source || "startup";

    if (source === "compact") {
      const savedContext = getCompactContext(cwd);
      if (savedContext) {
        process.stdout.write(savedContext);
      } else {
        process.stdout.write(`[session-restored] ${getGitContext(cwd)}`);
      }
    } else {
      const gitCtx = getGitContext(cwd);
      if (gitCtx) process.stdout.write(`[session-start] ${gitCtx}`);
    }
  } catch { /* fail silently */ }
  process.exit(0);
});
