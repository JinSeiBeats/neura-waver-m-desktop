// ---------------------------------------------------------------------------
// @mw/affiliate-crawler — Core Type Definitions
//
// All external dependencies are expressed as interfaces so consumers can
// inject their own implementations (e.g. a real DevToolsManagerClient or a
// Claude AI wrapper).  This package has ZERO concrete runtime dependencies
// on @mw/devtools-manager or any LLM SDK.
// ---------------------------------------------------------------------------

// ========================== CONFIGURATION ==========================

/** Controls how the crawler discovers prospects from directory URLs. */
export interface CrawlerConfig {
  /** Directory URLs to scrape (e.g. AWIN advertiser search, Impact marketplace). */
  directoryUrls: string[];

  /** Keywords that indicate a prospect belongs to our vertical. */
  verticalKeywords: string[];

  /** Domains to skip (e.g. our own sites, known-bad actors). */
  excludeDomains: string[];

  /** Stop collecting after this many prospects per scan run. */
  maxProspectsPerScan: number;

  /** Desired interval between full scans (informational — scheduling is external). */
  scanIntervalHours: number;

  /** Minimum ms to wait between HTTP requests to a single domain. */
  rateLimitMs: number;

  /** Max ms to wait for a page navigation before aborting. */
  navigationTimeoutMs: number;

  /** Max concurrent browser pages during extraction. */
  maxConcurrentPages: number;
}

/** Controls how the AI extractor pulls structured data from page content. */
export interface ExtractionConfig {
  /** Which profile fields to emphasise in the extraction prompt. */
  focusFields: string[];

  /** Vertical-specific terms the AI should look for. */
  verticalTerms: string[];

  /** Weights (each 0-1) used when scoring a prospect. */
  scoringWeights: {
    commissionRate: number;
    cookieDuration: number;
    apiAvailability: number;
    brandFit: number;
  };
}

// ========================== BROWSER DI ==========================

/** Result of navigating to a URL. */
export interface NavigationResult {
  url: string;
  status: number;
  title: string;
  loadTimeMs: number;
}

/** A captured screenshot. */
export interface ScreenshotResult {
  name: string;
  data: Buffer | string; // base64 string or raw Buffer
  width: number;
  height: number;
}

/**
 * Minimal browser page abstraction.
 *
 * Consumers inject an implementation backed by @mw/devtools-manager,
 * Puppeteer, Playwright, or any headless browser.
 */
export interface BrowserClient {
  navigate(url: string): Promise<NavigationResult>;
  screenshot(name: string): Promise<ScreenshotResult>;
  extractText(selector?: string): Promise<string>;
  extractLinks(selector?: string): Promise<Array<{ href: string; text: string }>>;
  evaluateScript<T>(script: string): Promise<T>;
  close(): Promise<void>;
}

/**
 * Pool of reusable browser pages.
 *
 * Acquire / release semantics prevent running more concurrent pages than
 * allowed by CrawlerConfig.maxConcurrentPages.
 */
export interface BrowserPool {
  acquirePage(): Promise<BrowserClient>;
  releasePage(client: BrowserClient): Promise<void>;
  getPoolStats(): { active: number; available: number; total: number };
}

// ========================== AI DI ==========================

/**
 * Minimal LLM client interface.
 *
 * Consumers provide an implementation that talks to Claude, GPT, or any
 * structured-output LLM.
 */
export interface AIClient {
  /**
   * Send a prompt + content to the LLM and parse the response into `T`.
   *
   * @param prompt  - System / instruction prompt.
   * @param content - The page content to analyse.
   * @param schema  - Optional JSON schema hint the LLM should conform to.
   */
  extractStructured<T>(prompt: string, content: string, schema?: string): Promise<T>;

  /**
   * Score how relevant a textual description is to a list of keywords.
   *
   * @returns 0.0 – 1.0
   */
  scoreRelevance(description: string, keywords: string[]): Promise<number>;
}

// ========================== PROSPECT LIFECYCLE ==========================

/** Status values a prospect moves through during the pipeline. */
export type ProspectStatus =
  | "discovered"
  | "queued_for_analysis"
  | "analyzing"
  | "extracted"
  | "scored"
  | "approved"
  | "rejected"
  | "error";

/** Raw prospect as scraped from a directory page. */
export interface RawProspect {
  /** Generated UUID. */
  id: string;

  /** Which directory URL produced this prospect. */
  source: string;

  /** Network-specific merchant / advertiser ID. */
  externalId?: string;

  name: string;
  websiteUrl: string;
  category?: string;

  /** e.g. "awin", "impact", "shareasale" */
  network?: string;

  /** Raw text like "5-10%". */
  commissionPreview?: string;

  description?: string;
  logoUrl?: string;

  discoveredAt: Date;
  status: ProspectStatus;
  error?: string;
}

// ========================== EXTRACTED PROFILE ==========================

