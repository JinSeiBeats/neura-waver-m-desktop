/**
 * Base HTTP client with rate limiting, retry, and timeout handling.
 *
 * All network adapters extend this class to get consistent HTTP behavior.
 * Uses native fetch() -- no axios dependency.
 */

import type { AdapterLogger, NetworkCredentials } from "./types";

// ==================== DEFAULTS ====================

/** Default request timeout: 2 minutes */
const DEFAULT_TIMEOUT_MS = 120_000;

/** Maximum retry attempts for failed requests */
const MAX_RETRIES = 3;

/** Base retry delay in milliseconds */
const RETRY_DELAY_MS = 5_000;

/** Retry backoff multiplier */
const RETRY_BACKOFF = 2;

// ==================== SILENT LOGGER ====================

const silentLogger: AdapterLogger = {
  debug() {},
  info() {},
  warn() {},
  error() {},
};

// ==================== BASE CLIENT ====================

export abstract class BaseAdapterClient {
  protected logger: AdapterLogger;
  private lastRequestTime = 0;

  constructor(logger?: AdapterLogger) {
    this.logger = logger ?? silentLogger;
  }

  /**
   * Override in subclasses to set network-specific rate limits.
   * @returns Minimum delay between requests in milliseconds.
   */
  protected getRateLimitDelay(): number {
    return 1_000;
  }

  /**
   * Rate-limited fetch with retry and exponential backoff.
   *
   * Handles:
   * - Rate limiting (429) with Retry-After header support
   * - Server errors (502/503/504) with retry
   * - Timeout via AbortController
   * - Exponential backoff between retries
   */
  protected async fetchWithRetry(
    url: string,
    options: RequestInit = {},
    credentials?: NetworkCredentials,
  ): Promise<Response> {
    await this.rateLimit();

    const timeout = credentials?.timeout
      ? Number(credentials.timeout)
      : DEFAULT_TIMEOUT_MS;

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        this.logger.debug(`Fetching (attempt ${attempt}/${MAX_RETRIES}): ${url.substring(0, 120)}`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            "User-Agent": "MasterWeaver/1.0",
            ...options.headers,
          },
        });

        clearTimeout(timeoutId);

        // Rate limited -- respect Retry-After
        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get("Retry-After") || "5", 10);
          const backoffMs = Math.max(
            retryAfter * 1_000,
            RETRY_DELAY_MS * Math.pow(RETRY_BACKOFF, attempt),
          );
          this.logger.warn(`Rate limited (429), backing off ${backoffMs}ms`);
          await this.sleep(backoffMs);
          continue;
        }

        // Server errors -- retry with backoff
        if (response.status >= 500 && response.status < 600) {
          const backoffMs = RETRY_DELAY_MS * Math.pow(RETRY_BACKOFF, attempt);
          this.logger.warn(`Server error (${response.status}), retrying in ${backoffMs}ms`);
          await this.sleep(backoffMs);
          continue;
        }

        // Auth failures -- do not retry
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            `Authentication failed (${response.status}): ${response.statusText}`,
          );
        }

        // Other client errors -- do not retry
        if (!response.ok) {
          const body = await response.text().catch(() => "");
          throw new Error(`HTTP ${response.status} ${response.statusText}: ${body}`);
        }

        this.lastRequestTime = Date.now();
        return response;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        const isAbort = lastError.name === "AbortError";
        if (isAbort) {
          this.logger.warn(`Request timed out for ${url.substring(0, 80)}`);
        }

        if (attempt < MAX_RETRIES) {
          const backoffMs = RETRY_DELAY_MS * Math.pow(RETRY_BACKOFF, attempt - 1);
          this.logger.warn(
            `Request failed: ${lastError.message} -- retrying in ${backoffMs}ms (attempt ${attempt}/${MAX_RETRIES})`,
          );
          await this.sleep(backoffMs);
        }
      }
    }

    throw new Error(
      `Failed to fetch ${url.substring(0, 120)} after ${MAX_RETRIES} attempts: ${lastError?.message}`,
    );
  }

  /**
   * Make a POST request with JSON body.
   */
  protected async postJson<T>(
    url: string,
    body: Record<string, unknown>,
    headers: Record<string, string>,
    credentials?: NetworkCredentials,
  ): Promise<T> {
    const response = await this.fetchWithRetry(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...headers,
        },
        body: JSON.stringify(body),
      },
      credentials,
    );

    return (await response.json()) as T;
  }

  // ==================== RATE LIMITING ====================

  private async rateLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequestTime;
    const delay = this.getRateLimitDelay();

    if (elapsed < delay && this.lastRequestTime > 0) {
      const waitTime = delay - elapsed;
      this.logger.debug(`Rate limiting: waiting ${waitTime}ms`);
      await this.sleep(waitTime);
    }

    this.lastRequestTime = Date.now();
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Parse a price string into cents (integer).
 *
 * Handles various international formats:
 * - "24.99" -> 2499
 * - "1.234,56" -> 123456  (German thousands separator)
 * - "EUR 24.99" -> 2499
 * - "24,99" -> 2499        (European decimal comma)
 * - "$1,234.56" -> 123456
 */
export function parsePriceToCents(priceStr: string | number | undefined | null): number {
  if (priceStr == null) return 0;
  if (typeof priceStr === "number") return Math.round(priceStr * 100);

  // Strip currency codes/symbols and whitespace
  let cleaned = priceStr
    .replace(/[A-Z]{3}\s*/g, "")
    .replace(/[€$£¥\s]/g, "")
    .trim();

  if (!cleaned) return 0;

  // Handle comma as decimal separator (European format)
  if (cleaned.includes(",") && cleaned.includes(".")) {
    // Thousands separator format: 1.234,56 -> 1234.56
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (cleaned.includes(",")) {
    cleaned = cleaned.replace(",", ".");
  }

  const value = parseFloat(cleaned);
  if (isNaN(value)) return 0;
  return Math.round(value * 100);
}

/**
 * Generate a URL-safe slug from a string.
 * Handles German umlauts and special characters.
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[äÄ]/g, "ae")
    .replace(/[öÖ]/g, "oe")
    .replace(/[üÜ]/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Build a Basic Auth header from account + token.
 */
export function buildBasicAuth(accountSid: string, authToken: string): string {
  // Use btoa for universal compatibility (Node 16+ and browsers)
  const encoded = typeof Buffer !== "undefined"
    ? Buffer.from(`${accountSid}:${authToken}`).toString("base64")
    : btoa(`${accountSid}:${authToken}`);
  return `Basic ${encoded}`;
}
