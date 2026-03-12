/**
 * Device-Key Compliance Hook (master-weaver-ODYN)
 *
 * Pre-write hook that checks if files in packages/ contain
 * hardcoded device terms. Shared code must use DeviceConfig
 * abstractions instead.
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

// Known device keys — extend as new devices are added
const DEVICE_KEYS = ["odyn-koffer", "odyn-drone", "odyn-original"];

// Blocked terms: device-specific names that must not appear in shared packages
const BLOCKED_TERMS: Array<{ pattern: RegExp; label: string }> = [
  // odyn-koffer variants
  { pattern: /\bkoffer\b/i, label: "koffer" },
  { pattern: /\bodyn[_-]koffer\b/i, label: "odyn-koffer" },
  { pattern: /\bKOFFER_CONFIG\b/, label: "KOFFER_CONFIG" },
  // odyn-drone variants (future device)
  { pattern: /\bdrone\b/i, label: "drone" },
  { pattern: /\bodyn[_-]drone\b/i, label: "odyn-drone" },
  // odyn-original variants
  { pattern: /\bodyn[_-]original\b/i, label: "odyn-original" },
  { pattern: /\bORIGINAL_CONFIG\b/, label: "ORIGINAL_CONFIG" },
];

// Paths where device terms ARE allowed
const ALLOWED_PATH_PATTERNS = [
  /^devices\//,
  /^templates\//,
  /^\.claude\//,
  /^CLAUDE\.md$/,
  /\.md$/,
  /^tools\//,
];

function normalizePath(fp: string): string {
  return fp.replace(/\\/g, "/").replace(/^.*master-weaver-ODYN\//, "");
}

function isAllowedPath(relPath: string): boolean {
  return ALLOWED_PATH_PATTERNS.some((p) => p.test(relPath));
}

function isPackagesPath(relPath: string): boolean {
  return /^packages\//.test(relPath);
}

export default function deviceKeyHook(input: HookInput): HookResult {
  const relPath = normalizePath(input.filePath);
  const content = input.content || "";

  // Only check files in packages/
  if (!isPackagesPath(relPath)) return { status: "pass" };

  // Allow files in explicitly allowed paths (shouldn't overlap with packages/, but safety)
  if (isAllowedPath(relPath)) return { status: "pass" };

  // Check content for blocked device terms
  const violations: string[] = [];
  for (const { pattern, label } of BLOCKED_TERMS) {
    if (pattern.test(content)) {
      violations.push(label);
    }
  }

  if (violations.length > 0) {
    const msg = `BLOCKED: Hardcoded device term(s) [${violations.join(", ")}] found in shared package '${relPath}'. Use DeviceConfig abstraction instead.`;
    console.error(`\n[device-key-hook] ${msg}\n`);
    return { status: "block", message: msg };
  }

  return { status: "pass" };
}

if (require.main === module) {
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
      const result = deviceKeyHook(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      console.error("[device-key-hook] Parse error:", err);
      process.exit(0);
    }
  });
}
