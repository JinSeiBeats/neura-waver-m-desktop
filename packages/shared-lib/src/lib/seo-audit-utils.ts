export interface AuditCheck {
  id: string;
  name: string;
  status: "pass" | "warn" | "fail";
  message: string;
  value?: string | number;
}

/**
 * Parse the `results` JSON from a stored audit row into an AuditCheck array.
 * Handles both `{ checks: [...] }` wrapper and direct array formats.
 */
export function parseChecks(results: unknown): AuditCheck[] {
  try {
    const parsed = typeof results === "string" ? JSON.parse(results) : results;
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.checks)) return parsed.checks;
    return [];
  } catch {
    return [];
  }
}
