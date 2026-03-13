/**
 * component-registry-guard.ts
 *
 * Claude Code pre-tool hook for design ecosystem.
 * Detects when new component types are added and reminds developers
 * to register them in all required locations across the Layout Builder.
 *
 * Strictness: WARN (advisory, helps juniors remember all registration points)
 * Triggers: Write|Edit to component registry files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

/**
 * File path patterns that are in scope for this hook.
 */
const IN_SCOPE_PATTERNS = [
  /canvas\.ts$/i,
  /types[/\\]canvas\.ts$/i,
  /ComponentRenderer/i,
  /ComponentsTab/i,
  /component-registry/i,
];

/**
 * Registration locations that must all be updated when adding a new component type.
 */
const REGISTRATION_LOCATIONS = [
  "canvas.ts DEFAULT_SIZES",
  "ComponentRenderer switch",
  "ComponentsTab list",
  "playground component-registry.ts",
];

/**
 * Checks whether the file is in scope for component registry validation.
 */
function isInScope(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return IN_SCOPE_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Extracts component type names from union type declarations.
 * Matches patterns like: type ComponentType = "Foo" | "Bar" | "Baz"
 * across single or multiple lines.
 */
function extractUnionMembers(content: string): string[] {
  const members: string[] = [];

  // Single-line union: type XType = "A" | "B" | "C"
  const singleLinePattern =
    /type\s+\w*(?:Component|Canvas|Widget|Element)\w*\s*=\s*([^;]+);/gi;
  let match: RegExpExecArray | null;

  while ((match = singleLinePattern.exec(content)) !== null) {
    const unionBody = match[1];
    const stringMembers = unionBody.match(/["']([^"']+)["']/g);
    if (stringMembers) {
      for (const m of stringMembers) {
        members.push(m.replace(/["']/g, ""));
      }
    }
  }

  return members;
}

/**
 * Extracts component type names from switch case statements.
 * Matches patterns like: case "Foo": or case 'Foo':
 */
function extractSwitchCases(content: string): string[] {
  const cases: string[] = [];
  const casePattern = /case\s+["']([^"']+)["']\s*:/g;
  let match: RegExpExecArray | null;

  while ((match = casePattern.exec(content)) !== null) {
    cases.push(match[1]);
  }

  return cases;
}

/**
 * Extracts component type names from registry object definitions.
 * Matches patterns like: { Foo: ..., Bar: ..., } or "Foo": ..., "Bar": ...
 */
function extractRegistryKeys(content: string): string[] {
  const keys: string[] = [];

  // Object keys in registry-like structures
  // Match both quoted and unquoted keys that look like component names (PascalCase)
  const keyPattern = /^\s*["']?([A-Z][a-zA-Z0-9]+)["']?\s*:/gm;
  let match: RegExpExecArray | null;

  while ((match = keyPattern.exec(content)) !== null) {
    const key = match[1];
    // Filter out common non-component keys
    const nonComponentKeys = [
      "React",
      "Object",
      "Array",
      "String",
      "Number",
      "Boolean",
      "Promise",
      "Map",
      "Set",
      "Date",
      "Error",
      "JSON",
      "Math",
      "RegExp",
      "Symbol",
      "Function",
      "Proxy",
      "Reflect",
      "WeakMap",
      "WeakSet",
    ];
    if (!nonComponentKeys.includes(key)) {
      keys.push(key);
    }
  }

  return keys;
}

/**
 * Extracts component type names from array definitions.
 * Matches patterns like: ["Foo", "Bar", "Baz"] in component list contexts.
 */
function extractArrayMembers(content: string): string[] {
  const members: string[] = [];

  // Look for arrays in component-list contexts
  const arrayPattern =
    /(?:components|types|componentTypes|COMPONENT_TYPES)\s*(?::\s*\w+\[\])?\s*=\s*\[([^\]]+)\]/gi;
  let match: RegExpExecArray | null;

  while ((match = arrayPattern.exec(content)) !== null) {
    const arrayBody = match[1];
    const stringMembers = arrayBody.match(/["']([^"']+)["']/g);
    if (stringMembers) {
      for (const m of stringMembers) {
        members.push(m.replace(/["']/g, ""));
      }
    }
  }

  return members;
}

/**
 * Detects patterns that suggest a new component type is being added.
 * Returns the names of potentially new component types.
 */
function detectNewComponentTypes(content: string): string[] {
  const allTypes = new Set<string>();

  // Collect from all detection strategies
  for (const t of extractUnionMembers(content)) allTypes.add(t);
  for (const t of extractSwitchCases(content)) allTypes.add(t);
  for (const t of extractRegistryKeys(content)) allTypes.add(t);
  for (const t of extractArrayMembers(content)) allTypes.add(t);

  return Array.from(allTypes);
}

/**
 * Determines which file context the current edit is in, so we can
 * provide targeted advice about what other files need updating.
 */
function identifyFileContext(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/").toLowerCase();

  if (normalized.includes("componentrenderer")) return "ComponentRenderer";
  if (normalized.includes("componentstab")) return "ComponentsTab";
  if (normalized.includes("component-registry")) return "component-registry";
  if (normalized.includes("types/canvas") || normalized.includes("canvas.ts"))
    return "canvas-types";

  return "unknown";
}

/**
 * Checks if the content contains indicators that a new type is being
 * added rather than just modifying existing ones.
 */
function hasNewTypeIndicators(content: string): boolean {
  const lines = content.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();

    // New union member being added (line contains | 'NewType' pattern)
    if (/\|\s*["'][A-Z][a-zA-Z0-9]+["']/.test(trimmed)) {
      return true;
    }

    // New case in switch
    if (/case\s+["'][A-Z][a-zA-Z0-9]+["']\s*:/.test(trimmed)) {
      return true;
    }

    // New key in an object/registry
    if (/^\s*["']?[A-Z][a-zA-Z0-9]+["']?\s*:\s*\{/.test(trimmed)) {
      return true;
    }

    // DEFAULT_SIZES addition
    if (/DEFAULT_SIZES/.test(trimmed) && /[A-Z][a-zA-Z0-9]+/.test(trimmed)) {
      return true;
    }
  }

  return false;
}

/**
 * Main hook function.
 */
export default function componentRegistryGuard(input: HookInput): HookResult {
  const { filePath, content } = input;

  // Only validate in-scope files
  if (!isInScope(filePath)) {
    return { status: "pass" };
  }

  // No content to validate
  if (!content || content.trim().length === 0) {
    return { status: "pass" };
  }

  // Check if content shows signs of adding new component types
  if (!hasNewTypeIndicators(content)) {
    return { status: "pass" };
  }

  const detectedTypes = detectNewComponentTypes(content);
  if (detectedTypes.length === 0) {
    return { status: "pass" };
  }

  const fileContext = identifyFileContext(filePath);
  const otherLocations = REGISTRATION_LOCATIONS.filter((loc) => {
    const locLower = loc.toLowerCase();
    if (fileContext === "canvas-types" && locLower.includes("canvas.ts"))
      return false;
    if (
      fileContext === "ComponentRenderer" &&
      locLower.includes("componentrenderer")
    )
      return false;
    if (fileContext === "ComponentsTab" && locLower.includes("componentstab"))
      return false;
    if (
      fileContext === "component-registry" &&
      locLower.includes("component-registry")
    )
      return false;
    return true;
  });

  const typesList = detectedTypes.slice(0, 10).join(", ");
  const locationsList = REGISTRATION_LOCATIONS.map(
    (loc, i) => `  ${i + 1}) ${loc}`,
  ).join("\n");

  const message = [
    `[component-registry-guard] New component type detected: ${typesList}`,
    "",
    `You are editing: ${fileContext} (${filePath.replace(/\\/g, "/").split("/").pop()})`,
    "",
    "Remember to register it in ALL required locations:",
    locationsList,
    "",
    otherLocations.length > 0
      ? `The following locations may still need updating:\n${otherLocations.map((l) => `  -> ${l}`).join("\n")}`
      : "All locations appear to be covered by this file.",
    "",
    "Missing any registration point will cause the component to be unavailable",
    "in parts of the Layout Builder or Playground.",
  ].join("\n");

  return { status: "warn", message };
}

// CLI entry point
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
      const result = componentRegistryGuard(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(
        `[component-registry-guard] Failed to parse input: ${err}`,
      );
      process.exit(0);
    }
  });
}
