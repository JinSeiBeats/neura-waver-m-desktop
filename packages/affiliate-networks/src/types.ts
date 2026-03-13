/**
 * Core types for the @mw/affiliate-networks package.
 *
 * These types define the shared contract between all affiliate network
 * adapters (Impact, AWIN, Amazon, UpPromote, Direct feeds, etc.).
 */

// ==================== CREDENTIALS ====================

/**
 * Credentials passed to each adapter call.
 * Each network uses different fields -- adapters validate what they need.
 *
 * Common patterns:
 * - Impact: accountSid + authToken (Basic Auth)
 * - AWIN: apiKey (token) + publisherId
 * - Amazon: apiKey (access key) + apiSecret (secret key) + publisherId (associate tag)
 * - UpPromote: apiKey + accountId (storeId)
 * - Direct: feedUrl (stored in apiKey or custom field)
 */
export interface NetworkCredentials {
  apiKey: string;
  apiSecret?: string;
  publisherId?: string;
  accountId?: string;
  /** Optional base URL override for the network's API */
  baseUrl?: string;
  /** Optional request timeout in milliseconds */
  timeout?: number;
  /** Additional network-specific fields */
  [key: string]: string | number | undefined;
}

// ==================== PRODUCT TYPES ====================

/**
 * A product imported from an affiliate network feed.
 * Normalized to a common shape regardless of source network.
 */
export interface ImportedProduct {
  /** Unique product ID from the affiliate network (prefixed with network slug) */
  externalProductId: string;
  /** Product name */
  productName: string;
  /** Direct product URL (non-affiliate) */
  productUrl: string;
  /** Affiliate URL with tracking */
  affiliateUrl: string;
  /** Product image URL */
  imageUrl?: string;
  /** Additional image URLs */
  additionalImageUrls?: string[];
  /** Price in cents (integer) */
  priceCents?: number;
  /** Original / list price in cents (before discount) */
  originalPriceCents?: number;
  /** Currency code (USD, EUR, GBP) */
  currency?: string;
  /** Product category from the network */
  category?: string;
  /** Brand / manufacturer name */
  brand?: string;
  /** Product description */
  description?: string;
  /** SKU or UPC */
  sku?: string;
  /** Availability status */
  availability?: "in_stock" | "out_of_stock" | "low_stock" | "unknown";
  /** Source campaign or merchant identifier */
  campaignId?: string;
  /** Source campaign or merchant name */
  campaignName?: string;
}

// ==================== DEAL / PROMO / AD TYPES ====================

/**
 * A deal or promotion from an affiliate network.
 */
export interface Deal {
  externalId: string;
  campaignId: string;
  campaignName?: string;
  name: string;
  description?: string;
  dealType?: string;
  discountType?: string;
  discountAmount?: string;
  discountPercent?: string;
  minimumPurchase?: string;
  dealScope?: string;
  trackingLink?: string;
  startDate?: Date;
  endDate?: Date;
}

/**
 * A promo code from an affiliate network.
 */
export interface PromoCode {
  externalId: string;
  campaignId?: string;
  campaignName?: string;
  code: string;
  description?: string;
  discountType?: string;
  discountAmount?: string;
  discountPercent?: string;
  minimumPurchase?: string;
  startDate?: Date;
  endDate?: Date;
  status?: string;
}

/**
 * An ad creative from an affiliate network.
 */
export interface Ad {
  externalId: string;
  campaignId?: string;
  campaignName?: string;
  name?: string;
  adType?: string;
  width?: number;
  height?: number;
  imageUrl?: string;
  trackingLink?: string;
  embedCode?: string;
  language?: string;
  status?: string;
}

// ==================== MARKETPLACE DISCOVERY ====================

/**
 * Query parameters for discovering programs in a network marketplace.
 */
export interface DiscoveryQuery {
  categories?: string[];
  keywords?: string[];
  region?: string;
  minCommissionRate?: number;
}

/**
 * A program listing from the network's marketplace.
 */
export interface ProgramListing {
  externalId: string;
  name: string;
  websiteUrl: string;
  category?: string;
  commissionRate?: string;
  cookieDuration?: string;
  description?: string;
  logoUrl?: string;
  status?: string;
}

// ==================== SYNC RESULT ====================

/**
 * Result of a sync operation.
 * Generic over the item type to work for products, deals, promos, or ads.
 */
export interface SyncResult<T> {
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{ item: string; error: string }>;
  items: T[];
}

// ==================== CONNECTION TEST ====================

/**
 * Result of testing API credentials.
 */
export interface ConnectionTestResult {
  valid: boolean;
  error?: string;
  info?: string;
}

// ==================== ADAPTER INTERFACE ====================

/**
 * The core adapter interface that every affiliate network must implement.
 *
 * Adapters are stateless: credentials are passed per-call, not stored.
 * This allows a single adapter instance to serve multiple accounts.
 */
export interface AffiliateNetworkAdapter {
  /** URL-safe slug identifying this network (e.g. "impact", "awin") */
  slug: string;
  /** Human-readable name (e.g. "Impact.com", "AWIN") */
  name: string;

  // ---- Product sync (required) ----

  /**
   * Fetch and normalize products from this network.
   * @param credentials - API credentials for authentication
   * @param options - Optional filters (e.g. siteKey, campaignIds)
   */
  syncProducts(
    credentials: NetworkCredentials,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>>;

  // ---- Marketing data sync (optional) ----

  /** Sync deals/promotions from the network */
  syncDeals?(credentials: NetworkCredentials): Promise<SyncResult<Deal>>;

  /** Sync promo codes from the network */
  syncPromoCodes?(credentials: NetworkCredentials): Promise<SyncResult<PromoCode>>;

  /** Sync ad creatives from the network */
  syncAds?(credentials: NetworkCredentials): Promise<SyncResult<Ad>>;

  // ---- Marketplace discovery (optional) ----

  /** Search the network's marketplace for programs/merchants */
  getMarketplacePrograms?(
    credentials: NetworkCredentials,
    query: DiscoveryQuery,
  ): Promise<ProgramListing[]>;

  // ---- Credential validation (required) ----

  /** Test whether the provided credentials are valid */
  validateCredentials(credentials: NetworkCredentials): Promise<ConnectionTestResult>;
}

// ==================== SYNC OPTIONS ====================

/**
 * Options for the syncProducts call.
 */
export interface SyncProductsOptions {
  /** Only fetch products updated since this date */
  since?: Date;
  /** Filter to specific campaign/merchant IDs */
  campaignIds?: string[];
  /** Consumer-side site key for product classification */
  siteKey?: string;
  /** Maximum number of products to fetch (for pagination / rate limit control) */
  maxProducts?: number;
}

// ==================== LOGGER ====================

/**
 * Optional logger interface for adapters.
 * Consumers can inject their own logger; if omitted, adapters are silent.
 */
export interface AdapterLogger {
  debug(message: string): void;
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}
