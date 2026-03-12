/**
 * Stop Hook - AI-Powered Session Memory (Finder Monorepo)
 *
 * Runs when a Claude Code session ends.
 * Reads the session transcript, sends it to Zhipu AI (GLM) via direct HTTP
 * for AI-generated summary, then saves to .serena/memories/ and sessions.md.
 *
 * Fallback: If GLM API call fails, uses rule-based keyword extraction.
 *
 * Primary memory: /save-memory skill (context:fork, model:haiku) — invoked
 * during session for high-quality memory with full conversation context.
 * This stop hook is a fallback for sessions that end without /save-memory.
 *
 * Env vars required:
 *   ZHIPU_API_KEY   — Z.AI API key
 *   ZHIPU_MODEL     — Model ID (default: GLM-4.7)
 *   ZHIPU_BASE_URL  — API base URL (default: https://api.z.ai/api/coding/paas/v4)
 *
 * Hook Type: Stop
 * Stdin: { session_id, transcript_path, cwd, hook_event_name, stop_hook_active }
 */

import * as path from "path";
import * as fs from "fs";
import * as os from "os";
import * as https from "https";

// ============================================================================
// Configuration
// ============================================================================

/** Per-message character cap to reduce noise */
const MAX_MESSAGE_CHARS = 2000;

/** Max transcript chars to send to Haiku (keeps cost/latency low) */
const MAX_TRANSCRIPT_FOR_AI = 12000;

/** Minimum conversation length to create a memory */
const MIN_CONVERSATION_CHARS = 100;

/** Debug log file */
const DEBUG_LOG_PATH = path.join(
  os.homedir(),
  ".claude",
  "stop-hook-debug.log"
);

// ============================================================================
// Debug Logging
// ============================================================================

function debugLog(msg: string): void {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] ${msg}\n`;
  try {
    fs.appendFileSync(DEBUG_LOG_PATH, line);
  } catch {
    // silently fail
  }
  console.error(`[Memory Stop Hook] ${msg}`);
}

// ============================================================================
// Types
// ============================================================================

interface StopHookInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode?: string;
  hook_event_name?: string;
  stop_hook_active?: boolean;
}

interface AiMemoryResult {
  name: string;
  summary: string;
  key_topics: string[];
  affected_apps?: string[];
  work_type: string;
  decisions?: string[];
  unresolved?: string[];
}

// ============================================================================
// Transcript Reading
// ============================================================================

interface TranscriptMessage {
  role?: string;
  type?: string;
  content?: string | Array<{ type: string; text?: string }>;
  message?: {
    role?: string;
    content?: string | Array<{ type: string; text?: string }>;
  };
}

function stripXmlTags(text: string): string {
  // Remove paired XML-like tags and their content (multi-line safe)
  let cleaned = text.replace(/<(ide_opened_file|system-reminder|ide_selection|user-prompt-submit-hook|antml[^>]*)>[\s\S]*?<\/\1>/g, "");
  // Remove self-closing tags
  cleaned = cleaned.replace(/<[^>]+\/>/g, "");
  // Remove any remaining opening tags without matching close (stray tags)
  cleaned = cleaned.replace(/<(ide_opened_file|system-reminder|ide_selection|user-prompt-submit-hook)[^>]*>[^<]*/g, "");
  return cleaned.trim();
}

function extractText(entry: TranscriptMessage): { role: string; text: string } | null {
  const role = entry.role || entry.message?.role || entry.type || "";
  const contentRaw = entry.content || entry.message?.content;
  if (!contentRaw) return null;

  let text = "";
  if (typeof contentRaw === "string") {
    text = contentRaw;
  } else if (Array.isArray(contentRaw)) {
    text = contentRaw
      .filter((c) => c.type === "text" && c.text)
      .map((c) => c.text!)
      .join("\n");
  }

  if (!text.trim()) return null;
  if (role === "system" || role === "tool_result" || role === "tool") return null;

  text = stripXmlTags(text);
  if (!text.trim()) return null;

  return { role, text };
}

function readTranscript(transcriptPath: string): string {
  if (!fs.existsSync(transcriptPath)) {
    debugLog(`Transcript file not found: ${transcriptPath}`);
    return "";
  }

  const raw = fs.readFileSync(transcriptPath, "utf-8");
  debugLog(`Raw transcript size: ${raw.length} bytes, lines: ${raw.split("\n").length}`);

  const lines = raw.split("\n").filter((l) => l.trim());
  const messages: string[] = [];
  let parseFails = 0;

  for (const line of lines) {
    try {
      const entry: TranscriptMessage = JSON.parse(line);
      const extracted = extractText(entry);
      if (!extracted) continue;

      const label = extracted.role === "human" || extracted.role === "user" ? "User" : "Assistant";
      const truncated =
        extracted.text.length > MAX_MESSAGE_CHARS
          ? extracted.text.slice(0, MAX_MESSAGE_CHARS) + "..."
          : extracted.text;
      messages.push(`[${label}]: ${truncated}`);
    } catch {
      parseFails++;
    }
  }

  if (parseFails > 0) {
    debugLog(`Transcript parse: ${messages.length} messages extracted, ${parseFails} lines skipped`);
  }

  return messages.join("\n\n");
}

// ============================================================================
// AI Memory Generation (via Zhipu AI GLM HTTP API)
// ============================================================================

/** Load env vars from .env file in project root */
function loadEnvFile(cwd: string): void {
  const envPath = path.join(cwd, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    // Strip surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

/** Make an HTTPS POST request and return the response body */
function httpsPost(url: string, headers: Record<string, string>, body: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        timeout: 30000,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${data.slice(0, 200)}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Request timed out (30s)"));
    });
    req.write(body);
    req.end();
  });
}

async function generateMemoryWithAI(
  conversation: string,
  sessionId: string,
  cwd: string
): Promise<{ name: string; content: string } | null> {
  loadEnvFile(cwd);

  const apiKey = process.env.ZHIPU_API_KEY;
  if (!apiKey) {
    debugLog("ZHIPU_API_KEY not set, skipping AI generation");
    return null;
  }

  const model = process.env.ZHIPU_MODEL || "GLM-4.7";
  const truncated =
    conversation.length > MAX_TRANSCRIPT_FOR_AI
      ? conversation.slice(0, MAX_TRANSCRIPT_FOR_AI) + "\n\n...[truncated]"
      : conversation;

  const systemPrompt = `You analyze Claude Code conversation transcripts and output structured JSON memory summaries.
