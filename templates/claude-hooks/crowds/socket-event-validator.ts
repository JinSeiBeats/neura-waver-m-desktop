/**
 * socket-event-validator.ts
 *
 * Claude Code pre-tool hook for crowds ecosystem.
 * Warns when Socket.io event handlers lack Zod schema validation.
 * Every .on('event', handler) must validate the incoming payload before use.
 *
 * Strictness: WARN (validation gaps are dangerous but may need context to fix)
 * Triggers: Write|Edit to gateway, socket, or event handler files
 */

interface HookResult {
  status: "pass" | "warn" | "block";
  message?: string;
}

interface HookInput {
  filePath: string;
  content?: string;
}

interface UnvalidatedHandler {
  event: string;
  line: number;
  lineContent: string;
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * Pattern to detect Socket.io event handler registrations.
 * Matches: socket.on('event', ...), this.server.on('event', ...), etc.
 */
const SOCKET_ON_PATTERN = /\.on\s*\(\s*['"`]([^'"`]+)['"`]\s*,/g;

/**
 * Patterns that indicate Zod validation is present in the handler vicinity.
 * We check a window of lines after the .on() call.
 */
const VALIDATION_PATTERNS = [
  /\.parse\s*\(/,        // schema.parse(data)
  /\.safeParse\s*\(/,    // schema.safeParse(data)
  /z\.\w+\(\)/,          // z.object(), z.string(), etc.
  /zodSchema/i,           // named zodSchema variable
  /Schema\.parse/,        // SomeSchema.parse(...)
  /validateWith\s*\(/,   // custom validation wrapper
  /ZodError/,            // ZodError catch
];

/**
 * Events that are allowed without payload validation (no data expected).
 */
const VALIDATION_EXEMPT_EVENTS = new Set([
  "connect",
  "disconnect",
  "disconnecting",
  "error",
  "ping",
  "pong",
  "reconnect",
  "reconnect_attempt",
  "reconnect_error",
  "reconnect_failed",
  "connection",
]);

// ============================================================================
// Helpers
// ============================================================================

function isGatewayFile(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  return (
    normalized.includes("/gateway/") ||
    normalized.includes("/socket/") ||
    normalized.includes(".gateway.ts") ||
    normalized.includes(".events.ts") ||
    normalized.includes("socket-handler") ||
    normalized.includes("event-handler")
  );
}

/**
 * Check if a window of lines following the .on() declaration contains
 * Zod validation patterns. Looks ahead up to 20 lines.
 */
function hasValidationNearby(lines: string[], startLine: number): boolean {
  const windowEnd = Math.min(startLine + 20, lines.length);
  const window = lines.slice(startLine, windowEnd).join("\n");
  return VALIDATION_PATTERNS.some((p) => p.test(window));
}

function findUnvalidatedHandlers(content: string): UnvalidatedHandler[] {
  const violations: UnvalidatedHandler[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip comments
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) {
      continue;
    }

    // Find .on('event', ...) patterns
    let match: RegExpExecArray | null;
    const pattern = /\.on\s*\(\s*['"`]([^'"`]+)['"`]\s*,/g;
    while ((match = pattern.exec(line)) !== null) {
      const eventName = match[1];

      // Skip exempt events (no payload)
      if (VALIDATION_EXEMPT_EVENTS.has(eventName)) {
        continue;
      }

      // Check if validation exists in the surrounding lines
      if (!hasValidationNearby(lines, i)) {
        violations.push({
          event: eventName,
          line: i + 1,
          lineContent: trimmed.slice(0, 100),
        });
      }
    }
  }

  return violations;
}

function formatMessage(violations: UnvalidatedHandler[]): string {
  const parts: string[] = [
    "=== Socket Event Validator: Missing Zod Validation ===",
    "",
    `Found ${violations.length} event handler(s) without payload validation:`,
    "",
  ];

  for (const v of violations) {
    parts.push(`  Line ${v.line}: .on('${v.event}', ...) — ${v.lineContent}`);
  }

  parts.push("");
  parts.push("Each event handler must validate its payload with Zod before use:");
  parts.push("");
  parts.push("  socket.on('my-event', (data) => {");
  parts.push("    const payload = MyEventSchema.parse(data);  // or safeParse");
  parts.push("    // use payload safely");
  parts.push("  });");
  parts.push("");
  parts.push("Define event schemas in src/gateway/schemas/ and import them in your gateway.");

  return parts.join("\n");
}

// ============================================================================
// Main Hook
// ============================================================================

export default function socketEventValidator(input: HookInput): HookResult {
  const filePath = (input.filePath || "").replace(/\\/g, "/");

  if (!isGatewayFile(filePath)) {
    return { status: "pass" };
  }

  const content = input.content || "";
  if (!content) {
    return { status: "pass" };
  }

  const violations = findUnvalidatedHandlers(content);

  if (violations.length === 0) {
    return { status: "pass" };
  }

  const message = formatMessage(violations);
  process.stderr.write(`\n[socket-event-validator] ${message}\n`);

  return { status: "warn", message };
}

// ============================================================================
// CLI Entry Point
// ============================================================================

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
      const result = socketEventValidator(input);
      if (result.status === "block") {
        process.stderr.write(result.message || "Blocked");
        process.exit(2);
      } else if (result.status === "warn") {
        process.stderr.write(result.message || "Warning");
      }
      process.exit(0);
    } catch (err) {
      process.stderr.write(`[socket-event-validator] Failed to parse input: ${err}`);
      process.exit(0);
    }
  });
}
