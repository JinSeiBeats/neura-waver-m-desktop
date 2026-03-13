// ---------------------------------------------------------------------------
// AwinDirectoryScraper — scrapes the AWIN advertiser directory.
//
// Navigates to AWIN directory pages, extracts merchant listings (name, URL,
// category, commission range), handles pagination, filters by vertical
// keywords, and returns RawProspect[] with source="awin-directory".
// ---------------------------------------------------------------------------

import type { BrowserClient, BrowserPool, CrawlerConfig, RawProspect } from "../types";
import { BaseDirectoryScraper } from "./base-scraper";

export class AwinDirectoryScraper extends BaseDirectoryScraper {
  constructor(browser: BrowserPool, config: CrawlerConfig) {
    super(browser, config);
  }

  async scrape(directoryUrl: string): Promise<RawProspect[]> {
    const prospects: RawProspect[] = [];
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();
      let currentUrl = directoryUrl;
      let pageCount = 0;
      const maxPages = 20;

      while (currentUrl && pageCount < maxPages) {
        const nav = await this.navigateWithRetry(client, currentUrl);

        if (nav.status >= 400) {
          break;
        }

        const pageProspects = await this.extractMerchants(client, directoryUrl);
        prospects.push(...pageProspects);

        // Check if we have hit the limit.
        if (prospects.length >= this.config.maxProspectsPerScan) {
          break;
        }

        // Attempt to find a "next page" link.
        currentUrl = await this.findNextPage(client);
        pageCount++;
      }
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }

    // Post-process: filter, deduplicate, cap.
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

  private async extractMerchants(
    client: BrowserClient,
    sourceUrl: string,
  ): Promise<RawProspect[]> {
    // AWIN directory pages render merchant cards.  We use evaluateScript
    // to pull structured data from the DOM in a single round-trip.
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
          '.merchant-profile-card, .advertiser-card, [data-testid="merchant-card"], .program-listing, tr[data-merchant-id]'
        );
        return Array.from(cards).map(card => {
          const nameEl = card.querySelector('h3, h4, .merchant-name, .advertiser-name, td:first-child a');
          const linkEl = card.querySelector('a[href*="merchant"], a[href*="advertiser"], a.merchant-link');
          const categoryEl = card.querySelector('.category, .sector, .vertical');
          const commissionEl = card.querySelector('.commission, .rate, .earnings');
          const descEl = card.querySelector('.description, .summary, p');
          const logoEl = card.querySelector('img.logo, img.merchant-logo, img[alt*="logo"]');

          // Try to extract AWIN merchant ID from data attributes or link href
          const merchantId = card.getAttribute('data-merchant-id')
            || card.getAttribute('data-advertiser-id')
            || (linkEl?.getAttribute('href')?.match(/merchant-profile\\/(\\d+)/)?.[1])
            || '';

          return {
            name: nameEl?.textContent?.trim() || '',
            url: linkEl?.getAttribute('href') || '',
            category: categoryEl?.textContent?.trim() || '',
            commission: commissionEl?.textContent?.trim() || '',
            description: descEl?.textContent?.trim() || '',
            logo: logoEl?.getAttribute('src') || '',
            externalId: merchantId,
          };
        }).filter(m => m.name && m.name.length > 0);
      })()
    `);

    return rawData.map((item) => ({
      id: this.generateId(),
      source: "awin-directory",
      externalId: item.externalId || undefined,
      name: item.name,
      websiteUrl: this.normalizeUrl(item.url),
      category: item.category || undefined,
      network: "awin",
      commissionPreview: item.commission || undefined,
      description: item.description || undefined,
      logoUrl: item.logo || undefined,
      discoveredAt: new Date(),
      status: "discovered" as const,
    }));
  }

  private async findNextPage(client: BrowserClient): Promise<string> {
    const nextUrl = await client.evaluateScript<string>(`
      (() => {
        const nextBtn = document.querySelector(
          'a.next, a[rel="next"], .pagination a:last-child, [aria-label="Next page"]'
        );
        if (nextBtn && !nextBtn.classList.contains('disabled') && !nextBtn.hasAttribute('aria-disabled')) {
          return nextBtn.getAttribute('href') || '';
        }
        return '';
      })()
    `);
    return nextUrl;
  }

  /** Ensure URLs have a protocol and are absolute. */
  private normalizeUrl(url: string): string {
    if (!url) return "";
    if (url.startsWith("//")) return `https:${url}`;
    if (!url.startsWith("http")) return `https://${url}`;
    return url;
  }
}