Context: Finder monorepo (master-weaver-finder) with 4 Next.js apps: FinderFinder, FilamentFinder, MachineFinder, ResinFinder, plus packages/shared.

You MUST respond with valid JSON only — no markdown fences, no extra text. Schema:
{
  "name": "kebab-case-max-40-chars (e.g. fix-auth-session-expiry)",
  "summary": "2-3 concise sentences about what was accomplished",
  "key_topics": ["3-6 specific technical topics"],
  "affected_apps": ["finder-finder", "filament-finder", "machine-finder", "resin-finder", "packages/shared", "packages/config"],
  "work_type": "fix|feature|refactor|test|deploy|config|audit|docs|sync|investigate",
  "decisions": ["key decisions made"],
  "unresolved": ["open items"]
}`;

  const userPrompt = `Analyze this transcript and return the JSON summary:\n\n${truncated}`;

  try {
    const requestBody = JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 1000,
    });

    const baseUrl = process.env.ZHIPU_BASE_URL || "https://api.z.ai/api/coding/paas/v4";
    const response = await httpsPost(
      `${baseUrl}/chat/completions`,
      { Authorization: `Bearer ${apiKey}` },
      requestBody
    );

    const json = JSON.parse(response);
    const rawContent = json.choices?.[0]?.message?.content;
    if (!rawContent) {
      debugLog("GLM response had no content");
      return null;
    }

    // Strip markdown fences if present
    const cleaned = rawContent.replace(/^```(?:json)?\s*\n?/m, "").replace(/\n?```\s*$/m, "").trim();
    const parsed: AiMemoryResult = JSON.parse(cleaned);

    // Sanitize name
    let name = parsed.name
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50);
    if (!name) name = "session";

    // Format into markdown
    const date = new Date().toISOString().split("T")[0];
    const sections: string[] = [
      `# ${name}`,
      "",
      parsed.summary,
      "",
      "## Key Topics",
      ...parsed.key_topics.map((t) => `- ${t}`),
    ];

    if (parsed.affected_apps?.length) {
      sections.push("", "## Apps Affected");
      sections.push(...parsed.affected_apps.map((a) => `- ${a}`));
    }

    if (parsed.decisions?.length) {
      sections.push("", "## Decisions");
      sections.push(...parsed.decisions.map((d) => `- ${d}`));
    }

    if (parsed.unresolved?.length) {
      sections.push("", "## Unresolved");
      sections.push(...parsed.unresolved.map((u) => `- ${u}`));
    }

    sections.push(
      "",
      `**Date**: ${date}`,
      `**Session**: ${sessionId.slice(0, 8)}`,
      `**Type**: ${parsed.work_type}`
    );

    return { name, content: sections.join("\n") };
  } catch (err) {
    debugLog(
      `AI generation failed: ${err instanceof Error ? err.message : String(err)}`
    );
    return null;
  }
}

// ============================================================================
// Rule-Based Fallback
// ============================================================================

