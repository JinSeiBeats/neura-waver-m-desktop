/**
 * Pre-Bash Hook (master-weaver-master)
 *
 * Prevents destructive commands and warns about dangerous operations
 * for the meta-repo that manages the ecosystem.
 */

import {
  DamagePatternMatcher,
  DamageAction,
  FileProtectionService,
  FINDER_PROTECTION,
  ProtectionLevel,
} from "./damage-control";

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  command: string;
  cwd?: string;
}

const PROTECTED_DIRS = [
  "packages/",
  "templates/",
  "audit/",
  "cli/",
  ".claude/",
  ".github/",
];

const SAFE_COMMANDS = [
  /^ls\b/, /^cat\b/, /^head\b/, /^tail\b/, /^wc\b/, /^echo\b/, /^pwd$/,
  /^git\s+(status|log|diff|branch|show|stash\s+list|tag)\b/,
  /^git\s+remote\s+-v$/, /^git\s+push\s+-u\b/, /^git\s+push\s+--set-upstream\b/,
  /^git\s+(checkout|switch)\s/, /^git\s+pull\b/, /^git\s+(add|commit|stash)\b/,
  /^pnpm\s+(install|add|remove|run|exec)\b/, /^node\b/, /^npx\b/, /^tsx?\b/,
  /^grep\b/, /^find\b/, /^mkdir\b/, /^cp\b/, /^mv\b/, /^touch\b/,
  /^which\b/, /^env$/, /^printenv\b/, /^date$/, /^whoami$/,
  /^lsof\b/, /^pgrep\b/, /^ss\b/, /^fd\b/, /^fdfind\b/, /^tput\b/, /^netstat\b/,
];

const BLOCKED_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  ...PROTECTED_DIRS.map((dir) => ({
    pattern: new RegExp(
      `rm\\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf|-[a-zA-Z]*f[a-zA-Z]*r)\\s+(\\.?\\/?)${dir.replace("/", "\\/")}`,
      "i"
    ),
    reason: `BLOCKED: Recursive deletion of protected directory '${dir}' is not allowed.`,
  })),
  { pattern: /git\s+push\s+.*--force.*\b(main|master)\b/i, reason: "BLOCKED: Force pushing to main/master is forbidden." },
  { pattern: /git\s+push\s+-f\s+.*\b(main|master)\b/i, reason: "BLOCKED: Force pushing to main/master is forbidden." },
  { pattern: /DROP\s+TABLE/i, reason: "BLOCKED: DROP TABLE detected." },
  { pattern: /DROP\s+DATABASE/i, reason: "BLOCKED: DROP DATABASE detected." },
  { pattern: /rm\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf)\s+[.~]?\/?$/, reason: "BLOCKED: Recursive deletion of the repo root." },
  { pattern: /rm\s+(-[a-zA-Z]*r[a-zA-Z]*f|rf)\s+\.git\b/i, reason: "BLOCKED: Deleting .git is not allowed." },
  { pattern: /git\s+add\s+.*\.env/, reason: "BLOCKED: Cannot stage .env files." },
  { pattern: /npm\s+publish/, reason: "BLOCKED: Publishing from meta-repo. Use proper release workflow." },
];

const WARNING_PATTERNS: Array<{ pattern: RegExp; message: string }> = [
  { pattern: /git\s+push\s+(?!.*-u\b)origin\s+main\b/, message: "WARNING: Pushing directly to main." },
  { pattern: /git\s+reset\s+--hard/, message: "WARNING: Hard git reset discards uncommitted changes." },
  { pattern: /git\s+branch\s+-[dD]\s/, message: "WARNING: Deleting a git branch." },
  { pattern: /(?:chmod|chown)\s+/, message: "WARNING: Changing file permissions/ownership." },
  { pattern: /curl\s+.*\|\s*(bash|sh|zsh)\b/, message: "WARNING: Piping curl to shell." },
  { pattern: /cd\s+repos\/.*&&.*git\b/, message: "WARNING: Git operations inside repos/ submodules. Use the source repo directly." },
  { pattern: /pnpm\s+publish\b(?!.*--dry-run)/, message: "WARNING: Publishing without --dry-run. Add --dry-run to preview first." },
];

function normalizeCommand(cmd: string): string {
  return cmd.trim().replace(/\s+/g, " ");
}

function isSafeCommand(cmd: string): boolean {
  return SAFE_COMMANDS.some((p) => p.test(cmd));
}

function checkBlocked(cmd: string): { blocked: boolean; reason?: string } {
  for (const { pattern, reason } of BLOCKED_PATTERNS) {
    if (pattern.test(cmd)) return { blocked: true, reason };
  }
  return { blocked: false };
}

function checkWarnings(cmd: string): string[] {
  return WARNING_PATTERNS.filter(({ pattern }) => pattern.test(cmd)).map(({ message }) => message);
}

const dcMatcher = new DamagePatternMatcher();
const dcProtection = new FileProtectionService(FINDER_PROTECTION);

export default function preBashHook(input: HookInput): HookResult {
  const cmd = normalizeCommand(input.command);

  if (isSafeCommand(cmd)) return { status: "pass" };

  const blockResult = checkBlocked(cmd);
  if (blockResult.blocked) {
    console.error(`\n[pre-bash-hook] ${blockResult.reason}\n`);
    return { status: "block", message: blockResult.reason };
  }

  const warnings = checkWarnings(cmd);
  if (warnings.length > 0) {
    for (const w of warnings) console.warn(`\n[pre-bash-hook] ${w}`);
    return { status: "warn", message: warnings.join("\n") };
  }

  const dcResult = dcMatcher.matchString(cmd);
  if (dcResult.isDangerous) {
    if (dcResult.action === DamageAction.BLOCK) {
      const message = `[damage-control] BLOCKED: ${dcResult.reason} — ${dcResult.impact}`;
      console.error(`\n${message}\n`);
      return { status: "block", message };
    }
    if (dcResult.action === DamageAction.ASK || dcResult.action === DamageAction.WARN) {
      const message = `[damage-control] WARNING: ${dcResult.reason}`;
      console.warn(`\n${message}`);
      return { status: "warn", message };
    }
  }

  // Check rm against no-delete protection
  if (/^rm\s/.test(cmd)) {
    const pathMatch = cmd.match(/^rm\s+(?:-[a-zA-Z]+\s+)*(.+)/);
    if (pathMatch) {
      const targets = pathMatch[1].split(/\s+/).filter((t) => !t.startsWith("-"));
      for (const target of targets) {
        const level = dcProtection.getProtectionLevel(target);
        if (level === ProtectionLevel.NO_DELETE || level === ProtectionLevel.ZERO_ACCESS) {
          const reason = `BLOCKED: Cannot delete '${target}' — ${level} protection.`;
          console.error(`\n[pre-bash-hook] ${reason}\n`);
          return { status: "block", message: reason };
        }
      }
    }
  }

  return { status: "pass" };
}

let inputData = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => { inputData += chunk; });
process.stdin.on("end", () => {
  try {
    const raw = JSON.parse(inputData);
    const input: HookInput = {
      command: raw.tool_input?.command ?? raw.command ?? "",
      cwd: raw.tool_input?.cwd ?? raw.cwd,
    };
    const result = preBashHook(input);
    if (result.status === "block") {
      process.stderr.write(result.message || "Blocked by pre-bash-hook");
      process.exit(2);
    } else if (result.status === "warn") {
      process.stderr.write(result.message || "Warning from pre-bash-hook");
    }
    process.exit(0);
  } catch (err) {
    console.error("[pre-bash-hook] Failed to parse input:", err);
    process.exit(0);
  }
});
