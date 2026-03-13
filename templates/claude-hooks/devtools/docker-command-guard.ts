/**
 * docker-command-guard.ts
 *
 * Claude Code pre-tool hook for devtools ecosystem.
 * Blocks dangerous Docker commands in bash scripts that could affect
 * the running Chrome pool or remove images/containers unexpectedly.
 *
 * Strictness: BLOCK for destructive pool commands, WARN for potentially risky ones
 * Triggers: Write|Edit to bash/shell scripts, Dockerfile, docker-compose files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

interface CommandViolation {
  severity: "block" | "warn";
  pattern: string;
  line: number;
  lineContent: string;
  reason: string;
  suggestion: string;
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * Commands that should be BLOCKED — they can destroy the running pool
 * or cause data loss without recovery.
 */
const BLOCKED_PATTERNS: Array<{
  pattern: RegExp;
  description: string;
  suggestion: string;
}> = [
  {
    pattern: /docker\s+system\s+prune/,
    description: "docker system prune",
    suggestion: "Use targeted cleanup instead: remove specific containers or images by label/name.",
  },
  {
    pattern: /docker\s+rm\s+(?:-f|--force)/,
    description: "docker rm -f (force remove)",
    suggestion: "Use the pool manager API to drain and remove containers gracefully.",
  },
  {
    pattern: /docker\s+rmi\s+.*browserless/,
    description: "docker rmi on browserless image",
    suggestion: "Never remove the Chrome pool image while the pool is running. Use a deployment rotation instead.",
  },
  {
    pattern: /docker\s+network\s+prune/,
    description: "docker network prune",
    suggestion: "Pruning networks can disconnect the Chrome pool. Remove specific unused networks by name.",
  },
  {
    pattern: /docker\s+volume\s+prune/,
    description: "docker volume prune",
    suggestion: "Volume prune is destructive. Remove specific volumes only after verifying they are unused.",
  },
  {
    pattern: /docker\s+kill\s+/,
    description: "docker kill (SIGKILL)",
    suggestion: "Use `docker stop` to allow containers to clean up gracefully (SIGTERM → wait → SIGKILL).",
  },
];

/**
 * Commands that WARN — they are risky but may be intentional in scripts.
 */
const WARN_PATTERNS: Array<{
  pattern: RegExp;
  description: string;
  suggestion: string;
}> = [
  {
    pattern: /docker\s+rmi\s+/,
    description: "docker rmi (image removal)",
    suggestion: "Verify the image is not in use by the pool before removing. Check: `docker ps --filter ancestor=<image>`",
  },
  {
    pattern: /docker\s+stop\s+\$\(docker\s+ps/,
    description: "docker stop $(docker ps ...) — bulk container stop",
    suggestion: "Bulk stop affects all matching containers including pool instances. Filter by specific labels.",
  },
  {
    pattern: /docker\s+rm\s+\$\(docker\s+ps/,
    description: "docker rm $(docker ps ...) — bulk container removal",
    suggestion: "Use `--filter label=pool-managed=false` to avoid removing active pool containers.",
  },
  {
    pattern: /docker\s+compose\s+down\s+(?:-v|--volumes)/,
    description: "docker compose down -v (removes volumes)",
    suggestion: "Removing volumes will delete persisted data. Use `docker compose down` without -v in production.",
  },
];

// ============================================================================
// Helpers
// ============================================================================

function isDockerRelatedFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/").toLowerCase();
  return (
    normalized.endsWith(".sh") ||
    normalized.endsWith(".bash") ||
    normalized.includes("dockerfile") ||
    normalized.includes("docker-compose") ||
    normalized.includes("compose.yml") ||
    normalized.includes("compose.yaml") ||
    normalized.includes("scripts/") ||
    normalized.includes("deploy/")
  );
}

function scanForViolations(content: string): CommandViolation[] {
  const violations: CommandViolation[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const lineNum = i + 1;

    // Skip comments
    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      continue;
    }

    for (const { pattern, description, suggestion } of BLOCKED_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          severity: "block",
          pattern: description,
          line: lineNum,
          lineContent: trimmed.slice(0, 100),
          reason: `Dangerous Docker command that can destroy the Chrome pool`,
          suggestion,
        });
      }
    }

    for (const { pattern, description, suggestion } of WARN_PATTERNS) {
      if (pattern.test(line)) {
        violations.push({
          severity: "warn",
          pattern: description,
          line: lineNum,
          lineContent: trimmed.slice(0, 100),
          reason: `Risky Docker command — verify it won't affect the pool`,
          suggestion,
        });
      }
    }
  }

  return violations;
}

function formatMessage(violations: CommandViolation[], filePath: string): string {
  const parts: string[] = [
    `=== Docker Command Guard: Issues in ${filePath.split("/").pop()} ===`,
    "",
  ];

  const blocked = violations.filter((v) => v.severity === "block");
  const warned = violations.filter((v) => v.severity === "warn");

  if (blocked.length > 0) {
    parts.push(`BLOCKED — ${blocked.length} dangerous command(s):`);
    for (const v of blocked) {
      parts.push(`  Line ${v.line}: ${v.lineContent}`);
      parts.push(`  Reason: ${v.reason}`);
      parts.push(`  Fix: ${v.suggestion}`);
      parts.push("");
    }
  }

  if (warned.length > 0) {
    parts.push(`WARN — ${warned.length} risky command(s) to review:`);
    for (const v of warned) {
      parts.push(`  Line ${v.line}: ${v.lineContent}`);
      parts.push(`  Fix: ${v.suggestion}`);
      parts.push("");
    }
  }

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

export default function dockerCommandGuard(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isDockerRelatedFile(filePath)) {
    return { status: "pass" };
  }

  const content = input.content || "";
  if (!content) {
    return { status: "pass" };
  }

  const violations = scanForViolations(content);

  if (violations.length === 0) {
    return { status: "pass" };
  }

  const message = formatMessage(violations, filePath);
  const hasBlocked = violations.some((v) => v.severity === "block");

  if (hasBlocked) {
    return { status: "block", message };
  }

  process.stderr.write(`\n[docker-command-guard] ${message}\n`);
  return { status: "warn", message };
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
        filePath: ti.file_path ?? ti.filePath ?? "",
        content: ti.content ?? ti.new_string ?? "",
      };
      const result = dockerCommandGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[docker-command-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
