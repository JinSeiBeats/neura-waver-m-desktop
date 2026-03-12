/**
 * DATEV Kontenbeschriftungen export (account labels).
 *
 * Generates a simple semicolon-delimited list of account numbers
 * and their descriptions for import into DATEV.
 *
 * TODO: Port full implementation from Python in Phase 2.
 */

/**
 * Format a list of account definitions as DATEV Kontenbeschriftungen.
 *
 * @param konten - Array of account number/label pairs
 * @returns Semicolon-separated lines: "kontonummer;bezeichnung"
 */
export function formatKontenbeschriftungen(
  konten: { kontonummer: string; bezeichnung: string }[],
): string {
  const lines = konten.map((k) => `${k.kontonummer};${k.bezeichnung}`);
  return lines.join("\n");
}
