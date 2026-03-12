/**
 * CAD Safety Hook (master-weaver-ODYN)
 *
 * Pre-write hook that validates SCAD file changes:
 * - Warns when editing dimensions.scad (affects all assemblies)
 * - Warns when editing packages/cad-lib/ (affects all devices)
 * - Blocks deletion of dimensions.scad files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

function normalizePath(fp: string): string {
  return fp.replace(/\\/g, "/").replace(/^.*master-weaver-ODYN\//, "");
}

export default function cadSafetyHook(input: HookInput): HookResult {
  const relPath = normalizePath(input.filePath);
  const content = input.content || "";

  // Block deletion of dimensions.scad (empty content write = deletion attempt)
  if (/dimensions\.scad$/.test(relPath) && content.trim() === "") {
    const msg = "BLOCKED: Cannot delete or empty dimensions.scad — it is the single source of truth for device dimensions.";
    console.error(`\n[cad-safety-hook] ${msg}\n`);
    return { status: "block", message: msg };
  }

  const warnings: string[] = [];

  // Warn when editing dimensions.scad
  if (/dimensions\.scad$/.test(relPath)) {
    warnings.push(
      "WARNING: Editing dimensions.scad — this is the single source of truth for device dimensions and affects ALL assemblies. Verify SPECIFICATION.md stays in sync."
    );
  }

  // Warn when editing shared CAD library
  if (/^packages\/cad-lib\//.test(relPath) && /\.scad$/.test(relPath)) {
    warnings.push(
      "WARNING: Editing shared CAD library (packages/cad-lib/) — changes affect ALL devices. Run full render verification after editing."
    );
  }

  if (warnings.length > 0) {
    for (const w of warnings) console.warn(`[cad-safety-hook] ${w}`);
    return { status: "warn", message: warnings.join("\n") };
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
      const result = cadSafetyHook(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      console.error("[cad-safety-hook] Parse error:", err);
      process.exit(0);
    }
  });
}
