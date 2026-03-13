// ---------------------------------------------------------------------------
// Scrapers barrel export + ScraperRegistry
// ---------------------------------------------------------------------------

import type { BrowserPool, CrawlerConfig } from "../types";
import { BaseDirectoryScraper } from "./base-scraper";
import { AwinDirectoryScraper } from "./awin-directory";
import { ImpactMarketplaceScraper } from "./impact-marketplace";
import { GenericDirectoryScraper } from "./generic-directory";

export { BaseDirectoryScraper } from "./base-scraper";
export { AwinDirectoryScraper } from "./awin-directory";
export { ImpactMarketplaceScraper } from "./impact-marketplace";
export { GenericDirectoryScraper } from "./generic-directory";

// ========================== SCRAPER REGISTRY ==========================

interface RegisteredScraper {
  pattern: RegExp;
  scraper: BaseDirectoryScraper;
}

/**
 * Maps URL patterns to scraper implementations.
 *
 * When the pipeline encounters a directory URL, the registry picks the
 * most specific scraper.  If nothing matches, the generic scraper is used.
 */
export class ScraperRegistry {
  private scrapers: RegisteredScraper[] = [];
  private defaultScraper: GenericDirectoryScraper | undefined;

  /** Register a scraper for URLs matching `urlPattern`. */
  register(urlPattern: RegExp, scraper: BaseDirectoryScraper): void {
    this.scrapers.push({ pattern: urlPattern, scraper });
  }

  /** Set the fallback scraper for unrecognised URLs. */
  setDefault(scraper: GenericDirectoryScraper): void {
    this.defaultScraper = scraper;
  }

  /** Find the best scraper for `url`. Returns `null` if no default is set. */
  getScraper(url: string): BaseDirectoryScraper | null {
    for (const entry of this.scrapers) {
      if (entry.pattern.test(url)) {
        return entry.scraper;
      }
    }
    return this.defaultScraper ?? null;
  }

  /** Get the generic fallback scraper (may be undefined). */
  getDefault(): GenericDirectoryScraper | undefined {
    return this.defaultScraper;
  }

  /** Number of registered specialised scrapers (excluding default). */
  get size(): number {
    return this.scrapers.length;
  }
}

/**
 * Create a registry pre-loaded with AWIN + Impact scrapers and a generic
 * fallback.
 */
export function createDefaultScraperRegistry(
  browser: BrowserPool,
  config: CrawlerConfig,
): ScraperRegistry {
  const registry = new ScraperRegistry();

  // Specialised scrapers keyed by URL patterns.
  registry.register(
    /awin\.(com|de|co\.uk)/i,
    new AwinDirectoryScraper(browser, config),
  );
  registry.register(
    /impact\.com/i,
    new ImpactMarketplaceScraper(browser, config),
  );

  // Generic fallback handles everything else.
  registry.setDefault(new GenericDirectoryScraper(browser, config));

  return registry;
}
