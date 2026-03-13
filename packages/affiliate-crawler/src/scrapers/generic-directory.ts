// ---------------------------------------------------------------------------
// GenericDirectoryScraper — configurable scraper for arbitrary affiliate
// directories.  Accepts CSS selector configuration for merchant cards and
// handles common pagination patterns (numbered, load-more, infinite scroll).
// ---------------------------------------------------------------------------

import type {
  BrowserClient,
  BrowserPool,
  CrawlerConfig,
  GenericScraperSelectors,
  PaginationConfig,
  RawProspect,
} from "../types";
import { BaseDirectoryScraper } from "./base-scraper";

/** Default selectors that work for many affiliate directory layouts. */
const DEFAULT_SELECTORS: GenericScraperSelectors = {
  merchantCard: ".merchant, .program, .listing, .partner, article, tr",
  name: "h3, h4, .name, .title, td:first-child",
  url: "a",
  description: "p, .description, .summary",
  category: ".category, .tag, .sector",
  commission: ".commission, .rate, .payout",
  logo: "img",
};

/** Default pagination that tries common patterns. */
const DEFAULT_PAGINATION: PaginationConfig = {
  type: "numbered",
  nextSelector: 'a.next, a[rel="next"], .pagination .next, [aria-label="Next"]',
  maxPages: 10,
  loadWaitMs: 2000,
};

export class GenericDirectoryScraper extends BaseDirectoryScraper {
  private selectors: GenericScraperSelectors;
  private pagination: PaginationConfig;

  constructor(
    browser: BrowserPool,
    config: CrawlerConfig,
    selectors?: Partial<GenericScraperSelectors>,
    pagination?: Partial<PaginationConfig>,
  ) {
    super(browser, config);
    this.selectors = { ...DEFAULT_SELECTORS, ...selectors };
    this.pagination = { ...DEFAULT_PAGINATION, ...pagination };
  }

  async scrape(directoryUrl: string): Promise<RawProspect[]> {
    const prospects: RawProspect[] = [];
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();

      switch (this.pagination.type) {
        case "numbered":
          await this.scrapeNumberedPages(client, directoryUrl, prospects);
          break;
        case "load-more":
          await this.scrapeLoadMore(client, directoryUrl, prospects);
          break;
        case "infinite-scroll":
          await this.scrapeInfiniteScroll(client, directoryUrl, prospects);
          break;
        case "none":
          await this.navigateWithRetry(client, directoryUrl);
          prospects.push(...(await this.extractFromCurrentPage(client, directoryUrl)));
          break;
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
          this.config.verticalKeywords.length === 0 ||
          this.matchesKeywords(p.name, this.config.verticalKeywords) ||
          this.matchesKeywords(p.description ?? "", this.config.verticalKeywords) ||
          this.matchesKeywords(p.category ?? "", this.config.verticalKeywords),
      );

    return this.deduplicateByDomain(filtered).slice(0, this.config.maxProspectsPerScan);
  }

  // ----- Pagination strategies -----

  private async scrapeNumberedPages(
    client: BrowserClient,
    startUrl: string,
    out: RawProspect[],
  ): Promise<void> {
    let currentUrl: string | null = startUrl;
    let page = 0;

    while (currentUrl && page < this.pagination.maxPages) {
      await this.navigateWithRetry(client, currentUrl);
      const items = await this.extractFromCurrentPage(client, startUrl);
      out.push(...items);

      if (out.length >= this.config.maxProspectsPerScan) break;

      currentUrl = await this.getNextPageUrl(client);
      page++;
    }
  }

  private async scrapeLoadMore(
    client: BrowserClient,
    startUrl: string,
    out: RawProspect[],
  ): Promise<void> {
    await this.navigateWithRetry(client, startUrl);

    for (let i = 0; i < this.pagination.maxPages; i++) {
      const items = await this.extractFromCurrentPage(client, startUrl);

      if (items.length <= out.length) {
        // No new items after clicking load-more.
        break;
      }

      out.length = 0;
      out.push(...items);

      if (out.length >= this.config.maxProspectsPerScan) break;

      const clicked = await this.clickLoadMore(client);
      if (!clicked) break;

      await this.sleep(this.pagination.loadWaitMs);
    }
  }

