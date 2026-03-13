/**
 * Direct Feed Adapter
 *
 * For partners without a formal affiliate network -- imports products
 * from CSV or XML feed URLs, or accepts manual product data.
 *
 * Supports:
 * - CSV feeds (auto-detected by extension or content-type)
 * - XML feeds (basic RSS/Atom product feeds)
 * - Manual product arrays (pass-through)
 *
 * Credentials mapping:
 *   apiKey  -> Feed URL (for CSV/XML feeds)
 *   baseUrl -> (optional) Feed URL override
 *
 * No authentication is typically required for public feeds.
 * For authenticated feeds, apiSecret can hold a bearer token.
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
  AdapterLogger,
} from "../types";

// ==================== CONSTANTS ====================

/** Rate limit: generous for direct feeds */
const RATE_LIMIT_MS = 500;

/** Feed download timeout: 5 minutes for large feeds */
const FEED_TIMEOUT_MS = 300_000;

// ==================== XML TYPES ====================

/** Minimal product extracted from an XML feed */
interface XmlProduct {
  id: string;
  title: string;
  link: string;
  imageLink?: string;
  price?: string;
  currency?: string;
  brand?: string;
  category?: string;
  description?: string;
  availability?: string;
  sku?: string;
}

// ==================== DIRECT CLIENT ====================

class DirectAdapterClient extends BaseAdapterClient {
  protected getRateLimitDelay(): number {
    return RATE_LIMIT_MS;
  }

  /**
   * Download feed content from a URL.
   */
  async downloadFeed(
    url: string,
    credentials: NetworkCredentials,
  ): Promise<{ text: string; contentType: string }> {
    const headers: Record<string, string> = {
      Accept: "text/csv, application/xml, text/xml, application/rss+xml, text/plain, */*",
      "Accept-Encoding": "gzip, deflate",
    };

    // Add bearer token if provided
    if (credentials.apiSecret) {
      headers.Authorization = `Bearer ${credentials.apiSecret}`;
    }

    const response = await this.fetchWithRetry(
      url,
      { headers },
      { ...credentials, timeout: FEED_TIMEOUT_MS },
    );

    const contentType = response.headers.get("content-type") || "";
    const text = await response.text();

    return { text, contentType };
  }
}

// ==================== XML PARSER ====================

/**
 * Parse a basic XML product feed into product objects.
 *
 * Supports common XML feed formats:
 * - Google Merchant Center (g:id, g:title, g:link, g:price, etc.)
 * - RSS-style feeds (<item> elements)
 * - Generic <product> elements
 *
 * This is a lightweight regex-based parser. For production XML feeds
 * with complex namespaces, consumers should provide a proper XML parser.
 */
function parseXmlFeed(xml: string): XmlProduct[] {
  const products: XmlProduct[] = [];

  // Match <item> or <product> or <entry> blocks
  const itemRegex = /<(?:item|product|entry)\b[^>]*>([\s\S]*?)<\/(?:item|product|entry)>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];

    const id = extractXmlField(block, [
      "g:id", "id", "product_id", "sku", "asin",
    ]) || `direct-${products.length}`;

    const title = extractXmlField(block, [
      "g:title", "title", "product_name", "name",
    ]) || "";

    const link = extractXmlField(block, [
      "g:link", "link", "url", "product_url", "deep_link",
    ]) || "";

    if (!title && !link) continue;

    const imageLink = extractXmlField(block, [
      "g:image_link", "image_link", "image_url", "image", "enclosure",
    ]);

    const priceStr = extractXmlField(block, [
      "g:price", "price", "sale_price", "current_price",
    ]);

    // Extract currency from price string or dedicated field
    const currencyField = extractXmlField(block, ["g:currency", "currency"]);
    let currency = currencyField;
    let price = priceStr;
    if (priceStr && !currency) {
      // Try to extract currency from "29.99 EUR" format
      const priceMatch = priceStr.match(/^([\d.,]+)\s*([A-Z]{3})$/);
      if (priceMatch) {
        price = priceMatch[1];
        currency = priceMatch[2];
      }
    }

    products.push({
      id,
      title,
      link,
      imageLink: imageLink || undefined,
      price: price || undefined,
      currency: currency || undefined,
      brand: extractXmlField(block, ["g:brand", "brand", "manufacturer"]) || undefined,
      category: extractXmlField(block, [
        "g:product_type", "g:google_product_category", "category", "category_name",
      ]) || undefined,
      description: extractXmlField(block, [
        "g:description", "description", "content", "summary",
      ]) || undefined,
      availability: extractXmlField(block, [
        "g:availability", "availability", "stock", "in_stock",
      ]) || undefined,
      sku: extractXmlField(block, ["g:gtin", "g:mpn", "sku", "ean", "upc"]) || undefined,
    });
  }

  return products;
}