/** A single commission tier / rate extracted from the affiliate page. */
export interface CommissionRate {
  /** "percentage" | "fixed" | "tiered" */
  type: string;
  /** e.g. "5%", "EUR 2.50", "5-15% tiered" */
  value: string;
  /** e.g. "on sales > EUR 50" */
  conditions?: string;
}

/** Cookie / tracking window details. */
export interface CookieDuration {
  days: number | null;
  /** Original text on the page. */
  raw: string;
}

/** Payment terms extracted from the affiliate page. */
export interface PaymentTerms {
  minimumPayout: string | null;
  paymentFrequency: string | null;
  paymentMethods: string[];
}

/** Data access / API / feed availability. */
export interface DataAccess {
  hasApi: boolean;
  /** "REST" | "GraphQL" | "CSV feed" | "XML feed" | null */
  apiType: string | null;
  feedUrl: string | null;
  /** URL to documentation page. */
  documentation: string | null;
}

/** Program requirements for joining. */
export interface ProgramRequirements {
  minimumTraffic: string | null;
  contentRestrictions: string[];
  geoRestrictions: string[];
  /** "automatic" | "manual review" | "application required" */
  approvalProcess: string | null;
}

/** Contact information for the affiliate program. */
export interface ProgramContact {
  affiliateManagerEmail: string | null;
  affiliateManagerName: string | null;
  applicationUrl: string | null;
  supportUrl: string | null;
}

/** Per-field confidence plus an overall score. */
export interface ExtractionConfidence {
  overall: number; // 0-1
  perField: Record<string, number>;
}

/** Full profile as extracted by the AI from one or more affiliate pages. */
export interface ExtractedProfile {
  prospectId: string;

  commissionRates: CommissionRate[];
  cookieDuration: CookieDuration;
  paymentTerms: PaymentTerms;
  dataAccess: DataAccess;
  requirements: ProgramRequirements;
  contact: ProgramContact;

  /** Free-form vertical-specific fields the AI found. */
  verticalData: Record<string, string>;

  confidence: ExtractionConfidence;

  extractedAt: Date;
  /** URLs that were analysed to build this profile. */
  sourceUrls: string[];
  /** Screenshot reference names. */
  screenshots: string[];
}

// ========================== SCORED PROSPECT ==========================

/** Breakdown of how a score was computed. */
export interface ScoreBreakdown {
  commissionRate: number;
  cookieDuration: number;
  apiAvailability: number;
  brandFit: number;
  bonuses: Array<{ reason: string; points: number }>;
  penalties: Array<{ reason: string; points: number }>;
}

/** A fully scored prospect ready for human review. */
export interface ScoredProspect extends RawProspect {
  profile: ExtractedProfile;
  /** 0 – 100 */
  score: number;
  scoreBreakdown: ScoreBreakdown;
  /** AI-generated 1–2 sentence recommendation. */
  recommendation: string;
}

// ========================== PIPELINE ==========================

/** Event callbacks for tracking pipeline progress. */
export interface PipelineEvents {
  onProspectDiscovered?: (prospect: RawProspect) => void;
  onProspectAnalyzing?: (prospect: RawProspect) => void;
  onProspectExtracted?: (prospect: RawProspect, profile: ExtractedProfile) => void;
  onProspectScored?: (prospect: ScoredProspect) => void;
  onProspectError?: (prospect: RawProspect, error: Error) => void;
  onScanProgress?: (progress: { completed: number; total: number; phase: string }) => void;
  onScanComplete?: (results: PipelineSummary) => void;
}

/** Summary returned when a pipeline run finishes. */
export interface PipelineSummary {
  totalDiscovered: number;
  totalAnalyzed: number;
  totalScored: number;
  averageScore: number;
  topProspects: ScoredProspect[];
  errors: Array<{ prospectId: string; error: string }>;
  durationMs: number;
}

// ========================== GENERIC SCRAPER CONFIG ==========================

/** CSS selector configuration for the GenericDirectoryScraper. */
export interface GenericScraperSelectors {
  /** Selector for each merchant card / row. */
  merchantCard: string;
  /** Relative selector for the merchant name within a card. */
  name: string;
  /** Relative selector for the merchant URL (link href). */
  url: string;
  /** Relative selector for description text. */
  description?: string;
  /** Relative selector for category / vertical label. */
  category?: string;
  /** Relative selector for commission preview text. */
  commission?: string;
  /** Relative selector for logo image (src attribute). */
  logo?: string;
}

/** Pagination strategy for the GenericDirectoryScraper. */
export interface PaginationConfig {
  type: "numbered" | "load-more" | "infinite-scroll" | "none";
  /** CSS selector for the "next page" or "load more" button. */
  nextSelector?: string;
  /** Max pages to follow before stopping. */
  maxPages: number;
  /** ms to wait after triggering load-more / scroll. */
  loadWaitMs: number;
}

// ========================== PAGE CONTENT ==========================

/** Preprocessed content from a single page. */
export interface PageContent {
  text: string;
  links: Array<{ href: string; text: string }>;
  tables: string[];
  headings: string[];
  metadata: Record<string, string>;
}
