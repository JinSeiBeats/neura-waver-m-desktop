// ---------------------------------------------------------------------------
// ContentExtractor — fetches and preprocesses page content for AI analysis.
//
// Strips navigation, footer, ads, and other noise to focus on the main
// content area.  Returns cleaned text, links, tables, and headings.
// ---------------------------------------------------------------------------

import type { BrowserClient, BrowserPool, PageContent } from "../types";

export class ContentExtractor {
  constructor(private browser: BrowserPool) {}

  /**
   * Extract and preprocess content from a single URL.
   *
   * Removes noise (nav, footer, ads, scripts) and returns a structured
   * representation of the page content.
   */
  async extractPageContent(url: string): Promise<PageContent> {
    let client: BrowserClient | undefined;

    try {
      client = await this.browser.acquirePage();
      await client.navigate(url);
      return await this.extractFromPage(client, url);
    } finally {
      if (client) {
        await this.browser.releasePage(client);
      }
    }
  }

  /**
   * Extract content from multiple pages and combine into a single result.
   *
   * Useful when the affiliate program info is spread across the main page,
   * T&C page, and FAQ page.
   */
  async extractMultiPageContent(urls: string[]): Promise<{
    combined: string;
    perPage: Map<string, PageContent>;
  }> {
    const perPage = new Map<string, PageContent>();

    for (const url of urls) {
      try {
        const content = await this.extractPageContent(url);
        perPage.set(url, content);
      } catch {
        // Skip pages that fail to load — don't abort the whole extraction.
        perPage.set(url, {
          text: "",
          links: [],
          tables: [],
          headings: [],
          metadata: { error: `Failed to extract content from ${url}` },
        });
      }
    }

    // Combine all page text with clear separators.
    const combined = Array.from(perPage.entries())
      .filter(([, content]) => content.text.length > 0)
      .map(([pageUrl, content]) => {
        return `--- PAGE: ${pageUrl} ---\n${content.text}`;
      })
      .join("\n\n");

    return { combined, perPage };
  }

  // ----- Private helpers -----

  private async extractFromPage(client: BrowserClient, url: string): Promise<PageContent> {
    // Extract structured data in a single evaluateScript call for performance.
    const raw = await client.evaluateScript<{
      text: string;
      links: Array<{ href: string; text: string }>;
      tables: string[];
      headings: string[];
      metadata: Record<string, string>;
    }>(`
      (() => {
        // Remove noise elements before extracting text.
        const noiseSelectors = [
          'nav', 'header:not(main header)', 'footer:not(main footer)',
          '.cookie-banner', '.cookie-consent', '#cookie-notice',
          '.ad, .ads, .advertisement', '[class*="ad-"]', '[id*="ad-"]',
          'script', 'style', 'noscript', 'iframe',
          '.sidebar', 'aside:not(main aside)',
          '.newsletter-signup', '.popup', '.modal',
          '.social-share', '.social-links',
        ];

        // Clone the body so we don't destroy the actual DOM.
        const clone = document.body.cloneNode(true);

        for (const sel of noiseSelectors) {
          try {
            clone.querySelectorAll(sel).forEach(el => el.remove());
          } catch { /* invalid selector — skip */ }
        }

        // Try to focus on the main content area.
        const mainEl = clone.querySelector('main, [role="main"], #main-content, .main-content, article');
        const contentRoot = mainEl || clone;

        // Extract clean text.
        const text = contentRoot.textContent
          ?.replace(/\\s+/g, ' ')
          ?.replace(/\\n{3,}/g, '\\n\\n')
          ?.trim() || '';

        // Extract links from the full page (not cleaned clone) — we want all links.
        const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
          href: a.getAttribute('href') || '',
          text: (a.textContent || '').trim().substring(0, 200),
        })).filter(l => l.href && l.text);

        // Extract data tables.
        const tables = Array.from(contentRoot.querySelectorAll('table')).map(table => {
          const rows = Array.from(table.querySelectorAll('tr'));
          return rows.map(row => {
            const cells = Array.from(row.querySelectorAll('th, td'));
            return cells.map(c => (c.textContent || '').trim()).join(' | ');
          }).join('\\n');
        }).filter(t => t.length > 0);

        // Extract headings for structure context.
        const headings = Array.from(contentRoot.querySelectorAll('h1, h2, h3'))
          .map(h => (h.textContent || '').trim())
          .filter(h => h.length > 0);

        // Extract meta tags.
        const metadata = {};
        document.querySelectorAll('meta[name], meta[property]').forEach(m => {
          const key = m.getAttribute('name') || m.getAttribute('property') || '';
          const value = m.getAttribute('content') || '';
          if (key && value) metadata[key] = value;
        });

        // Also grab the page title.
        metadata['title'] = document.title || '';

        return { text, links, tables, headings, metadata };
      })()
    `);

    // Truncate text to a reasonable size for AI processing (roughly 15k tokens).
    const maxChars = 60_000;
    const text = raw.text.length > maxChars ? raw.text.substring(0, maxChars) + "\n[... truncated]" : raw.text;

    return {
      text,
      links: raw.links.slice(0, 500), // cap link count
      tables: raw.tables.slice(0, 20),
      headings: raw.headings.slice(0, 50),
      metadata: raw.metadata,
    };
  }
}
