/**
 * Dashboard pre-write hook — warns on sensitive file edits.
 * Dashboard-specific: checks dashboard-config.ts, Dockerfiles, Docker Compose.
 */

interface HookInput {
  tool_name: string;
  tool_input: { file_path?: string; content?: string };
}

const SENSITIVE_PATTERNS = [
  { pattern: /schema\.ts$/, message: "Warning: Editing database schema. Ensure migrations are generated." },
  { pattern: /dashboard-config\.ts$/, message: "Warning: Editing dashboard config. Check all feature flags." },
  { pattern: /Dockerfile$/, message: "Warning: Editing Dockerfile. Verify turbo prune and build stages." },
  { pattern: /docker-compose.*\.yml$/, message: "Warning: Editing Docker Compose. Check port mappings and volumes." },
];

export default function preWriteHook(input: HookInput) {
  if (input.tool_name !== "Write" && input.tool_name !== "Edit") return { decision: "allow" };

  const filePath = input.tool_input.file_path ?? "";

  for (const { pattern, message } of SENSITIVE_PATTERNS) {
    if (pattern.test(filePath)) {
      return { decision: "allow", message };
    }
  }

  return { decision: "allow" };
}
