/**
 * Git config safety hook — blocks risky git config changes.
 * Prevents accidental modification of global git settings and security bypasses.
 */

interface HookInput {
  tool_name: string;
  tool_input: { command?: string };
}

const BLOCKED_PATTERNS = [
  { pattern: /git\s+config\s+--global\s+(user\.|core\.)/i, message: "Blocked: modifying global git config" },
  { pattern: /git\s+config\s+.*commit\.gpgsign\s+false/i, message: "Blocked: disabling GPG signing" },
  { pattern: /git\s+config\s+.*core\.autocrlf\s+(false|input)/i, message: "Blocked: changing autocrlf setting" },
  { pattern: /git\s+config\s+.*core\.safecrlf\s+false/i, message: "Blocked: disabling safecrlf" },
];

export default function gitConfigSafetyHook(input: HookInput) {
  if (input.tool_name !== "Bash") return { decision: "allow" };

  const command = input.tool_input.command ?? "";

  for (const { pattern, message } of BLOCKED_PATTERNS) {
    if (pattern.test(command)) {
      return { decision: "block", reason: message };
    }
  }

  return { decision: "allow" };
}
