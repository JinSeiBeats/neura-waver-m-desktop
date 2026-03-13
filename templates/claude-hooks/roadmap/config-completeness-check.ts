/**
 * Config Completeness Check (Roadmap Ecosystem)
 *
 * Pre-write hook that validates roadmap-config.ts files contain all required
 * fields of the RoadmapConfig type. Warns on missing fields so they are
 * caught before commit rather than at runtime.
 *
 * Required fields: name, ecosystem, phases, features, infrastructure
 * Infrastructure sub-fields: deployment, services
 *
 * Exit codes: 0 = pass/warn, 2 = block (hard errors only)
 */

interface HookInput {
  filePath: string;
  content?: string;
}

const REQUIRED_TOP_LEVEL = ["name", "ecosystem", "phases", "features", "infrastructure"];
const REQUIRED_INFRASTRUCTURE = ["deployment", "services"];

function normalizePath(fp: string): string {
  return fp.replace(/\\/g, "/");
}

function isRoadmapConfig(filePath: string): boolean {
  const normalized = normalizePath(filePath);
  return (
    normalized.endsWith("roadmap-config.ts") &&
    normalized.includes("/apps/roadmap-")
  );
}

function checkMissingFields(content: string): { missing: string[]; warnings: string[] } {
  const missing: string[] = [];
  const warnings: string[] = [];

  // Check top-level required fields
  for (const field of REQUIRED_TOP_LEVEL) {
    // Look for field as object key: "field:" or "field :"
    const fieldPattern = new RegExp(`\\b${field}\\s*:`);
    if (!fieldPattern.test(content)) {
      missing.push(field);
    }
  }

  // Check infrastructure sub-fields (only if infrastructure block exists)
  if (!missing.includes("infrastructure")) {
    for (const subfield of REQUIRED_INFRASTRUCTURE) {
      const subfieldPattern = new RegExp(`\\b${subfield}\\s*:`);
      if (!subfieldPattern.test(content)) {
        missing.push(`infrastructure.${subfield}`);
      }
    }
  }

  // Warn if ecosystem value looks like it might be hardcoded wrong
  const ecosystemMatch = content.match(/ecosystem\s*:\s*['"]([^'"]+)['"]/);
  if (ecosystemMatch) {
    const value = ecosystemMatch[1];
    const validEcosystems = [
      "finder", "odyn", "dashboard", "crowds", "etd",
      "admin", "feedback", "devtools", "design", "affiliate", "roadmap",
    ];
    if (!validEcosystems.includes(value)) {
      warnings.push(`ecosystem value '${value}' is not a known ecosystem key`);
    }
  }

  // Warn if phases is an empty array
  if (/phases\s*:\s*\[\s*\]/.test(content)) {
    warnings.push("phases array is empty — add at least one phase");
  }

  // Warn if features is an empty array
  if (/features\s*:\s*\[\s*\]/.test(content)) {
    warnings.push("features array is empty — declare active features");
  }

  return { missing, warnings };
}

function main(): void {
  let inputData = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    inputData += chunk;
  });
  process.stdin.on("end", () => {
    try {
      const raw = JSON.parse(inputData);
      const ti = raw.tool_input ?? raw;
      const filePath: string = ti.file_path ?? ti.filePath ?? "";
      const content: string = ti.content ?? ti.new_string ?? "";

      if (!isRoadmapConfig(filePath)) {
        process.exit(0);
      }

      if (!content) {
        process.exit(0);
      }

      const { missing, warnings } = checkMissingFields(content);

      if (missing.length === 0 && warnings.length === 0) {
        process.exit(0);
      }

      const lines: string[] = ["[config-completeness-check] Issues in roadmap-config.ts:", ""];

      if (missing.length > 0) {
        lines.push(`Missing required fields (${missing.length}):`);
        for (const field of missing) {
          lines.push(`  - ${field}`);
        }
        lines.push("");
        lines.push("RoadmapConfig must include all required fields:");
        lines.push("  name, ecosystem, phases, features,");
        lines.push("  infrastructure.deployment, infrastructure.services");
      }

      if (warnings.length > 0) {
        lines.push(`Warnings (${warnings.length}):`);
        for (const w of warnings) {
          lines.push(`  - ${w}`);
        }
      }

      process.stderr.write(lines.join("\n"));

      // Block if required fields are missing — only warn for advisory issues
      if (missing.length > 0) {
        process.exit(2);
      }

      process.exit(0);
    } catch (err) {
      process.stderr.write(`[config-completeness-check] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}

main();
