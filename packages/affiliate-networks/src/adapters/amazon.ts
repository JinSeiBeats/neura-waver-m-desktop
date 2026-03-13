/**
 * Amazon Product Advertising API Adapter
 *
 * Integrates with Amazon's PA-API 5.0 to:
 * - Search products by keywords and categories
 * - Validate associate credentials
 *
 * Auth: HMAC-SHA256 signed requests (AWS Signature V4)
 *   - Access Key + Secret Key + Associate Tag
 *
 * Credentials mapping:
 *   apiKey      -> Amazon PA-API Access Key
 *   apiSecret   -> Amazon PA-API Secret Key
 *   publisherId -> Amazon Associate Tag (e.g. "mysite-20")
 *   accountId   -> (optional) Marketplace region ("de", "com", "co.uk")
 *   baseUrl     -> (optional) Full API host override
 *
 * Note: Amazon PA-API requires approval. The adapter handles signing
 * and rate limiting. PA-API allows 1 request/second per credential.
 *
 * @see https://webservices.amazon.com/paapi5/documentation/
 */

import { BaseAdapterClient, parsePriceToCents } from "../base-client";
import type {
  AffiliateNetworkAdapter,
  NetworkCredentials,
  SyncProductsOptions,
  SyncResult,
  ImportedProduct,
  ConnectionTestResult,
  AdapterLogger,
} from "../types";

// ==================== CONSTANTS ====================

/** PA-API rate limit: 1 request per second */
const RATE_LIMIT_MS = 1_000;

/** Marketplace region -> host mapping */
const MARKETPLACE_HOSTS: Record<string, string> = {
  com: "webservices.amazon.com",
  de: "webservices.amazon.de",
  "co.uk": "webservices.amazon.co.uk",
  fr: "webservices.amazon.fr",
  it: "webservices.amazon.it",
  es: "webservices.amazon.es",
  "co.jp": "webservices.amazon.co.jp",
  ca: "webservices.amazon.ca",
  "com.au": "webservices.amazon.com.au",
  nl: "webservices.amazon.nl",
  se: "webservices.amazon.se",
  pl: "webservices.amazon.pl",
  "com.be": "webservices.amazon.com.be",
};

/** Marketplace region -> partner type */
const MARKETPLACE_PARTNER_TYPES: Record<string, string> = {
  com: "Associates",
  de: "Associates",
  "co.uk": "Associates",
  fr: "Associates",
  it: "Associates",
  es: "Associates",
  ca: "Associates",
  "co.jp": "Associates",
  "com.au": "Associates",
  nl: "Associates",
  se: "Associates",
  pl: "Associates",
  "com.be": "Associates",
};

// ==================== PA-API TYPES ====================

interface PaApiSearchRequest {
  Keywords?: string;
  SearchIndex?: string;
  ItemCount?: number;
  ItemPage?: number;
  PartnerTag: string;
  PartnerType: string;
  Resources: string[];
}

interface PaApiSearchResponse {
  SearchResult?: {
    TotalResultCount?: number;
    Items?: PaApiItem[];
  };
  Errors?: Array<{ Code: string; Message: string }>;
}

interface PaApiItem {
  ASIN: string;
  DetailPageURL?: string;
  ItemInfo?: {
    Title?: { DisplayValue?: string };
    ByLineInfo?: {
      Brand?: { DisplayValue?: string };
      Manufacturer?: { DisplayValue?: string };
    };
    Classifications?: {
      Binding?: { DisplayValue?: string };
      ProductGroup?: { DisplayValue?: string };
    };
    Features?: { DisplayValues?: string[] };
  };
  Images?: {
    Primary?: {
      Large?: { URL?: string };
      Medium?: { URL?: string };
    };
    Variants?: Array<{
      Large?: { URL?: string };
    }>;
  };
  Offers?: {
    Listings?: Array<{
      Price?: {
        Amount?: number;
        Currency?: string;
        DisplayAmount?: string;
      };
      SavingBasis?: {
        Amount?: number;
        Currency?: string;
      };
      Availability?: {
        Message?: string;
        Type?: string;
      };
      DeliveryInfo?: {
        IsFreeShippingEligible?: boolean;
      };
    }>;
  };
}

// ==================== HELPERS ====================

function getHost(credentials: NetworkCredentials): string {
  if (credentials.baseUrl) return credentials.baseUrl as string;
  const region = (credentials.accountId as string) || "de";
  return MARKETPLACE_HOSTS[region] || MARKETPLACE_HOSTS.de;
}

function getPartnerType(credentials: NetworkCredentials): string {
  const region = (credentials.accountId as string) || "de";
  return MARKETPLACE_PARTNER_TYPES[region] || "Associates";
}

