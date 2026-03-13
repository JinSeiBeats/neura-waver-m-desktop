/**
 * Pre-Write Hook (master-weaver-master)
 *
 * Protects critical files from unintentional edits in the meta-repo.
 */

import {
  FileProtectionService,
  FINDER_PROTECTION,
  ProtectionLevel,
} from "./damage-control";

const protectionService = new FileProtectionService(FINDER_PROTECTION);

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

const BLOCKED_FILE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /pnpm-lock\.yaml$/, reason: "BLOCKED: pnpm-lock.yaml should not be manually edited. Run `pnpm install`." },
  { pattern: /\.env(?:\.local|\.production|\.development)?$/, reason: "BLOCKED: .env files may contain secrets." },
  { pattern: /^repos\//, reason: "BLOCKED: Cannot write into repos/ submodules. Edit the source repo directly." },
];

const WARNING_FILE_PATTERNS: Array<{ pattern: RegExp; message: string }> = [
  { pattern: /ecosystem\.json$/, message: "WARNING: Editing ecosystem.json. This is the central registry for all repos." },
  { pattern: /packages\//, message: "WARNING: Editing a shared @mw/* package. Changes affect consuming repos." },
  { pattern: /templates\//, message: "WARNING: Editing a template file. These are canonical configs synced to ecosystem repos." },
  { pattern: /audit\//, message: "WARNING: Editing audit system. Auditors must remain read-only." },
  { pattern: /turbo\.json$/, message: "WARNING: Editing turbo.json build orchestration." },
  { pattern: /pnpm-workspace\.yaml$/, message: "WARNING: Editing pnpm workspace structure." },
  { pattern: /\.github\/workflows\//, message: "WARNING: Editing GitHub Actions workflow." },
  { pattern: /tsconfig.*\.json$/, message: "WARNING: Editing TypeScript configuration." },
];

const CONTENT_CHECKS: Array<{
  filePattern: RegExp | null;
  contentPattern: RegExp;
  message: string;
}> = [
  {
    filePattern: null,
    contentPattern: /(?:api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9+/=_-]{20,}['"]/i,
    message: "WARNING: Possible hardcoded secret detected. Use environment variables instead.",
  },
];

function normalizePath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

export default function preWriteHook(input: HookInput): HookResult {
  const filePath = normalizePath(input.filePath);
  const content = input.content || "";

  const protLevel = protectionService.getProtectionLevel(filePath);
  if (protLevel === ProtectionLevel.ZERO_ACCESS) {
    const message = `BLOCKED: Zero-access protection on '${filePath}'.`;
    console.error(`\n[pre-write-hook] ${message}\n`);
    return { status: "block", message };
  }
  if (protLevel === ProtectionLevel.READ_ONLY) {
    const message = `BLOCKED: Read-only protection on '${filePath}'.`;
    console.error(`\n[pre-write-hook] ${message}\n`);
    return { status: "block", message };
  }

  for (const { pattern, reason } of BLOCKED_FILE_PATTERNS) {
    if (pattern.test(filePath)) {
      console.error(`\n[pre-write-hook] ${reason}\n`);
      return { status: "block", message: reason };
    }
  }

  const allWarnings: string[] = [];
  for (const { pattern, message } of WARNING_FILE_PATTERNS) {
    if (pattern.test(filePath)) allWarnings.push(message);
  }
  if (content) {
    for (const check of CONTENT_CHECKS) {
      if (check.filePattern && !check.filePattern.test(filePath)) continue;
      if (check.contentPattern.test(content)) allWarnings.push(check.message);
    }
  }

  if (allWarnings.length > 0) {
    for (const w of allWarnings) console.warn(`[pre-write-hook] ${w}`);
    return { status: "warn", message: allWarnings.join("\n") };
  }

  return { status: "pass" };
}

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
process.stdin.on("end", () => {
  try {
    const raw = JSON.parse(inputData);
    const ti = raw.tool_input ?? raw;
    const input: HookInput = {
      filePath: ti.file_path ?? ti.filePath ?? "",
      content: ti.content ?? ti.new_string ?? "",
    };
    const result = preWriteHook(input);
    if (result.status === "block") {
      process.stderr.write(result.message || "Blocked");
      process.exit(2);
    } else if (result.status === "warn") {
      process.stderr.write(result.message || "Warning");
    }
    process.exit(0);
  } catch (err) {
    console.error("[pre-write-hook] Failed to parse input:", err);
    process.exit(0);
  }
});