/**
 * Extract the text content of the first matching XML tag.
 */
function extractXmlField(block: string, tagNames: string[]): string | null {
  for (const tag of tagNames) {
    // Escaped tag name for regex (handles g: prefix)
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Match <tag>content</tag> or <tag attr="val">content</tag>
    const regex = new RegExp(`<${escaped}[^>]*>\\s*<!?\\[?C?D?A?T?A?\\[?([\\s\\S]*?)\\]?\\]?>?\\s*</${escaped}>`, "i");
    const match = block.match(regex);
    if (match && match[1]) {
      return match[1].trim()
        .replace(/<!\[CDATA\[/g, "")
        .replace(/\]\]>/g, "")
        .trim();
    }

    // Match self-closing with href or url attribute (for <link>)
    const selfClosingRegex = new RegExp(`<${escaped}[^>]*(?:href|url)="([^"]*)"[^>]*/?>`, "i");
    const selfMatch = block.match(selfClosingRegex);
    if (selfMatch && selfMatch[1]) {
      return selfMatch[1].trim();
    }
  }

  return null;
}

// ==================== HELPERS ====================

function detectFeedType(url: string, contentType: string): "csv" | "xml" | "unknown" {
  const lowerUrl = url.toLowerCase();
  const lowerCt = contentType.toLowerCase();

  if (
    lowerCt.includes("csv") ||
    lowerUrl.endsWith(".csv") ||
    lowerUrl.endsWith(".tsv")
  ) {
    return "csv";
  }

  if (
    lowerCt.includes("xml") ||
    lowerCt.includes("rss") ||
    lowerCt.includes("atom") ||
    lowerUrl.endsWith(".xml") ||
    lowerUrl.endsWith(".rss")
  ) {
    return "xml";
  }

  return "unknown";
}

function parseDirectAvailability(
  value?: string,
): "in_stock" | "out_of_stock" | "unknown" {
  if (!value) return "unknown";
  const lowered = value.toLowerCase().trim();

  if (
    lowered === "in stock" ||
    lowered === "in_stock" ||
    lowered === "instock" ||
    lowered === "1" ||
    lowered === "yes" ||
    lowered === "true" ||
    lowered === "available"
  ) {
    return "in_stock";
  }

  if (
    lowered === "out of stock" ||
    lowered === "out_of_stock" ||
    lowered === "outofstock" ||
    lowered === "0" ||
    lowered === "no" ||
    lowered === "false" ||
    lowered === "unavailable"
  ) {
    return "out_of_stock";
  }

  return "unknown";
}

// ==================== CSV COLUMN MAPPING ====================

interface CsvFeedRow {
  id?: string;
  product_id?: string;
  sku?: string;
  asin?: string;
  title?: string;
  product_name?: string;
  name?: string;
  link?: string;
  url?: string;
  product_url?: string;
  deep_link?: string;
  image_url?: string;
  image_link?: string;
  image?: string;
  price?: string;
  sale_price?: string;
  currency?: string;
  brand?: string;
  brand_name?: string;
  manufacturer?: string;
  category?: string;
  category_name?: string;
  description?: string;
  availability?: string;
  in_stock?: string;
  ean?: string;
  gtin?: string;
  upc?: string;
  [key: string]: string | undefined;
}

function mapCsvRowToProduct(
  row: CsvFeedRow,
  feedUrl: string,
): ImportedProduct {
  const id = row.id || row.product_id || row.sku || row.asin || "";
  const title = row.title || row.product_name || row.name || "";
  const link = row.link || row.url || row.product_url || row.deep_link || "";

  return {
    externalProductId: `direct-${id}`,
    productName: title,
    productUrl: link,
    affiliateUrl: link,
    imageUrl: row.image_url || row.image_link || row.image,
    priceCents: parsePriceToCents(row.price || row.sale_price),
    currency: (row.currency || "EUR").toUpperCase(),
    category: row.category || row.category_name,
    brand: row.brand || row.brand_name || row.manufacturer,
    description: row.description,
    sku: row.ean || row.gtin || row.upc || row.sku,
    availability: parseDirectAvailability(row.availability || row.in_stock),
    campaignId: "direct",
    campaignName: new URL(feedUrl).hostname,
  };
}

// ==================== EXPORTED ADAPTER ====================

export class DirectAdapter implements AffiliateNetworkAdapter {
  readonly slug = "direct";
  readonly name = "Direct Feed";

  private client: DirectAdapterClient;

  constructor(logger?: AdapterLogger) {
    this.client = new DirectAdapterClient(logger);
  }

  // ==================== PRODUCT SYNC ====================