function parseAmazonAvailability(
  listing?: PaApiItem["Offers"],
): "in_stock" | "out_of_stock" | "unknown" {
  const firstListing = listing?.Listings?.[0];
  if (!firstListing?.Availability) return "unknown";

  const msg = (firstListing.Availability.Message || "").toLowerCase();
  if (msg.includes("in stock") || msg.includes("auf lager") || msg.includes("available")) {
    return "in_stock";
  }
  if (msg.includes("out of stock") || msg.includes("nicht verfügbar") || msg.includes("unavailable")) {
    return "out_of_stock";
  }
  return "unknown";
}

/**
 * Create HMAC-SHA256 signature for PA-API requests.
 *
 * PA-API 5.0 uses AWS Signature V4 which requires the Web Crypto API
 * or Node.js crypto module. This implementation uses the available
 * crypto primitives.
 */
async function signRequest(
  host: string,
  path: string,
  payload: string,
  accessKey: string,
  secretKey: string,
  region: string,
): Promise<Record<string, string>> {
  const now = new Date();
  const dateStamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const shortDate = dateStamp.substring(0, 8);
  const service = "ProductAdvertisingAPI";
  const credentialScope = `${shortDate}/${region}/${service}/aws4_request`;

  // Use Node.js crypto for signing
  let crypto: typeof import("crypto");
  try {
    crypto = await import("crypto");
  } catch {
    throw new Error("Node.js crypto module required for Amazon PA-API signing");
  }

  const hmacSha256 = (key: Buffer | string, data: string): Buffer => {
    return crypto.createHmac("sha256", key).update(data).digest();
  };

  const sha256Hex = (data: string): string => {
    return crypto.createHash("sha256").update(data).digest("hex");
  };

  const payloadHash = sha256Hex(payload);
  const canonicalHeaders = `content-encoding:amz-1.0\ncontent-type:application/json; charset=utf-8\nhost:${host}\nx-amz-date:${dateStamp}\nx-amz-target:com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems\n`;
  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";

  const canonicalRequest = [
    "POST",
    path,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    dateStamp,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = hmacSha256(
    hmacSha256(
      hmacSha256(
        hmacSha256(`AWS4${secretKey}`, shortDate),
        region,
      ),
      service,
    ),
    "aws4_request",
  );

  const signature = hmacSha256(signingKey, stringToSign).toString("hex");

  return {
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    "Content-Encoding": "amz-1.0",
    "Content-Type": "application/json; charset=utf-8",
    Host: host,
    "X-Amz-Date": dateStamp,
    "X-Amz-Target": "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems",
  };
}

// ==================== AMAZON CLIENT ====================

class AmazonAdapterClient extends BaseAdapterClient {
  protected getRateLimitDelay(): number {
    return RATE_LIMIT_MS;
  }
}

// ==================== EXPORTED ADAPTER ====================

export class AmazonAdapter implements AffiliateNetworkAdapter {
  readonly slug = "amazon";
  readonly name = "Amazon Associates";

  private client: AmazonAdapterClient;

  constructor(logger?: AdapterLogger) {
    this.client = new AmazonAdapterClient(logger);
  }

  // ==================== PRODUCT SYNC ====================

  async syncProducts(
    credentials: NetworkCredentials,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>> {
    const errors: Array<{ item: string; error: string }> = [];
    const items: ImportedProduct[] = [];

    if (!credentials.apiKey || !credentials.apiSecret || !credentials.publisherId) {
      return {
        created: 0, updated: 0, skipped: 0,
        errors: [{
          item: "credentials",
          error: "Amazon PA-API requires apiKey (access key), apiSecret (secret key), and publisherId (associate tag)",
        }],
        items: [],
      };
    }

    // Use campaignIds as search keywords, or fall back to a default search
    const searchTerms = options?.campaignIds?.length
      ? options.campaignIds
      : ["3d printer filament", "3d printer", "resin 3d printer"];

    const host = getHost(credentials);
    const region = (credentials.accountId as string) || "de";
    // Map marketplace TLD to AWS region for signing
    const awsRegion = region === "com" ? "us-east-1"
      : region === "co.uk" ? "eu-west-1"
      : region === "co.jp" ? "us-west-2"
      : region === "com.au" ? "us-west-2"
      : "eu-west-1";

    const maxProducts = options?.maxProducts || 100;

    for (const keyword of searchTerms) {
      if (items.length >= maxProducts) break;

      const maxPages = Math.min(10, Math.ceil((maxProducts - items.length) / 10));

      for (let page = 1; page <= maxPages; page++) {
        try {
          const request: PaApiSearchRequest = {
            Keywords: keyword,
            SearchIndex: "All",
            ItemCount: 10,
            ItemPage: page,
            PartnerTag: credentials.publisherId,
            PartnerType: getPartnerType(credentials),
            Resources: [
              "ItemInfo.Title",
              "ItemInfo.ByLineInfo",
              "ItemInfo.Classifications",
              "Images.Primary.Large",
              "Images.Variants.Large",
              "Offers.Listings.Price",
              "Offers.Listings.SavingBasis",
              "Offers.Listings.Availability.Message",
            ],
          };

          const path = "/paapi5/searchitems";
          const payload = JSON.stringify(request);
          const headers = await signRequest(host, path, payload, credentials.apiKey, credentials.apiSecret, awsRegion);

          const url = `https://${host}${path}`;
          const response = await this.client["fetchWithRetry"](
            url,
            {
              method: "POST",
              headers,
              body: payload,
            },
            credentials,
          );

          const data = (await response.json()) as PaApiSearchResponse;

          if (data.Errors && data.Errors.length > 0) {
            for (const err of data.Errors) {
              // TooManyRequests is transient, others may be structural
              if (err.Code !== "TooManyRequests") {
                errors.push({ item: keyword, error: `${err.Code}: ${err.Message}` });
              }
            }
            if (!data.SearchResult?.Items?.length) break;
          }

          const searchItems = data.SearchResult?.Items || [];
          if (searchItems.length === 0) break;

          for (const item of searchItems) {
            try {
              items.push(this.mapItemToProduct(item, credentials));
            } catch (err) {
              errors.push({
                item: item.ASIN,
                error: err instanceof Error ? err.message : String(err),
              });
            }
            if (items.length >= maxProducts) break;
          }

          // If fewer items than page size, no more pages
          if (searchItems.length < 10) break;
        } catch (err) {
          errors.push({
            item: `${keyword} page ${page}`,
            error: err instanceof Error ? err.message : String(err),
          });
          break;
        }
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

  // ==================== VALIDATE CREDENTIALS ====================

  async validateCredentials(credentials: NetworkCredentials): Promise<ConnectionTestResult> {
    try {
      if (!credentials.apiKey || !credentials.apiSecret || !credentials.publisherId) {
        return {
          valid: false,
          error: "Missing apiKey (access key), apiSecret (secret key), or publisherId (associate tag)",
        };
      }

      // Try a minimal search to validate credentials
      const result = await this.syncProducts(credentials, {
        campaignIds: ["test"],
        maxProducts: 1,
      });

      // If we get items or no auth errors, credentials are valid
      const authErrors = result.errors.filter(
        (e) => e.error.includes("401") || e.error.includes("403") || e.error.includes("InvalidParameterValue"),
      );

      if (authErrors.length > 0) {
        return {
          valid: false,
          error: authErrors.map((e) => e.error).join("; "),
        };
      }

      return {
        valid: true,
        info: `Credentials valid for associate tag: ${credentials.publisherId}`,
      };
    } catch (err) {
      return {
        valid: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ==================== PRIVATE HELPERS ====================

  private mapItemToProduct(
    item: PaApiItem,
    credentials: NetworkCredentials,
  ): ImportedProduct {
    const listing = item.Offers?.Listings?.[0];
    const price = listing?.Price?.Amount
      ? Math.round(listing.Price.Amount * 100)
      : undefined;
    const originalPrice = listing?.SavingBasis?.Amount
      ? Math.round(listing.SavingBasis.Amount * 100)
      : undefined;

    const imageUrls: string[] = [];
    if (item.Images?.Primary?.Large?.URL) {
      imageUrls.push(item.Images.Primary.Large.URL);
    }
    if (item.Images?.Variants) {
      for (const variant of item.Images.Variants) {
        if (variant.Large?.URL && !imageUrls.includes(variant.Large.URL)) {
          imageUrls.push(variant.Large.URL);
        }
      }
    }

    const region = (credentials.accountId as string) || "de";
    const affiliateTag = credentials.publisherId || "";
    const detailUrl = item.DetailPageURL || `https://www.amazon.${region}/dp/${item.ASIN}`;
    const affiliateUrl = detailUrl.includes("?")
      ? `${detailUrl}&tag=${affiliateTag}`
      : `${detailUrl}?tag=${affiliateTag}`;

    return {
      externalProductId: `amazon-${item.ASIN}`,
      productName: item.ItemInfo?.Title?.DisplayValue || item.ASIN,
      productUrl: detailUrl,
      affiliateUrl,
      imageUrl: imageUrls[0],
      additionalImageUrls: imageUrls.length > 1 ? imageUrls.slice(1) : undefined,
      priceCents: price,
      originalPriceCents: originalPrice && originalPrice !== price ? originalPrice : undefined,
      currency: (listing?.Price?.Currency || "EUR").toUpperCase(),
      category: item.ItemInfo?.Classifications?.ProductGroup?.DisplayValue,
      brand:
        item.ItemInfo?.ByLineInfo?.Brand?.DisplayValue ||
        item.ItemInfo?.ByLineInfo?.Manufacturer?.DisplayValue,
      description: item.ItemInfo?.Features?.DisplayValues?.join(" "),
      sku: item.ASIN,
      availability: parseAmazonAvailability(item.Offers),
      campaignId: `amazon-${region}`,
      campaignName: `Amazon ${region.toUpperCase()}`,
    };
  }
}
