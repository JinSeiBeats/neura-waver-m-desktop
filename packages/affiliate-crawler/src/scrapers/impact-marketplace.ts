// ---------------------------------------------------------------------------
// ImpactMarketplaceScraper — scrapes the Impact.com brand catalog / marketplace.
//
// Navigates to Impact marketplace pages, extracts program listings, handles
// pagination (including infinite scroll patterns), and returns RawProspect[]
// with source="impact-marketplace".
// ---------------------------------------------------------------------------

import type { BrowserClient, BrowserPool, CrawlerConfig, RawProspect } from "../types";
import { BaseDirectoryScraper } from "./base-scraper";

export class ImpactMarketplaceScraper extends BaseDirectoryScraper {
  constructor(browser: BrowserPool, config: CrawlerConfig) {
    super(browser, config);
  }

  async scrape(directoryUrl: string): Promise<RawProspect[]> {
    const prospects: RawProspect[] = [];
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();
      await this.navigateWithRetry(client, directoryUrl);

      // Impact marketplace may use infinite scroll.
      // We keep scrolling until no new items appear or we hit the limit.
      let previousCount = 0;
      let scrollAttempts = 0;
      const maxScrollAttempts = 30;

      while (scrollAttempts < maxScrollAttempts) {
        const pageProspects = await this.extractPrograms(client, directoryUrl);

        if (
          pageProspects.length <= previousCount ||
          pageProspects.length >= this.config.maxProspectsPerScan
        ) {
          // No new items loaded or we have enough.
          prospects.push(...pageProspects);
          break;
        }

        previousCount = pageProspects.length;

        // Attempt to load more items via scroll or pagination button.
        const loadedMore = await this.loadMoreItems(client);
        if (!loadedMore) {
          prospects.push(...pageProspects);
          break;
        }

        scrollAttempts++;
      }

      // If we exhausted scroll attempts, still collect what we have.
      if (prospects.length === 0) {
        const remaining = await this.extractPrograms(client, directoryUrl);
        prospects.push(...remaining);
      }
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }

    const filtered = prospects
      .filter((p) => !this.isExcludedDomain(p.websiteUrl))
      .filter(
        (p) =>
          this.matchesKeywords(p.name, this.config.verticalKeywords) ||
          this.matchesKeywords(p.description ?? "", this.config.verticalKeywords) ||
          this.matchesKeywords(p.category ?? "", this.config.verticalKeywords),
      );

    return this.deduplicateByDomain(filtered).slice(0, this.config.maxProspectsPerScan);
  }

  // ----- Private helpers -----

  private async extractPrograms(
    client: BrowserClient,
    sourceUrl: string,
  ): Promise<RawProspect[]> {
    const rawData = await client.evaluateScript<
      Array<{
        name: string;
        url: string;
        category: string;
        commission: string;
        description: string;
        logo: string;
        externalId: string;
      }>
    >(`
      (() => {
        const cards = document.querySelectorAll(
          '.brand-card, .program-card, [data-testid="brand-listing"], .marketplace-item, .advertiser-row'
        );
        return Array.from(cards).map(card => {
          const nameEl = card.querySelector('h3, h4, .brand-name, .program-name, .advertiser-name');
          const linkEl = card.querySelector('a[href*="brand"], a[href*="program"], a.brand-link, a.program-link');
          const categoryEl = card.querySelector('.category, .vertical, .industry');
          const commissionEl = card.querySelector('.commission, .payout, .earnings, .rate');
          const descEl = card.querySelector('.description, .summary, .tagline, p');
          const logoEl = card.querySelector('img.logo, img.brand-logo, img[alt*="logo"]');

          const programId = card.getAttribute('data-program-id')
            || card.getAttribute('data-brand-id')
            || (linkEl?.getAttribute('href')?.match(/\\/(\\d+)/)?.[1])
            || '';

          return {
            name: nameEl?.textContent?.trim() || '',
            url: linkEl?.getAttribute('href') || '',
            category: categoryEl?.textContent?.trim() || '',
            commission: commissionEl?.textContent?.trim() || '',
            description: descEl?.textContent?.trim() || '',
            logo: logoEl?.getAttribute('src') || '',
            externalId: programId,
          };
        }).filter(m => m.name && m.name.length > 0);
      })()
    `);

    return rawData.map((item) => ({
      id: this.generateId(),
      source: "impact-marketplace",
      externalId: item.externalId || undefined,
      name: item.name,
      websiteUrl: this.normalizeUrl(item.url),
      category: item.category || undefined,
      network: "impact",
      commissionPreview: item.commission || undefined,
      description: item.description || undefined,
      logoUrl: item.logo || undefined,
      discoveredAt: new Date(),
      status: "discovered" as const,
    }));
  }

  /**
   * Try to load more items by:
   * 1. Clicking a "load more" / "show more" button
   * 2. Scrolling to the bottom of the page (infinite scroll)
   *
   * Returns true if new content was likely loaded.
   */
  private async loadMoreItems(client: BrowserClient): Promise<boolean> {
    // First try clicking a "load more" button.
    const clicked = await client.evaluateScript<boolean>(`
      (() => {
        const btn = document.querySelector(
          'button.load-more, button[data-action="load-more"], .show-more-btn, [aria-label="Load more"]'
        );
        if (btn && !btn.disabled) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);

    if (clicked) {
      // Give the page time to fetch and render new items.
      await this.sleep(2000);
      return true;
    }

    // Fall back to scrolling to the bottom (for infinite scroll pages).
    await client.evaluateScript<void>(`
      window.scrollTo(0, document.body.scrollHeight);
    `);

    await this.sleep(2000);

    // Check if scroll position actually changed (indicates new content loaded).
    const canScroll = await client.evaluateScript<boolean>(`
      document.body.scrollHeight > window.innerHeight + window.scrollY + 100
    `);

    return canScroll;
  }

  private normalizeUrl(url: string): string {
    if (!url) return "";
    if (url.startsWith("//")) return `https:${url}`;
    if (!url.startsWith("http")) return `https://${url}`;
    return url;
  }
}
