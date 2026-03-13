/**
 * Dashboard deploy safety hook — validates Dockerfiles and Railway configs.
 * Checks turbo prune usage in Dockerfiles and DATABASE_URL paths for Railway volumes.
 */

interface HookInput {
  tool_name: string;
  tool_input: { file_path?: string; content?: string };
}

export default function deployWriteSafety(input: HookInput) {
  if (input.tool_name !== "Write" && input.tool_name !== "Edit") return { decision: "allow" };

  const filePath = input.tool_input.file_path ?? "";
  const content = input.tool_input.content ?? "";

  // Validate Dockerfiles use turbo prune
  if (filePath.endsWith("Dockerfile") && !content.includes("turbo prune") && content.includes("FROM")) {
    return { decision: "allow", message: "Warning: Dockerfile should use turbo prune for monorepo builds" };
  }

  // Validate DATABASE_URL format
  if (filePath.includes("railway") && content.includes("DATABASE_URL")) {
    if (content.includes("DATABASE_URL=") && !content.includes("/app/data/")) {
      return { decision: "allow", message: "Warning: DATABASE_URL should use /app/data/ path for Railway volumes" };
    }
  }

  return { decision: "allow" };
}