  private async scrapeInfiniteScroll(
    client: BrowserClient,
    startUrl: string,
    out: RawProspect[],
  ): Promise<void> {
    await this.navigateWithRetry(client, startUrl);

    let previousCount = 0;
    let stableRounds = 0;

    for (let i = 0; i < this.pagination.maxPages; i++) {
      const items = await this.extractFromCurrentPage(client, startUrl);

      if (items.length === previousCount) {
        stableRounds++;
        if (stableRounds >= 3) break; // No new items after 3 scrolls.
      } else {
        stableRounds = 0;
      }

      previousCount = items.length;
      out.length = 0;
      out.push(...items);

      if (out.length >= this.config.maxProspectsPerScan) break;

      await client.evaluateScript<void>(`window.scrollTo(0, document.body.scrollHeight)`);
      await this.sleep(this.pagination.loadWaitMs);
    }
  }

  // ----- Extraction helpers -----

  private async extractFromCurrentPage(
    client: BrowserClient,
    sourceUrl: string,
  ): Promise<RawProspect[]> {
    const sel = this.selectors;

    const rawData = await client.evaluateScript<
      Array<{
        name: string;
        url: string;
        description: string;
        category: string;
        commission: string;
        logo: string;
      }>
    >(`
      (() => {
        const cardSel = ${JSON.stringify(sel.merchantCard)};
        const nameSel = ${JSON.stringify(sel.name)};
        const urlSel = ${JSON.stringify(sel.url)};
        const descSel = ${JSON.stringify(sel.description ?? "")};
        const catSel = ${JSON.stringify(sel.category ?? "")};
        const commSel = ${JSON.stringify(sel.commission ?? "")};
        const logoSel = ${JSON.stringify(sel.logo ?? "")};

        const cards = document.querySelectorAll(cardSel);
        return Array.from(cards).map(card => {
          const nameEl = nameSel ? card.querySelector(nameSel) : null;
          const linkEl = urlSel ? card.querySelector(urlSel) : null;
          const descEl = descSel ? card.querySelector(descSel) : null;
          const catEl = catSel ? card.querySelector(catSel) : null;
          const commEl = commSel ? card.querySelector(commSel) : null;
          const logoEl = logoSel ? card.querySelector(logoSel) : null;

          return {
            name: nameEl?.textContent?.trim() || '',
            url: linkEl?.getAttribute('href') || '',
            description: descEl?.textContent?.trim() || '',
            category: catEl?.textContent?.trim() || '',
            commission: commEl?.textContent?.trim() || '',
            logo: logoEl?.getAttribute('src') || '',
          };
        }).filter(m => m.name.length > 0);
      })()
    `);

    return rawData.map((item) => ({
      id: this.generateId(),
      source: sourceUrl,
      name: item.name,
      websiteUrl: this.normalizeUrl(item.url),
      category: item.category || undefined,
      commissionPreview: item.commission || undefined,
      description: item.description || undefined,
      logoUrl: item.logo || undefined,
      discoveredAt: new Date(),
      status: "discovered" as const,
    }));
  }

  private async getNextPageUrl(client: BrowserClient): Promise<string | null> {
    if (!this.pagination.nextSelector) return null;

    const nextSel = this.pagination.nextSelector;
    const url = await client.evaluateScript<string>(`
      (() => {
        const el = document.querySelector(${JSON.stringify(nextSel)});
        if (el && !el.classList.contains('disabled') && !el.hasAttribute('aria-disabled')) {
          return el.getAttribute('href') || '';
        }
        return '';
      })()
    `);

    return url || null;
  }

  private async clickLoadMore(client: BrowserClient): Promise<boolean> {
    if (!this.pagination.nextSelector) return false;

    const nextSel = this.pagination.nextSelector;
    return client.evaluateScript<boolean>(`
      (() => {
        const btn = document.querySelector(${JSON.stringify(nextSel)});
        if (btn && !btn.disabled) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);
  }

  private normalizeUrl(url: string): string {
    if (!url) return "";
    if (url.startsWith("//")) return `https:${url}`;
    if (!url.startsWith("http")) return `https://${url}`;
    return url;
  }
}
