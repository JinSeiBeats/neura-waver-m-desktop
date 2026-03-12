// ---------------------------------------------------------------------------
// @mw/devtools-manager — MCP config generator
// ---------------------------------------------------------------------------
// Generates .claude/mcp.json entries for active Chrome DevTools instances.
// Used by `mw setup` or the control plane's /mcp-config endpoint to give
// Claude Code agents access to browser instances via chrome-devtools-mcp.
// ---------------------------------------------------------------------------

import type { ChromeInstance } from "./types.js";

export interface McpServerEntry {
  command: string;
  args: string[];
}

export interface McpConfig {
  mcpServers: Record<string, McpServerEntry>;
}

/**
 * Generate MCP server config entries for a set of Chrome instances.
 *
 * Each instance gets a `chrome-devtools-{id}` server entry pointing to
 * its CDP port via the `chrome-devtools-mcp` npm package.
 *
 * @param instances - Active Chrome instances from the pool
 * @param host - Host address for CDP connections (default: '127.0.0.1')
 * @returns MCP config object ready to merge into .claude/mcp.json
 *
 * @example
 * ```ts
 * const instances = await client.getPool();
 * const mcpConfig = generateMcpConfig(instances);
 * // Write to .claude/mcp.json or merge with existing config
 * ```
 */
export function generateMcpConfig(
  instances: ChromeInstance[],
  host = "127.0.0.1",
): McpConfig {
  const servers: Record<string, McpServerEntry> = {};

  for (const inst of instances) {
    if (inst.status === "ready" || inst.status === "busy") {
      servers[`chrome-devtools-${inst.id}`] = {
        command: "npx",
        args: [
          "-y",
          "chrome-devtools-mcp",
          "--browserUrl",
          `http://${host}:${inst.port}`,
        ],
      };
    }
  }

  return { mcpServers: servers };
}

/**
 * Merge generated MCP config with an existing config object.
 * Preserves non-devtools entries, updates/adds devtools entries.
 */
export function mergeMcpConfig(
  existing: McpConfig,
  generated: McpConfig,
): McpConfig {
  // Remove old chrome-devtools-* entries
  const filtered: Record<string, McpServerEntry> = {};
  for (const [key, value] of Object.entries(existing.mcpServers)) {
    if (!key.startsWith("chrome-devtools-")) {
      filtered[key] = value;
    }
  }

  return {
    mcpServers: {
      ...filtered,
      ...generated.mcpServers,
    },
  };
}
