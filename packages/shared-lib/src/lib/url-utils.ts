/**
 * Sanitize a URL to only allow http: and https: protocols.
 * Returns empty string for invalid, empty, or dangerous URLs (javascript:, data:, etc).
 */
export function sanitizeUrl(url: string): string {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return url;
    return "";
  } catch {
    return "";
  }
}
