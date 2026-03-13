/**
 * AWIN (Affiliate Window) Network Adapter
 *
 * Integrates with AWIN's Product Data feed API to:
 * - Download and parse CSV product feeds from joined merchants
 * - Validate API tokens
 * - Search the feed list for new merchants
 *
 * Auth: API token passed in URL for feed list, bearer for Publisher API
 * Feed list: https://productdata.awin.com/datafeed/list/apikey/{TOKEN}
 * Publisher API: https://api.awin.com
 *
 * Credentials mapping:
 *   apiKey      -> AWIN API token
 *   publisherId -> AWIN Publisher ID
 *   baseUrl     -> (optional) Feed list URL override
 *
 * @see https://wiki.awin.com/index.php/Product_Feed_APIs
 */

import { BaseAdapterClient, parsePriceToCents } from "../base-client";
import { parseCSV } from "../csv-parser";
import type {
  AffiliateNetworkAdapter,
  NetworkCredentials,
  SyncProductsOptions,
  SyncResult,
  ImportedProduct,
  ConnectionTestResult,
  DiscoveryQuery,
  ProgramListing,
  AdapterLogger,
} from "../types";

// ==================== CONSTANTS ====================

const DEFAULT_FEED_LIST_URL = "https://productdata.awin.com/datafeed/list/apikey";

/** Rate limit: 20 requests per minute = 1 request per 3 seconds */
const RATE_LIMIT_MS = 3_000;

/** Feed download timeout: 3 minutes for large feeds */
const FEED_TIMEOUT_MS = 180_000;

// ==================== AWIN FEED TYPES ====================

interface AwinFeedRow {
  product_id: string;
  product_name: string;
  merchant_name: string;
  merchant_id: string;
  description: string;
  category_name: string;
  category_id: string;
  price: string;
  currency: string;
  deep_link: string;
  image_url: string;
  brand_name: string;
  rrp_price?: string;
  display_price?: string;
  delivery_cost?: string;
  in_stock?: string;
  stock_quantity?: string;
  ean?: string;
  large_image?: string;
  merchant_image_url?: string;
  [key: string]: string | undefined;
}

interface AwinFeedInfo {
  feed_id: number;
  advertiser_id: number;
  advertiser_name: string;
  feed_name: string;
  language: string;
  vertical: string;
  last_imported: string;
  last_checked: string;
  no_products: number;
  url: string;
}

// ==================== HELPERS ====================

function getApiToken(credentials: NetworkCredentials): string {
  return credentials.apiKey || "";
}

function getFeedListUrl(credentials: NetworkCredentials): string {
  return (credentials.baseUrl as string) || DEFAULT_FEED_LIST_URL;
}

function parseAvailability(
  row: AwinFeedRow,
): "in_stock" | "out_of_stock" | "low_stock" | "unknown" {
  const inStock = (row.in_stock || "").toLowerCase().trim();

  if (inStock === "1" || inStock === "yes" || inStock === "true") {
    const qty = parseInt(row.stock_quantity || "", 10);
    if (!isNaN(qty) && qty > 0 && qty <= 5) return "low_stock";
    return "in_stock";
  }

  if (inStock === "0" || inStock === "no" || inStock === "false") {
    return "out_of_stock";
  }

  return "unknown";
}

// ==================== AWIN CLIENT ====================

class AwinAdapterClient extends BaseAdapterClient {
  protected getRateLimitDelay(): number {
    return RATE_LIMIT_MS;
  }

  /**
   * Fetch the list of available product feeds from AWIN.
   */
  async fetchFeedList(credentials: NetworkCredentials): Promise<AwinFeedInfo[]> {
    const token = getApiToken(credentials);
    const url = `${getFeedListUrl(credentials)}/${token}`;

    const response = await this.fetchWithRetry(
      url,
      { headers: { Accept: "application/json" } },
      credentials,
    );

    const data = await response.json();

    if (Array.isArray(data)) return data as AwinFeedInfo[];
    if (data && typeof data === "object" && "feeds" in data) {
      return (data as { feeds: AwinFeedInfo[] }).feeds;
    }

    return [];
  }

  /**
   * Download a CSV feed from its URL.
   */
  async downloadFeed(feedUrl: string, credentials: NetworkCredentials): Promise<string> {
    const response = await this.fetchWithRetry(
      feedUrl,
      {
        headers: {
          Accept: "text/csv, application/csv, text/plain, */*",
          "Accept-Encoding": "gzip, deflate",
        },
      },
      { ...credentials, timeout: FEED_TIMEOUT_MS },
    );

    return response.text();
  }
}

// ==================== EXPORTED ADAPTER ====================

export class AwinAdapter implements AffiliateNetworkAdapter {
  readonly slug = "awin";
  readonly name = "AWIN";

  private client: AwinAdapterClient;

  constructor(logger?: AdapterLogger) {
    this.client = new AwinAdapterClient(logger);
  }

  // ==================== PRODUCT SYNC ====================

