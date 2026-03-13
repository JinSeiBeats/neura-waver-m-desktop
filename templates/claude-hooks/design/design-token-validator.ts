/**
 * design-token-validator.ts
 *
 * Claude Code pre-tool hook for design ecosystem.
 * Validates HSL token format in theme/preset/token files.
 *
 * Strictness: WARN (non-blocking, educates juniors on correct token format)
 * Triggers: Write|Edit to files containing: defaults.ts, theme, preset, tokens, colors
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

const THEME_PATH_PATTERNS = [
  /defaults\.ts$/i,
  /theme/i,
  /preset/i,
  /tokens/i,
  /colors/i,
];

const STANDARD_TOKENS = [
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "muted",
  "muted-foreground",
  "border",
  "input",
  "ring",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
];

/**
 * Checks whether a file path matches theme-related patterns.
 */
function isThemeFile(filePath: string): boolean {
  return THEME_PATH_PATTERNS.some((pattern) => pattern.test(filePath));
}

/**
 * Validates a single HSL triplet string.
 * Expected format: "H S% L%" where H is 0-360, S is 0-100%, L is 0-100%.
 * Returns an array of warning messages for any issues found.
 */
function validateHslTriplet(
  value: string,
  tokenName: string,
): string[] {
  const warnings: string[] = [];
  const trimmed = value.trim();

  // Check for hsl() wrapper — tokens should be raw triplets
  if (/hsl\s*\(/i.test(trimmed)) {
    warnings.push(
      `Token "${tokenName}": Found hsl() wrapper. Use raw triplet format "H S% L%" instead (CSS applies hsl() at runtime).`,
    );
    return warnings;
  }

  // Check for rgb/hex colors
  if (/rgb\s*\(/i.test(trimmed) || /rgba\s*\(/i.test(trimmed)) {
    warnings.push(
      `Token "${tokenName}": Found rgb/rgba color. Convert to HSL triplet format "H S% L%".`,
    );
    return warnings;
  }

  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) {
    warnings.push(
      `Token "${tokenName}": Found hex color "${trimmed}". Convert to HSL triplet format "H S% L%".`,
    );
    return warnings;
  }

  // Parse the triplet: expect "H S% L%"
  const parts = trimmed.split(/\s+/);
  if (parts.length !== 3) {
    // Not a recognizable triplet — skip without warning (could be a non-color value)
    return warnings;
  }

  const [hRaw, sRaw, lRaw] = parts;

  // Validate H (hue): should be a number 0-360, no % sign
  const h = parseFloat(hRaw);
  if (!isNaN(h) && h > 360) {
    warnings.push(
      `Token "${tokenName}": Hue value ${h} exceeds 360. Valid range is 0-360.`,
    );
  }

  // Validate S (saturation): should end with %
  if (!sRaw.endsWith("%")) {
    warnings.push(
      `Token "${tokenName}": Saturation "${sRaw}" is missing % sign. Expected format: "H S% L%".`,
    );
  } else {
    const s = parseFloat(sRaw);
    if (!isNaN(s) && s > 100) {
      warnings.push(
        `Token "${tokenName}": Saturation ${s}% exceeds 100%. Valid range is 0-100%.`,
      );
    }
  }

  // Validate L (lightness): should end with %
  if (!lRaw.endsWith("%")) {
    warnings.push(
      `Token "${tokenName}": Lightness "${lRaw}" is missing % sign. Expected format: "H S% L%".`,
    );
  } else {
    const l = parseFloat(lRaw);
    if (!isNaN(l) && l > 100) {
      warnings.push(
        `Token "${tokenName}": Lightness ${l}% exceeds 100%. Valid range is 0-100%.`,
      );
    }
  }

  return warnings;
}

/**
 * Extracts token assignments from file content and validates them.
 * Looks for patterns like:
 *   "primary": "262 83% 58%"
 *   primary: "262 83% 58%"
 *   --primary: 262 83% 58%;
 */
function validateTokensInContent(content: string): string[] {
  const warnings: string[] = [];

  // Build a regex that matches any of the 19 standard token names as keys
  // Handles: "token-name": "value", token-name: "value", --token-name: value;
  for (const token of STANDARD_TOKENS) {
    const escapedToken = token.replace(/-/g, "\\-");

    // Pattern 1: JS/TS object property — "token": "value" or token: "value"
    const jsPatterns = [
      new RegExp(
        `["']?${escapedToken}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`,
        "gi",
      ),
    ];

    // Pattern 2: CSS custom property — --token: value;
    const cssPattern = new RegExp(
      `--${escapedToken}\\s*:\\s*([^;]+);`,
      "gi",
    );

    const allPatterns = [...jsPatterns, cssPattern];

    for (const pattern of allPatterns) {
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(content)) !== null) {
        const value = match[1];
        if (value) {
          const tokenWarnings = validateHslTriplet(value, token);
          warnings.push(...tokenWarnings);
        }
      }
    }
  }

  // General scan: detect any hsl()/rgb()/hex in what looks like token definitions
  // even for non-standard token names
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Check for hsl() wrappers in any assignment context (not just standard tokens)
    if (
      /["']?\w[\w-]*["']?\s*:\s*["'`]?\s*hsl\s*\(/i.test(line) &&
      !warnings.some((w) => w.includes("hsl() wrapper"))
    ) {
      warnings.push(
        `Line ${lineNum}: Found hsl() wrapper in token definition. Use raw triplet format "H S% L%".`,
      );
    }
  }

  return warnings;
}

/**
 * Main hook function.
 */
export default function designTokenValidator(input: HookInput): HookResult {
  const { filePath, content } = input;

  // Only validate theme-related files
  if (!isThemeFile(filePath)) {
    return { status: "pass" };
  }

  // No content to validate
  if (!content || content.trim().length === 0) {
    return { status: "pass" };
  }

  const warnings = validateTokensInContent(content);

  if (warnings.length === 0) {
    return { status: "pass" };
  }

  const message = [
    `[design-token-validator] Found ${warnings.length} token format issue(s):`,
    ...warnings.map((w) => `  - ${w}`),
    "",
    "Design tokens should use raw HSL triplet format: \"H S% L%\" (e.g., \"262 83% 58%\").",
    "The CSS hsl() function is applied at the usage site, not in token definitions.",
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
      const result = designTokenValidator(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[design-token-validator] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
