// ---------------------------------------------------------------------------
// @mw/affiliate-crawler
//
// AI-powered affiliate partner discovery and profiling pipeline.
// Builds on @mw/devtools-manager (via DI) for browser automation and uses
// an injected AIClient for structured data extraction.
//
// @example
// ```ts
// import { createDiscoveryPipeline } from "@mw/affiliate-crawler";
//
// const pipeline = createDiscoveryPipeline({
//   browser: myBrowserPool,
//   ai: myAIClient,
//   crawlerConfig: {
//     directoryUrls: ["https://ui.awin.com/merchant-directory/..."],
//     verticalKeywords: ["3d printing", "filament", "resin"],
//     excludeDomains: ["example.com"],
//     maxProspectsPerScan: 50,
//     scanIntervalHours: 168,
//     rateLimitMs: 2000,
//     navigationTimeoutMs: 30000,
//     maxConcurrentPages: 3,
//   },
//   extractionConfig: {
//     focusFields: ["commissionRates", "cookieDuration", "dataAccess"],
//     verticalTerms: ["filament", "PLA", "PETG", "resin", "3D printer"],
//     scoringWeights: {
//       commissionRate: 0.3,
//       cookieDuration: 0.15,
//       apiAvailability: 0.25,
//       brandFit: 0.3,
//     },
//   },
//   events: {
//     onProspectScored: (p) => console.log(`${p.name}: ${p.score}/100`),
//   },
// });
//
// const summary = await pipeline.run();
// console.log(`Found ${summary.totalScored} prospects, avg score ${summary.averageScore}`);
// ```
// ---------------------------------------------------------------------------

// ========================== TYPES ==========================

export type {
  // Configuration
  CrawlerConfig,
  ExtractionConfig,

  // Browser DI
  BrowserClient,
  BrowserPool,
  NavigationResult,
  ScreenshotResult,

  // AI DI
  AIClient,

  // Prospect lifecycle
  ProspectStatus,
  RawProspect,

  // Extracted profile
  CommissionRate,
  CookieDuration,
  PaymentTerms,
  DataAccess,
  ProgramRequirements,
  ProgramContact,
  ExtractionConfidence,
  ExtractedProfile,

  // Scored prospect
  ScoreBreakdown,
  ScoredProspect,

  // Pipeline
  PipelineEvents,
  PipelineSummary,

  // Generic scraper config
  GenericScraperSelectors,
  PaginationConfig,

  // Page content
  PageContent,
} from "./types";

// ========================== SCRAPERS ==========================

export {
  BaseDirectoryScraper,
  ScraperRegistry,
  createDefaultScraperRegistry,
} from "./scrapers/index";

export { AwinDirectoryScraper } from "./scrapers/awin-directory";
export { ImpactMarketplaceScraper } from "./scrapers/impact-marketplace";
export { GenericDirectoryScraper } from "./scrapers/generic-directory";

// ========================== ANALYZER ==========================

export { AffiliatePageFinder } from "./analyzer/page-finder";
export type { AffiliatePageResult, DiscoveryMethod } from "./analyzer/page-finder";

export { ContentExtractor } from "./analyzer/content-extractor";
export { AIProfileExtractor } from "./analyzer/ai-extractor";

// ========================== SCORING ==========================

export { ProspectScorer } from "./scoring";

// ========================== PIPELINE ==========================

export { DiscoveryPipeline, createDiscoveryPipeline } from "./pipeline";
export type { CreatePipelineOptions } from "./pipeline";
