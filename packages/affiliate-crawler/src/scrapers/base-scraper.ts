// ---------------------------------------------------------------------------
// BaseDirectoryScraper — abstract base for all directory scrapers.
//
// Provides rate limiting, retry logic, deduplication, keyword matching,
// and domain exclusion.  Concrete scrapers implement `scrape()`.
// ---------------------------------------------------------------------------

import type {
  BrowserClient,
  BrowserPool,
  CrawlerConfig,
  NavigationResult,
  RawProspect,
} from "../types";

export abstract class BaseDirectoryScraper {
  /** Tracks the last request timestamp per domain for rate limiting. */
  private domainTimestamps = new Map<string, number>();

  constructor(
    protected browser: BrowserPool,
    protected config: CrawlerConfig,
  ) {}

  // ----- Public API -----

  /** Scrape a single directory URL and return discovered prospects. */
  abstract scrape(directoryUrl: string): Promise<RawProspect[]>;

  // ----- Protected helpers for subclasses -----

  /**
   * Execute `fn` after enforcing the per-domain rate limit.
   * Blocks until `config.rateLimitMs` has elapsed since the last request
   * to the same domain.
   */
  protected async withRateLimit<T>(domain: string, fn: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const last = this.domainTimestamps.get(domain) ?? 0;
    const elapsed = now - last;

    if (elapsed < this.config.rateLimitMs) {
      const delay = this.config.rateLimitMs - elapsed;
      await this.sleep(delay);
    }

    this.domainTimestamps.set(domain, Date.now());
    return fn();
  }

  /**
   * Navigate to `url` with up to `maxRetries` attempts.
   * Handles transient failures (network errors, timeouts) gracefully.
   */
  protected async navigateWithRetry(
    client: BrowserClient,
    url: string,
    maxRetries = 3,
  ): Promise<NavigationResult> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const domain = this.extractDomain(url);
        const result = await this.withRateLimit(domain, () => client.navigate(url));
        return result;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        // Don't retry on 4xx client errors — they won't change.
        if (lastError.message.includes("4")) {
          throw lastError;
        }

        // Exponential back-off before retry.
        if (attempt < maxRetries - 1) {
          await this.sleep(Math.min(1000 * 2 ** attempt, 10_000));
        }
      }
    }

    throw lastError ?? new Error(`Navigation to ${url} failed after ${maxRetries} retries`);
  }

  /** Remove duplicate prospects (same root domain). */
  protected deduplicateByDomain(prospects: RawProspect[]): RawProspect[] {
    const seen = new Set<string>();
    return prospects.filter((p) => {
      const domain = this.extractDomain(p.websiteUrl);
      if (seen.has(domain)) return false;
      seen.add(domain);
      return true;
    });
  }

  /** Check whether `text` contains any of the given `keywords` (case-insensitive). */
  protected matchesKeywords(text: string, keywords: string[]): boolean {
    if (keywords.length === 0) return true;
    const lower = text.toLowerCase();
    return keywords.some((kw) => lower.includes(kw.toLowerCase()));
  }

  /** Check if a URL belongs to one of the excluded domains. */
  protected isExcludedDomain(url: string): boolean {
    const domain = this.extractDomain(url);
    return this.config.excludeDomains.some(
      (excluded) => domain === excluded || domain.endsWith(`.${excluded}`),
    );
  }

  /** Generate a UUID-like id (v4-ish, no crypto dep). */
  protected generateId(): string {
    // Simple pseudo-random UUID — good enough for prospect IDs.
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /** Normalise a URL to a bare domain (no protocol, no www., no path). */
  protected extractDomain(url: string): string {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  /** Promise-based sleep. */
  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