  async syncProducts(
    credentials: NetworkCredentials,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>> {
    const errors: Array<{ item: string; error: string }> = [];
    const items: ImportedProduct[] = [];

    const feedUrl = (credentials.baseUrl as string) || credentials.apiKey;
    if (!feedUrl) {
      return {
        created: 0, updated: 0, skipped: 0,
        errors: [{ item: "credentials", error: "No feed URL provided (set apiKey or baseUrl)" }],
        items: [],
      };
    }

    try {
      const { text, contentType } = await this.client.downloadFeed(feedUrl, credentials);

      if (!text || text.length === 0) {
        return {
          created: 0, updated: 0, skipped: 0,
          errors: [{ item: feedUrl, error: "Empty feed content" }],
          items: [],
        };
      }

      // Auto-detect feed type
      let feedType = detectFeedType(feedUrl, contentType);

      // Heuristic fallback: check content for XML declaration or CSV header
      if (feedType === "unknown") {
        const trimmed = text.trimStart();
        if (trimmed.startsWith("<?xml") || trimmed.startsWith("<rss") || trimmed.startsWith("<feed") || trimmed.startsWith("<products")) {
          feedType = "xml";
        } else {
          feedType = "csv";
        }
      }

      if (feedType === "csv") {
        const rows = parseCSV<CsvFeedRow>(text);
        for (const row of rows) {
          try {
            items.push(mapCsvRowToProduct(row, feedUrl));
          } catch (err) {
            errors.push({
              item: row.product_name || row.title || row.id || "unknown",
              error: err instanceof Error ? err.message : String(err),
            });
          }
          if (options?.maxProducts && items.length >= options.maxProducts) break;
        }
      } else {
        const xmlProducts = parseXmlFeed(text);
        for (const xp of xmlProducts) {
          try {
            items.push({
              externalProductId: `direct-${xp.id}`,
              productName: xp.title,
              productUrl: xp.link,
              affiliateUrl: xp.link,
              imageUrl: xp.imageLink,
              priceCents: parsePriceToCents(xp.price),
              currency: (xp.currency || "EUR").toUpperCase(),
              category: xp.category,
              brand: xp.brand,
              description: xp.description,
              sku: xp.sku,
              availability: parseDirectAvailability(xp.availability),
              campaignId: "direct",
              campaignName: new URL(feedUrl).hostname,
            });
          } catch (err) {
            errors.push({
              item: xp.title || xp.id,
              error: err instanceof Error ? err.message : String(err),
            });
          }
          if (options?.maxProducts && items.length >= options.maxProducts) break;
        }
      }
    } catch (err) {
      errors.push({
        item: feedUrl,
        error: err instanceof Error ? err.message : String(err),
      });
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
    const feedUrl = (credentials.baseUrl as string) || credentials.apiKey;
    if (!feedUrl) {
      return { valid: false, error: "No feed URL provided" };
    }

    try {
      const { text, contentType } = await this.client.downloadFeed(feedUrl, credentials);

      if (!text || text.length === 0) {
        return { valid: false, error: "Feed returned empty content" };
      }

      const feedType = detectFeedType(feedUrl, contentType);
      return {
        valid: true,
        info: `Feed accessible. Type: ${feedType === "unknown" ? "auto-detected" : feedType}. Size: ${(text.length / 1024).toFixed(1)} KB`,
      };
    } catch (err) {
      return {
        valid: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

// ==================== EXPORTED UTILITIES ====================

/**
 * Parse a CSV feed from a URL and return normalized products.
 * Convenience function for consumers who want direct CSV parsing.
 */
export async function parseCsvFeed(
  url: string,
  credentials?: NetworkCredentials,
  logger?: AdapterLogger,
): Promise<ImportedProduct[]> {
  const adapter = new DirectAdapter(logger);
  const result = await adapter.syncProducts(
    credentials || { apiKey: url },
  );
  return result.items;
}

/**
 * Parse an XML feed from a URL and return normalized products.
 * Convenience function for consumers who want direct XML parsing.
 */
export async function parseXmlFeedFromUrl(
  url: string,
  credentials?: NetworkCredentials,
  logger?: AdapterLogger,
): Promise<ImportedProduct[]> {
  const client = new DirectAdapterClient(logger);
  const creds = credentials || { apiKey: url };
  const { text } = await client.downloadFeed(url, creds);
  const xmlProducts = parseXmlFeed(text);

  return xmlProducts.map((xp) => ({
    externalProductId: `direct-${xp.id}`,
    productName: xp.title,
    productUrl: xp.link,
    affiliateUrl: xp.link,
    imageUrl: xp.imageLink,
    priceCents: parsePriceToCents(xp.price),
    currency: (xp.currency || "EUR").toUpperCase(),
    category: xp.category,
    brand: xp.brand,
    description: xp.description,
    sku: xp.sku,
    availability: parseDirectAvailability(xp.availability),
    campaignId: "direct",
    campaignName: new URL(url).hostname,
  }));
}
