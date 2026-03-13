// ---------------------------------------------------------------------------
// AffiliatePageFinder — locates the affiliate / partner program page on a
// given website.  Tries common URL paths first, then falls back to scanning
// the homepage and footer for relevant links, and finally checks sitemap.xml.
// ---------------------------------------------------------------------------

import type { BrowserClient, BrowserPool } from "../types";

/** How the affiliate page was discovered. */
export type DiscoveryMethod =
  | "common-path"
  | "homepage-link"
  | "footer-link"
  | "sitemap"
  | "not-found";

export interface AffiliatePageResult {
  url: string | null;
  method: DiscoveryMethod;
  confidence: number; // 0-1
}

/** Well-known URL paths for affiliate / partner programs. */
const COMMON_PATHS = [
  "/affiliate",
  "/affiliates",
  "/affiliate-program",
  "/affiliate-programme",
  "/partners",
  "/partner-program",
  "/partner-programme",
  "/partnerprogramm",
  "/referral",
  "/referral-program",
  "/become-a-partner",
  "/join-us",
  "/ambassador",
  "/ambassador-program",
  "/pages/affiliate-program",
  "/pages/affiliates",
  "/pages/partner-program",
  "/pages/referral",
];

/** Keywords that indicate an affiliate program link. */
const AFFILIATE_LINK_KEYWORDS = [
  "affiliate",
  "partner",
  "referral",
  "ambassador",
  "partnerprogramm",
  "earn commission",
  "earn money",
  "become a partner",
  "join our program",
];

export class AffiliatePageFinder {
  constructor(private browser: BrowserPool) {}

  /**
   * Try to locate the affiliate program page for a given website.
   *
   * Strategy (in order):
   * 1. Probe common URL paths (fast, no DOM scraping).
   * 2. Scan the homepage for affiliate links in main content.
   * 3. Scan the homepage footer specifically.
   * 4. Check sitemap.xml for affiliate-related URLs.
   * 5. Return "not-found" if nothing works.
   */
  async findAffiliatePage(websiteUrl: string): Promise<AffiliatePageResult> {
    const baseUrl = this.normalizeBaseUrl(websiteUrl);

    // 1. Try common paths.
    const commonResult = await this.tryCommonPaths(baseUrl);
    if (commonResult) return commonResult;

    // 2-3. Scan homepage (content + footer).
    const homepageResult = await this.scanHomepage(baseUrl);
    if (homepageResult) return homepageResult;

    // 4. Check sitemap.xml.
    const sitemapResult = await this.checkSitemap(baseUrl);
    if (sitemapResult) return sitemapResult;

    return { url: null, method: "not-found", confidence: 0 };
  }

  // ----- Strategy 1: Common paths -----

  private async tryCommonPaths(baseUrl: string): Promise<AffiliatePageResult | null> {
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();

      for (const path of COMMON_PATHS) {
        const url = `${baseUrl}${path}`;
        try {
          const nav = await client.navigate(url);

          // 200-299 means the page exists.
          if (nav.status >= 200 && nav.status < 300) {
            // Quick sanity check: the page title/content should mention affiliates.
            const text = await client.extractText("body");
            const lower = text.toLowerCase();

            if (
              lower.includes("affiliate") ||
              lower.includes("partner") ||
              lower.includes("referral") ||
              lower.includes("commission")
            ) {
              return { url, method: "common-path", confidence: 0.9 };
            }

            // Page exists but might be unrelated (e.g. /partners as a client list).
            return { url, method: "common-path", confidence: 0.5 };
          }
        } catch {
          // Navigation failure — skip this path.
          continue;
        }
      }
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }

    return null;
  }

  // ----- Strategy 2-3: Homepage scan -----

  private async scanHomepage(baseUrl: string): Promise<AffiliatePageResult | null> {
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();
      await client.navigate(baseUrl);

      // First, scan footer links (highest signal for affiliate programs).
      const footerLink = await this.findAffiliateLink(client, "footer, .footer, #footer");
      if (footerLink) {
        return {
          url: this.resolveUrl(baseUrl, footerLink),
          method: "footer-link",
          confidence: 0.8,
        };
      }

      // Then scan the entire page.
      const pageLink = await this.findAffiliateLink(client, "body");
      if (pageLink) {
        return {
          url: this.resolveUrl(baseUrl, pageLink),
          method: "homepage-link",
          confidence: 0.6,
        };
      }
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }

    return null;
  }

  private async findAffiliateLink(
    client: BrowserClient,
    containerSelector: string,
  ): Promise<string | null> {
    const keywords = AFFILIATE_LINK_KEYWORDS;

    const href = await client.evaluateScript<string>(`
      (() => {
        const container = document.querySelector(${JSON.stringify(containerSelector)});
        if (!container) return '';

        const links = container.querySelectorAll('a[href]');
        const keywords = ${JSON.stringify(keywords)};

        for (const link of links) {
          const text = (link.textContent || '').toLowerCase();
          const href = (link.getAttribute('href') || '').toLowerCase();

          for (const kw of keywords) {
            if (text.includes(kw) || href.includes(kw)) {
              return link.getAttribute('href') || '';
            }
          }
        }
        return '';
      })()
    `);

    return href || null;
  }

  // ----- Strategy 4: Sitemap check -----

  private async checkSitemap(baseUrl: string): Promise<AffiliatePageResult | null> {
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();

      // Try /sitemap.xml first, then /sitemap_index.xml.
      for (const path of ["/sitemap.xml", "/sitemap_index.xml"]) {
        try {
          const nav = await client.navigate(`${baseUrl}${path}`);
          if (nav.status >= 200 && nav.status < 300) {
            const text = await client.extractText("body");

            // Look for affiliate-related URLs in the sitemap text.
            const lines = text.split(/[\s<>]+/);
            for (const line of lines) {
              const lower = line.toLowerCase();
              if (
                (lower.includes("affiliate") ||
                  lower.includes("partner-program") ||
                  lower.includes("referral")) &&
                (lower.startsWith("http://") || lower.startsWith("https://"))
              ) {
                return { url: line.trim(), method: "sitemap", confidence: 0.7 };
              }
            }
          }
        } catch {
          continue;
        }
      }
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }

    return null;
  }

  // ----- Utilities -----

  private normalizeBaseUrl(url: string): string {
    try {
      const parsed = new URL(url);
      return `${parsed.protocol}//${parsed.host}`;
    } catch {
      return url.replace(/\/+$/, "");
    }
  }

  private resolveUrl(base: string, href: string): string {
    if (href.startsWith("http://") || href.startsWith("https://")) return href;
    if (href.startsWith("//")) return `https:${href}`;
    if (href.startsWith("/")) return `${base}${href}`;
    return `${base}/${href}`;
  }
}
