// ---------------------------------------------------------------------------
// @mw/devtools-manager — Internal utilities
// ---------------------------------------------------------------------------

/**
 * Generate a short random ID (12 chars, URL-safe).
 * Avoids the nanoid dependency by using crypto.randomUUID and slicing.
 */
export function nanoid(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
