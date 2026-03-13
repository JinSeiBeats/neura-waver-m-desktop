/**
 * Dashboard theme token hook — validates design token consistency in shared packages.
 * Warns when hardcoded hex colors are used instead of CSS custom properties.
 */

interface HookInput {
  tool_name: string;
  tool_input: { file_path?: string; content?: string };
}

const HARDCODED_COLOR_PATTERN = /#[0-9a-fA-F]{6}/g;
const CSS_VAR_PATTERN = /var\(--color-/;

export default function themeTokenHook(input: HookInput) {
  if (input.tool_name !== "Write" && input.tool_name !== "Edit") return { decision: "allow" };

  const filePath = input.tool_input.file_path ?? "";
  const content = input.tool_input.content ?? "";

  // Only check shared component files
  if (!filePath.includes("packages/shared/src/components")) return { decision: "allow" };

  // Check for hardcoded colors in shared components
  if (!filePath.endsWith(".css") && HARDCODED_COLOR_PATTERN.test(content) && !CSS_VAR_PATTERN.test(content)) {
    return {
      decision: "allow",
      message: "Warning: Shared components should use CSS custom properties (var(--color-*)) instead of hardcoded hex colors",
    };
  }

  return { decision: "allow" };
}
