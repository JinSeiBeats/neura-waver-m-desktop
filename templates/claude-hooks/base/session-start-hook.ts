/**
 * SessionStart Hook
 *
 * Fires on session startup and after compaction.
 * Injects git state and recent changes context via stdout.
 *
 * Matchers: "startup", "compact"
 * - startup: Injects current branch and recently changed files
 * - compact: Re-injects saved context from pre-compact-hook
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
      const appDirs = ["finder-finder", "filament-finder", "machine-finder", "resin-finder"];
      const affected = appDirs.filter((app) =>
        files.some((f) => f.includes(`apps/${app}/`))
      );
      const sharedChanged = files.some((f) => f.includes("packages/shared/"));

      parts.push(`Uncommitted changes: ${files.length} files`);
      if (affected.length > 0) parts.push(`Affected apps: ${affected.join(", ")}`);
      if (sharedChanged) parts.push("packages/shared has changes (affects ALL apps)");
    } else {
      parts.push("Working tree clean");
    }
  } catch { /* ignore */ }

  return parts.join(" | ");
}

function getCompactContext(cwd: string): string | null {
  const contextFile = path.join(cwd, ".claude", "logs", "compact-context.md");
  try {
    if (fs.existsSync(contextFile)) {
      return fs.readFileSync(contextFile, "utf8");
    }
  } catch { /* ignore */ }
  return null;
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
      const source = raw.source || "startup"; // "startup", "compact", "resume"

      if (source === "compact") {
        // After compaction: re-inject saved context
        const savedContext = getCompactContext(cwd);
        if (savedContext) {
          // stdout is injected as Claude's context
          process.stdout.write(savedContext);
        } else {
          // Fallback: inject current git state
          process.stdout.write(`[session-restored] ${getGitContext(cwd)}`);
        }
      } else {
        // Normal startup: inject git state summary
        const gitCtx = getGitContext(cwd);
        if (gitCtx) {
          process.stdout.write(`[session-start] ${gitCtx}`);
        }
      }
    } catch (err) {
      // Fail silently — don't break session start
    }
    process.exit(0);
  });
}
