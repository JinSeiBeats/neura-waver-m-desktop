// ---------------------------------------------------------------------------
// DiscoveryPipeline — orchestrates the full discover -> extract -> score flow.
//
// Each phase can be run independently or as a complete pipeline via `run()`.
// Progress is reported through the PipelineEvents callbacks.
// ---------------------------------------------------------------------------

import type {
  AIClient,
  BrowserPool,
  CrawlerConfig,
  ExtractionConfig,
  ExtractedProfile,
  PipelineEvents,
  PipelineSummary,
  RawProspect,
  ScoredProspect,
} from "./types";

import { createDefaultScraperRegistry, ScraperRegistry } from "./scrapers/index";
import { AffiliatePageFinder } from "./analyzer/page-finder";
import { ContentExtractor } from "./analyzer/content-extractor";
import { AIProfileExtractor } from "./analyzer/ai-extractor";
import { ProspectScorer } from "./scoring";

/**
 * Full discovery pipeline: discover prospects from directories, extract
 * structured profiles via AI, and score them.
 */
export class DiscoveryPipeline {
  private scraperRegistry: ScraperRegistry;
  private pageFinder: AffiliatePageFinder;
  private contentExtractor: ContentExtractor;
  private aiExtractor: AIProfileExtractor;
  private scorer: ProspectScorer;

  constructor(
    private browser: BrowserPool,
    private ai: AIClient,
    private crawlerConfig: CrawlerConfig,
    private extractionConfig: ExtractionConfig,
    private events?: PipelineEvents,
  ) {
    this.scraperRegistry = createDefaultScraperRegistry(browser, crawlerConfig);
    this.pageFinder = new AffiliatePageFinder(browser);
    this.contentExtractor = new ContentExtractor(browser);
    this.aiExtractor = new AIProfileExtractor(ai, extractionConfig);
    this.scorer = new ProspectScorer(extractionConfig);
  }

  // ----- Full pipeline -----

  /**
   * Run the complete pipeline: discover -> extract -> score.
   *
   * @returns Summary with top prospects, errors, and timing.
   */
  async run(): Promise<PipelineSummary> {
    const startTime = Date.now();

    const prospects = await this.discover();
    const extracted = await this.extract(prospects);
    const scored = await this.score(extracted);

    const summary = this.summarize(scored, prospects.length, extracted.length, startTime);

    this.events?.onScanComplete?.(summary);
    return summary;
  }

  // ----- Individual phases -----

  /**
   * Phase 1: Discover prospects by scraping configured directory URLs.
   *
   * Uses the ScraperRegistry to pick the right scraper per URL, deduplicates
   * by domain, and applies keyword / exclusion filters.
   */
  async discover(): Promise<RawProspect[]> {
    const allProspects: RawProspect[] = [];

    this.events?.onScanProgress?.({
      completed: 0,
      total: this.crawlerConfig.directoryUrls.length,
      phase: "discovery",
    });

    for (let i = 0; i < this.crawlerConfig.directoryUrls.length; i++) {
      const url = this.crawlerConfig.directoryUrls[i];
      const scraper = this.scraperRegistry.getScraper(url);

      if (!scraper) {
        continue;
      }

      try {
        const prospects = await scraper.scrape(url);

        for (const prospect of prospects) {
          allProspects.push(prospect);
          this.events?.onProspectDiscovered?.(prospect);
        }
      } catch (err) {
        // Log and continue — one failing directory should not abort the scan.
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error(`[affiliate-crawler] Failed to scrape ${url}: ${errorMsg}`);
      }

      this.events?.onScanProgress?.({
        completed: i + 1,
        total: this.crawlerConfig.directoryUrls.length,
        phase: "discovery",
      });
    }

    // Global deduplication by domain across all directories.
    return this.deduplicateByDomain(allProspects).slice(
      0,
      this.crawlerConfig.maxProspectsPerScan,
    );
  }

  /**
   * Phase 2: For each prospect, find their affiliate page, extract content,
   * and use AI to produce a structured profile.
   *
   * Respects `crawlerConfig.maxConcurrentPages` for concurrency.
   */
  async extract(
    prospects: RawProspect[],
  ): Promise<Array<{ prospect: RawProspect; profile: ExtractedProfile }>> {
    const results: Array<{ prospect: RawProspect; profile: ExtractedProfile }> = [];
    const errors: Array<{ prospect: RawProspect; error: Error }> = [];

    // Process in batches to respect concurrency limits.
    const batchSize = Math.max(1, this.crawlerConfig.maxConcurrentPages);
    const batches = this.chunk(prospects, batchSize);

    let completed = 0;

    for (const batch of batches) {
      const batchPromises = batch.map(async (prospect) => {
        try {
          prospect.status = "analyzing";
          this.events?.onProspectAnalyzing?.(prospect);

          // Step 1: Find the affiliate program page.
          const pageResult = await this.pageFinder.findAffiliatePage(prospect.websiteUrl);

          if (!pageResult.url) {
            prospect.status = "error";
            prospect.error = "Could not find affiliate program page";
            this.events?.onProspectError?.(
              prospect,
              new Error("Could not find affiliate program page"),
            );
            return;
          }

          // Step 2: Extract content from the found page.
          // Also try to find T&C / FAQ pages for additional context.
          const pagesToExtract = [pageResult.url];
          const additionalPages = await this.findAdditionalPages(pageResult.url);
          pagesToExtract.push(...additionalPages);

          const content = await this.contentExtractor.extractMultiPageContent(pagesToExtract);

          if (!content.combined || content.combined.trim().length === 0) {
            prospect.status = "error";
            prospect.error = "No content extracted from affiliate page";
            this.events?.onProspectError?.(
              prospect,
              new Error("No content extracted from affiliate page"),
            );
            return;
          }

          // Step 3: AI extraction.
          const profile = await this.aiExtractor.extractProfile(
            content.combined,
            prospect,
            pagesToExtract,
          );

          prospect.status = "extracted";
          results.push({ prospect, profile });
          this.events?.onProspectExtracted?.(prospect, profile);
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          prospect.status = "error";
          prospect.error = error.message;
          errors.push({ prospect, error });
          this.events?.onProspectError?.(prospect, error);
        }
      });

      await Promise.allSettled(batchPromises);

      completed += batch.length;
      this.events?.onScanProgress?.({
        completed,
        total: prospects.length,
        phase: "extraction",
      });
    }

    return results;
  }

