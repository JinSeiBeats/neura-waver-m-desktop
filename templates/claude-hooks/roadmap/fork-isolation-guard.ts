/**
 * Fork Isolation Guard (Roadmap Ecosystem)
 *
 * Pre-write hook that warns when a fork-specific app imports directly
 * from another fork (e.g. apps/roadmap-finder importing from apps/roadmap-odyn).
 *
 * Forks must only import from:
 *   - @roadmap/shared
 *   - @roadmap/shared-api
 *   - @roadmap/config
 *   - @roadmap/tsconfig
 *   - Their own local files
 *
 * Exit codes: 0 = pass, 2 = block
 */

interface HookInput {
  filePath: string;
  content?: string;
}

// All known fork directory names
const FORK_DIRS = [
  "roadmap-finder",
  "roadmap-odyn",
  "roadmap-dashboard",
  "roadmap-crowds",
  "roadmap-etd",
  "roadmap-admin",
  "roadmap-feedback",
  "roadmap-devtools",
  "roadmap-design",
  "roadmap-affiliate",
  "roadmap-vite",
  "roadmap-api",
  "roadmap-worker",
];

function normalizePath(fp: string): string {
  return fp.replace(/\\/g, "/");
}

/**
 * Detect which fork this file belongs to (if any)
 */
function detectFork(filePath: string): string | null {
  const normalized = normalizePath(filePath);
  for (const fork of FORK_DIRS) {
    if (normalized.includes(`/apps/${fork}/`)) {
      return fork;
    }
  }
  return null;
}

/**
 * Find cross-fork imports in content
 */
function findCrossForkImports(
  content: string,
  currentFork: string
): string[] {
  const violations: string[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Match import/require statements
    const importMatch = line.match(/(?:import|require)\s*(?:.*from\s*)?['"]([^'"]+)['"]/);
    if (!importMatch) continue;

    const importPath = importMatch[1];

    // Check if importing from another fork's apps directory
    for (const fork of FORK_DIRS) {
      if (fork === currentFork) continue;

      // Relative path crossing into another fork
      if (
        importPath.includes(`/apps/${fork}/`) ||
        importPath.includes(`../../../apps/${fork}`) ||
        importPath.includes(`../../${fork}/`)
      ) {
        violations.push(`Line ${i + 1}: '${line.trim()}' — imports from '${fork}'`);
      }
    }
  }

  return violations;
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

      // Only check TypeScript/JavaScript files
      if (!/\.(ts|tsx|js|jsx)$/.test(filePath)) {
        process.exit(0);
      }

      const currentFork = detectFork(filePath);
      if (!currentFork) {
        // Not inside a fork directory — skip
        process.exit(0);
      }

      if (!content) {
        process.exit(0);
      }

      const violations = findCrossForkImports(content, currentFork);

      if (violations.length === 0) {
        process.exit(0);
      }

      const msg = [
        `[fork-isolation-guard] Cross-fork imports detected in '${currentFork}':`,
        "",
        ...violations.map((v) => `  ${v}`),
        "",
        "Forks must not import directly from other forks.",
        "Use @roadmap/shared for code that multiple forks need.",
        "",
        "Correct pattern:",
        '  import { SharedSection } from "@roadmap/shared"',
        '  import type { RoadmapConfig } from "@roadmap/config"',
      ].join("\n");

      process.stderr.write(msg);
      process.exit(2);
    } catch (err) {
      process.stderr.write(`[fork-isolation-guard] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}

main();