  async syncProducts(
    credentials: NetworkCredentials,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>> {
    const errors: Array<{ item: string; error: string }> = [];
    const items: ImportedProduct[] = [];

    const token = getApiToken(credentials);
    if (!token) {
      return {
        created: 0, updated: 0, skipped: 0,
        errors: [{ item: "credentials", error: "AWIN API token not configured" }],
        items: [],
      };
    }

    // Step 1: Fetch available feeds
    let feeds: AwinFeedInfo[];
    try {
      feeds = await this.client.fetchFeedList(credentials);
    } catch (err) {
      return {
        created: 0, updated: 0, skipped: 0,
        errors: [{ item: "feed-list", error: err instanceof Error ? err.message : String(err) }],
        items: [],
      };
    }

    // Step 2: Filter feeds to requested campaigns (merchant IDs)
    if (options?.campaignIds && options.campaignIds.length > 0) {
      const targetIds = new Set(options.campaignIds.map(Number));
      feeds = feeds.filter((f) => targetIds.has(f.advertiser_id));
    }

    // Step 3: Download and parse each feed
    for (const feed of feeds) {
      try {
        const csvText = await this.client.downloadFeed(feed.url, credentials);
        if (!csvText || csvText.length === 0) {
          errors.push({ item: feed.advertiser_name, error: "Empty feed data" });
          continue;
        }

        const rows = parseCSV<AwinFeedRow>(csvText);

        for (const row of rows) {
          try {
            items.push(this.convertRowToProduct(row, feed));
          } catch (err) {
            errors.push({
              item: row.product_name || row.product_id || "unknown",
              error: err instanceof Error ? err.message : String(err),
            });
          }

          if (options?.maxProducts && items.length >= options.maxProducts) break;
        }

        if (options?.maxProducts && items.length >= options.maxProducts) break;
      } catch (err) {
        errors.push({
          item: feed.advertiser_name,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      created: items.length,
      updated: 0,
      skipped: 0,
      errors,
      items,
    };
  }

  // ==================== MARKETPLACE DISCOVERY ====================

  async getMarketplacePrograms(
    credentials: NetworkCredentials,
    query: DiscoveryQuery,
  ): Promise<ProgramListing[]> {
    const feeds = await this.client.fetchFeedList(credentials);
    const results: ProgramListing[] = [];

    const keywords = (query.keywords || []).map((k) => k.toLowerCase());
    const categories = (query.categories || []).map((c) => c.toLowerCase());

    for (const feed of feeds) {
      const text = `${feed.advertiser_name} ${feed.feed_name} ${feed.vertical}`.toLowerCase();

      const matchesKeyword = keywords.length === 0 || keywords.some((kw) => text.includes(kw));
      const matchesCategory = categories.length === 0 || categories.some((cat) => text.includes(cat));

      if (matchesKeyword && matchesCategory) {
        results.push({
          externalId: String(feed.advertiser_id),
          name: feed.advertiser_name,
          websiteUrl: "",
          category: feed.vertical,
          description: `${feed.feed_name} (${feed.language}) - ${feed.no_products} products`,
        });
      }
    }

    // Deduplicate by advertiser ID
    const seen = new Set<string>();
    return results.filter((r) => {
      if (seen.has(r.externalId)) return false;
      seen.add(r.externalId);
      return true;
    });
  }

  // ==================== VALIDATE CREDENTIALS ====================

  async validateCredentials(credentials: NetworkCredentials): Promise<ConnectionTestResult> {
    try {
      const token = getApiToken(credentials);
      if (!token) {
        return { valid: false, error: "AWIN API token not configured" };
      }

      const feeds = await this.client.fetchFeedList(credentials);

      return {
        valid: true,
        info: `Connected successfully. Found ${feeds.length} available feeds.`,
      };
    } catch (err) {
      return {
        valid: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ==================== PRIVATE HELPERS ====================

  private convertRowToProduct(row: AwinFeedRow, feed: AwinFeedInfo): ImportedProduct {
    const price = parsePriceToCents(row.price);
    const originalPrice = parsePriceToCents(row.rrp_price);

    const imageUrls: string[] = [];
    if (row.image_url) imageUrls.push(row.image_url);
    if (row.large_image && row.large_image !== row.image_url) {
      imageUrls.push(row.large_image);
    }
    if (row.merchant_image_url && !imageUrls.includes(row.merchant_image_url)) {
      imageUrls.push(row.merchant_image_url);
    }

    return {
      externalProductId: `awin-${feed.advertiser_id}-${row.product_id}`,
      productName: row.product_name || "",
      productUrl: row.deep_link || "",
      affiliateUrl: row.deep_link || "",
      imageUrl: imageUrls[0],
      additionalImageUrls: imageUrls.length > 1 ? imageUrls.slice(1) : undefined,
      priceCents: price,
      originalPriceCents: originalPrice && originalPrice !== price ? originalPrice : undefined,
      currency: (row.currency || "EUR").toUpperCase(),
      category: row.category_name,
      brand: row.brand_name || feed.advertiser_name,
      description: row.description,
      sku: row.ean,
      availability: parseAvailability(row),
      campaignId: String(feed.advertiser_id),
      campaignName: feed.advertiser_name,
    };
  }
}