  /**
   * Phase 3: Score each extracted prospect and sort by score descending.
   */
  async score(
    extracted: Array<{ prospect: RawProspect; profile: ExtractedProfile }>,
  ): Promise<ScoredProspect[]> {
    const scored: ScoredProspect[] = [];

    for (let i = 0; i < extracted.length; i++) {
      const { prospect, profile } = extracted[i];

      try {
        const scoredProspect = this.scorer.score(prospect, profile);
        scored.push(scoredProspect);
        this.events?.onProspectScored?.(scoredProspect);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        prospect.status = "error";
        prospect.error = `Scoring failed: ${error.message}`;
        this.events?.onProspectError?.(prospect, error);
      }

      this.events?.onScanProgress?.({
        completed: i + 1,
        total: extracted.length,
        phase: "scoring",
      });
    }

    // Sort highest score first.
    scored.sort((a, b) => b.score - a.score);

    return scored;
  }

  // ----- Private helpers -----

  /**
   * After finding the main affiliate page, look for links to terms,
   * FAQ, or additional detail pages on the same domain.
   */
  private async findAdditionalPages(affiliatePageUrl: string): Promise<string[]> {
    const additional: string[] = [];

    try {
      const content = await this.contentExtractor.extractPageContent(affiliatePageUrl);
      const baseDomain = new URL(affiliatePageUrl).hostname;

      for (const link of content.links) {
        if (!link.href) continue;

        const lower = link.text.toLowerCase();
        const hrefLower = link.href.toLowerCase();

        const isRelevant =
          lower.includes("terms") ||
          lower.includes("conditions") ||
          lower.includes("faq") ||
          lower.includes("how it works") ||
          lower.includes("commission") ||
          lower.includes("payment") ||
          hrefLower.includes("terms") ||
          hrefLower.includes("faq") ||
          hrefLower.includes("conditions");

        if (!isRelevant) continue;

        // Only follow links on the same domain.
        try {
          const linkUrl = new URL(link.href, affiliatePageUrl);
          if (linkUrl.hostname === baseDomain || linkUrl.hostname === `www.${baseDomain}`) {
            additional.push(linkUrl.toString());
          }
        } catch {
          // Invalid URL — skip.
        }

        // Cap at 3 additional pages to keep AI context manageable.
        if (additional.length >= 3) break;
      }
    } catch {
      // If we fail to find additional pages, that is fine — the main page
      // alone may have enough information.
    }

    return additional;
  }

  private summarize(
    scored: ScoredProspect[],
    totalDiscovered: number,
    totalAnalyzed: number,
    startTime: number,
  ): PipelineSummary {
    const scores = scored.map((s) => s.score);
    const averageScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

    return {
      totalDiscovered,
      totalAnalyzed,
      totalScored: scored.length,
      averageScore: Math.round(averageScore * 10) / 10,
      topProspects: scored.slice(0, 10),
      errors: scored
        .filter((s) => s.error)
        .map((s) => ({ prospectId: s.id, error: s.error! })),
      durationMs: Date.now() - startTime,
    };
  }

  private deduplicateByDomain(prospects: RawProspect[]): RawProspect[] {
    const seen = new Set<string>();
    return prospects.filter((p) => {
      try {
        const domain = new URL(p.websiteUrl).hostname.replace(/^www\./, "");
        if (seen.has(domain)) return false;
        seen.add(domain);
        return true;
      } catch {
        return true; // keep prospects with unparseable URLs
      }
    });
  }

  private chunk<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

// ========================== CONVENIENCE FACTORY ==========================

export interface CreatePipelineOptions {
  browser: BrowserPool;
  ai: AIClient;
  crawlerConfig: CrawlerConfig;
  extractionConfig: ExtractionConfig;
  events?: PipelineEvents;
}

/**
 * Convenience factory that creates a fully configured DiscoveryPipeline.
 */
export function createDiscoveryPipeline(options: CreatePipelineOptions): DiscoveryPipeline {
  return new DiscoveryPipeline(
    options.browser,
    options.ai,
    options.crawlerConfig,
    options.extractionConfig,
    options.events,
  );
}
