/**
 * Stop Hook - Minimal Session Memory (master-weaver-master)
 *
 * Logs session end to debug log. The /save-memory skill handles
 * detailed session memory via AI-powered summarization.
 */

import * as path from "path";
import * as fs from "fs";
import * as os from "os";

const DEBUG_LOG_PATH = path.join(os.homedir(), ".claude", "stop-hook-debug.log");

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
process.stdin.on("end", () => {
  try {
    const raw = JSON.parse(inputData);
    const sessionId = raw.session_id ?? "unknown";
    const cwd = raw.cwd ?? process.cwd();
    const entry = `[${new Date().toISOString()}] session=${sessionId} cwd=${cwd}\n`;
    const dir = path.dirname(DEBUG_LOG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(DEBUG_LOG_PATH, entry);
  } catch { /* fail silently */ }
  process.exit(0);
});