const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "need", "must", "to", "of",
  "in", "for", "on", "with", "at", "by", "from", "as", "into", "through",
  "during", "before", "after", "above", "below", "between", "out", "off",
  "over", "under", "again", "further", "then", "once", "here", "there",
  "when", "where", "why", "how", "all", "each", "every", "both", "few",
  "more", "most", "other", "some", "such", "no", "nor", "not", "only",
  "own", "same", "so", "than", "too", "very", "just", "because", "but",
  "and", "or", "if", "while", "about", "up", "its", "it", "this", "that",
  "these", "those", "he", "she", "they", "them", "his", "her", "their",
  "what", "which", "who", "whom", "me", "my", "your", "we", "our", "you",
  "i", "let", "also", "like", "make", "use", "using", "used", "get",
  "set", "new", "see", "now", "well", "way", "look", "file", "files",
  "code", "change", "changes", "add", "added", "update", "updated",
  "please", "want", "think", "sure", "right", "going",
  "assistant", "user", "human", "claude", "tool", "result", "content",
  "type", "text", "response", "message", "output", "input", "data",
  "true", "false", "null", "undefined", "string", "number", "object",
  "function", "return", "const", "import", "export", "from", "default",
  "module", "class", "interface", "enum", "void", "async", "await",
  "error", "warning", "info", "note", "todo", "fixme", "hack",
  "will", "need", "done", "work", "works", "working", "already",
  "currently", "call", "called", "run", "running", "read", "reading",
  "write", "writing", "check", "checking", "checked", "found", "show",
  "showing", "shown", "take", "taking", "taken", "give", "given",
  "provide", "provided", "creating", "created", "making", "made",
]);

const WORK_TYPE_KEYWORDS: Record<string, string[]> = {
  fix: ["fix", "bug", "broken", "crash", "fail", "debug", "patch", "hotfix", "resolve"],
  feature: ["feature", "implement", "create", "build", "introduce", "support"],
  refactor: ["refactor", "restructure", "reorganize", "clean", "simplify", "extract", "rename", "improve"],
  test: ["test", "testing", "spec", "vitest", "jest", "coverage", "assertion", "mock"],
  deploy: ["deploy", "deployment", "railway", "production", "release", "pipeline", "docker"],
  config: ["config", "configuration", "setup", "settings", "environment", "hook", "hooks"],
  audit: ["audit", "review", "inspect", "validate", "security", "vulnerability"],
  docs: ["docs", "documentation", "readme", "jsdoc", "explain"],
  sync: ["sync", "port", "migrate", "shared", "monorepo", "weaver"],
  investigate: ["investigate", "diagnose", "analyze", "explore", "understand", "research"],
};

function generateMemoryFallback(
  conversation: string,
  sessionId: string
): { name: string; content: string } {
  const lower = conversation.toLowerCase();

  // Detect work type
  const scores: Record<string, number> = {};
  for (const [type, keywords] of Object.entries(WORK_TYPE_KEYWORDS)) {
    scores[type] = 0;
    for (const kw of keywords) {
      const matches = lower.match(new RegExp(`\\b${kw}\\b`, "g"));
      if (matches) scores[type] += matches.length;
    }
  }
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const workType = sorted[0]?.[1] > 0 ? sorted[0][0] : "session";

  // Extract top words
  const words = lower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
  const topTopics = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w);

  const slug = topTopics
    .slice(0, 3)
    .join("-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .slice(0, 40);
  const name = slug ? `${workType}-${slug}` : `${workType}-session`;
  const date = new Date().toISOString().split("T")[0];

  const content = [
    `# ${name}`,
    "",
    `${workType} session covering: ${topTopics.join(", ")}.`,
    "",
    "## Key Topics",
    ...topTopics.map((t) => `- ${t}`),
    "",
    `**Date**: ${date}`,
    `**Session**: ${sessionId.slice(0, 8)}`,
    `**Type**: ${workType}`,
    `**Note**: Rule-based fallback (AI summary unavailable)`,
  ].join("\n");

  return { name, content };
}

// ============================================================================
// Skill Memory Detection
// ============================================================================

/** Check if /save-memory skill already wrote a memory in the last 2 minutes */
function checkRecentSkillMemory(memoriesDir: string, sessionId: string): string | null {
  if (!fs.existsSync(memoriesDir)) return null;
  try {
    const files = fs.readdirSync(memoriesDir).filter((f) => f.endsWith(".md"));
    const now = Date.now();
    const twoMinAgo = now - 2 * 60 * 1000;

    for (const file of files) {
      const filePath = path.join(memoriesDir, file);
      const stat = fs.statSync(filePath);
      if (stat.mtimeMs > twoMinAgo) {
        // Check if it contains a session ID match or was written by the skill
        const content = fs.readFileSync(filePath, "utf-8");
        if (
          content.includes(`**Session**: ${sessionId.slice(0, 8)}`) &&
          !content.includes("Rule-based fallback")
        ) {
          return file;
        }
      }
    }
  } catch {
    // Ignore errors in skill detection
  }
  return null;
}

// ============================================================================
// File Writers
// ============================================================================

function writeToSerenaMemories(
  name: string,
  content: string,
  cwd: string
): boolean {
  try {
    const memoriesDir = path.join(cwd, ".serena", "memories");
    if (!fs.existsSync(memoriesDir)) {
      fs.mkdirSync(memoriesDir, { recursive: true });
    }
    const filePath = path.join(memoriesDir, `${name}.md`);
    fs.writeFileSync(filePath, content, "utf-8");
    debugLog(`Serena memory saved: ${filePath}`);
    return true;
  } catch (err) {
    debugLog(`Serena memory write failed: ${err instanceof Error ? err.message : "unknown"}`);
    return false;
  }
}

function computeProjectHash(dir: string): string {
  let normalized = dir.replace(/\\/g, "/");
  normalized = normalized.replace(/^([A-Z]):/, (_, letter) =>
    `${letter.toLowerCase()}:`
  );
  return normalized
    .replace(/:\//g, "--")
    .replace(/\//g, "-")
    .replace(/_/g, "-");
}

function appendToSessionsLog(
  name: string,
  content: string,
  cwd: string
): boolean {
  try {
    const projectHash = computeProjectHash(cwd);
    const memoryDir = path.join(
      os.homedir(),
      ".claude",
      "projects",
      projectHash,
      "memory"
    );
    if (!fs.existsSync(memoryDir)) {
      fs.mkdirSync(memoryDir, { recursive: true });
    }

    const sessionsFile = path.join(memoryDir, "sessions.md");
    const separator = "\n\n---\n\n";
    const entry = `${content}${separator}`;

    if (fs.existsSync(sessionsFile)) {
      fs.appendFileSync(sessionsFile, entry);
    } else {
      fs.writeFileSync(
        sessionsFile,
        `# Session Memories\n\nAuto-generated session summaries.\n${separator}${entry}`
      );
    }

    debugLog(`Sessions log updated: ${sessionsFile}`);
    return true;
  } catch (err) {
    debugLog(`Sessions log failed: ${err instanceof Error ? err.message : "unknown"}`);
    return false;
  }
}

// ============================================================================
// Main
// ============================================================================

async function main(): Promise<void> {
  try {
    debugLog("Stop hook started");

    // Read stdin
    let inputData = "";
    process.stdin.setEncoding("utf8");
    await new Promise<void>((resolve) => {
      process.stdin.on("data", (chunk: string) => {
        inputData += chunk;
      });
      process.stdin.on("end", resolve);
    });

    if (!inputData.trim()) {
      debugLog("No input on stdin");
      return;
    }

    const input: StopHookInput = JSON.parse(inputData);
    const { session_id, transcript_path, cwd } = input;
    debugLog(`session=${session_id?.slice(0, 8)}, cwd=${cwd}`);

    if (!transcript_path) {
      debugLog("No transcript_path");
      return;
    }

    const conversation = readTranscript(transcript_path);
    if (!conversation || conversation.length < MIN_CONVERSATION_CHARS) {
      debugLog(`Conversation too short (${conversation.length} chars), skipping`);
      return;
    }

    debugLog(`Transcript: ${conversation.length} chars`);

    // Check if /save-memory skill already ran during this session
    // (skill writes to .serena/memories/ with today's date — check for recent files)
    const workingDir = cwd || process.cwd();
    const memoriesDir = path.join(workingDir, ".serena", "memories");
    const recentSkillMemory = checkRecentSkillMemory(memoriesDir, session_id);
    if (recentSkillMemory) {
      debugLog(`Skill memory already exists: ${recentSkillMemory}, skipping stop hook`);
      return;
    }

    // Try AI-powered generation first (Zhipu AI GLM via HTTP)
    let memory = await generateMemoryWithAI(conversation, session_id, cwd || process.cwd());

    if (memory) {
      debugLog(`AI memory generated: ${memory.name}`);
    } else {
      // Fallback to rule-based
      memory = generateMemoryFallback(conversation, session_id);
      debugLog(`Fallback memory generated: ${memory.name}`);
    }

    // Save to both locations
    writeToSerenaMemories(memory.name, memory.content, workingDir);
    appendToSessionsLog(memory.name, memory.content, workingDir);

    debugLog("Done");
  } catch (error) {
    debugLog(`Fatal: ${error instanceof Error ? error.message : String(error)}`);
  }
}

main();
