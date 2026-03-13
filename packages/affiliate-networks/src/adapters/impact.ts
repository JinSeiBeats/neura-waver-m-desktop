/**
 * Impact.com Affiliate Network Adapter
 *
 * Integrates with Impact.com's Mediapartners REST API to:
 * - Fetch product catalogs from joined campaigns
 * - Sync deals, promo codes, and ad creatives
 * - Search the Impact marketplace for new programs
 * - Create tracking links
 *
 * Auth: HTTP Basic Authentication (Account SID + Auth Token)
 * Base URL: https://api.impact.com/Mediapartners/{AccountSID}/
 *
 * Credentials mapping:
 *   accountId  -> Impact Account SID
 *   apiSecret  -> Impact Auth Token
 *   baseUrl    -> (optional) API base URL override
 *
 * @see https://developer.impact.com/
 */

import { BaseAdapterClient, buildBasicAuth, parsePriceToCents } from "../base-client";
import type {
  AffiliateNetworkAdapter,
  NetworkCredentials,
  SyncProductsOptions,
  SyncResult,
  ImportedProduct,
  Deal,
  PromoCode,
  Ad,
  ConnectionTestResult,
  DiscoveryQuery,
  ProgramListing,
  AdapterLogger,
} from "../types";

// ==================== CONSTANTS ====================

const DEFAULT_IMPACT_API_BASE = "https://api.impact.com/Mediapartners";

/** Rate limit: ~10 requests per second */
const RATE_LIMIT_MS = 100;

/** Default page size for catalog item searches */
const DEFAULT_PAGE_SIZE = 100;

/** Maximum pages to fetch per campaign before moving on */
const MAX_PAGES_PER_CAMPAIGN = 50;

// ==================== IMPACT API RESPONSE TYPES ====================

interface ImpactCampaign {
  CampaignId: string;
  CampaignName: string;
  CampaignUrl?: string;
  CampaignDescription?: string;
  AdvertiserName?: string;
  Status?: string;
}

interface ImpactCampaignsResponse {
  Campaigns: ImpactCampaign[];
  "@nextpageuri"?: string;
  TotalCount?: number;
}

interface ImpactCatalogItem {
  Id: string;
  CatalogItemId?: string;
  Name: string;
  Description?: string;
  Price: string;
  OriginalPrice?: string;
  CurrentPrice?: string;
  SalePrice?: string;
  Currency?: string;
  ImageUrl?: string;
  Url?: string;
  TrackingLink?: string;
  AffiliateUrl?: string;
  Brand?: string;
  Manufacturer?: string;
  Category?: string;
  SubCategory?: string;
  Sku?: string;
  Upc?: string;
  StockAvailability?: string;
  CampaignId?: string;
  CampaignName?: string;
  Labels?: string[];
  AdditionalImageUrls?: string[];
}

interface ImpactCatalogResponse {
  Items: ImpactCatalogItem[];
  Products?: ImpactCatalogItem[];
  "@nextpageuri"?: string;
  TotalCount?: number;
}

interface ImpactCatalogListEntry {
  id: string;
  name: string;
  status: string;
}

interface ImpactDealResponse {
  Id: string;
  Name: string;
  Description?: string;
  Type?: string;
  State?: string;
  StartDate?: string;
  EndDate?: string;
  DiscountType?: string;
  DiscountAmount?: string;
  DiscountCurrency?: string;
  DiscountPercent?: string;
  MinimumPurchaseAmount?: string;
  Scope?: string;
  TrackingLink?: string;
  DefaultTrackingLink?: string;
  CampaignId?: string;
  CampaignName?: string;
}

interface ImpactDealsListResponse {
  Deals: ImpactDealResponse[];
  "@nextpageuri"?: string;
}

interface ImpactPromoCodeResponse {
  Id: string;
  CampaignId?: string;
  CampaignName?: string;
  Code: string;
  Description?: string;
  Type?: string;
  DiscountType?: string;
  DiscountAmount?: string;
  DiscountPercent?: string;
  MinimumPurchaseAmount?: string;
  StartDate?: string;
  EndDate?: string;
  Status?: string;
}

interface ImpactPromoCodesListResponse {
  PromoCodes: ImpactPromoCodeResponse[];
  "@nextpageuri"?: string;
}

interface ImpactAdResponse {
  Id: string;
  CampaignId?: string;
  CampaignName?: string;
  Name?: string;
  Type?: string;
  Width?: number;
  Height?: number;
  Code?: string;
  IFrameCode?: string;
  ImageUrl?: string;
  TrackingLink?: string;
  Language?: string;
  Status?: string;
}

interface ImpactAdsListResponse {
  Ads: ImpactAdResponse[];
  "@nextpageuri"?: string;
}

// ==================== HELPERS ====================

function getAccountSid(credentials: NetworkCredentials): string {
  return (credentials.accountId as string) || credentials.apiKey;
}

function getAuthToken(credentials: NetworkCredentials): string {
  return credentials.apiSecret || "";
}

function getBaseUrl(credentials: NetworkCredentials): string {
  return (credentials.baseUrl as string) || DEFAULT_IMPACT_API_BASE;
}

function buildUrl(credentials: NetworkCredentials, path: string): string {
  const sid = getAccountSid(credentials);
  const base = getBaseUrl(credentials);
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${base}/${sid}/${cleanPath}`;
}

function getAuthHeaders(credentials: NetworkCredentials): Record<string, string> {
  const sid = getAccountSid(credentials);
  const token = getAuthToken(credentials);
  return {
    Authorization: buildBasicAuth(sid, token),
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

function resolveNextPageUrl(nextPageUri: string): string {
  if (nextPageUri.startsWith("http")) return nextPageUri;
  return `https://api.impact.com${nextPageUri}`;
}

function parseStockAvailability(
  status?: string,
): "in_stock" | "out_of_stock" | "low_stock" | "unknown" {
  if (!status) return "unknown";
  const lowered = status.toLowerCase();

  if (lowered === "instock" || lowered === "in stock" || lowered === "in_stock") {
    return "in_stock";
  }
  if (lowered === "outofstock" || lowered === "out of stock" || lowered === "out_of_stock") {
    return "out_of_stock";
  }
  if (lowered.includes("limited") || lowered.includes("low")) {
    return "low_stock";
  }
  if (lowered.includes("preorder") || lowered.includes("backorder")) {
    return "out_of_stock";
  }
  return "unknown";
}

function parseISODate(dateStr?: string): Date | undefined {
  if (!dateStr) return undefined;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? undefined : d;
}

// ==================== IMPACT ADAPTER ====================

class ImpactAdapterClient extends BaseAdapterClient {
  protected getRateLimitDelay(): number {
    return RATE_LIMIT_MS;
  }

  /** Paginated GET that follows @nextpageuri links */
  async paginatedGet<TResponse extends { "@nextpageuri"?: string }, TItem>(
    initialUrl: string,
    credentials: NetworkCredentials,
    extractItems: (response: TResponse) => TItem[],
  ): Promise<TItem[]> {
    const allItems: TItem[] = [];
    let url: string | null = initialUrl;

    while (url) {
      const response = await this.fetchWithRetry(
        url,
        { headers: getAuthHeaders(credentials) as Record<string, string> },
        credentials,
      );
      const data = (await response.json()) as TResponse;
      const items = extractItems(data);
      allItems.push(...items);
      url = data["@nextpageuri"] ? resolveNextPageUrl(data["@nextpageuri"]) : null;
    }

    return allItems;
  }
}

// ==================== EXPORTED ADAPTER ====================

export class ImpactAdapter implements AffiliateNetworkAdapter {
  readonly slug = "impact";
  readonly name = "Impact.com";

  private client: ImpactAdapterClient;

  constructor(logger?: AdapterLogger) {
    this.client = new ImpactAdapterClient(logger);
  }

  // ==================== PRODUCT SYNC ====================

  async syncProducts(
    credentials: NetworkCredentials,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>> {
    const errors: Array<{ item: string; error: string }> = [];
    const items: ImportedProduct[] = [];
    const seen = new Set<string>();

    // Step 1: Get joined campaigns
    let campaigns: ImpactCampaign[];
    try {
      campaigns = await this.getCampaigns(credentials);
    } catch (err) {
      return {
        created: 0,
        updated: 0,
        skipped: 0,
        errors: [{ item: "campaigns", error: err instanceof Error ? err.message : String(err) }],
        items: [],
      };
    }

    // Filter to requested campaign IDs if provided
    if (options?.campaignIds && options.campaignIds.length > 0) {
      const targetIds = new Set(options.campaignIds);
      campaigns = campaigns.filter((c) => targetIds.has(c.CampaignId));
    }

    // Step 2: Search each campaign's catalog
    for (const campaign of campaigns) {
      try {
        const catalogItems = await this.searchCampaignCatalog(
          credentials,
          campaign.CampaignId,
          options,
        );

        for (const item of catalogItems) {
          const id = item.Id || item.CatalogItemId || item.Sku || "";
          const dedupKey = `${campaign.CampaignId}-${id}`;
          if (seen.has(dedupKey)) continue;
          seen.add(dedupKey);

          try {
            items.push(this.mapCatalogItemToProduct(item, campaign));
          } catch (mapErr) {
            errors.push({
              item: item.Name || id,
              error: mapErr instanceof Error ? mapErr.message : String(mapErr),
            });
          }

          if (options?.maxProducts && items.length >= options.maxProducts) break;
        }

        if (options?.maxProducts && items.length >= options.maxProducts) break;
      } catch (err) {
        errors.push({
          item: campaign.CampaignName || campaign.CampaignId,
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

  // ==================== DEALS ====================

  async syncDeals(credentials: NetworkCredentials): Promise<SyncResult<Deal>> {
    const errors: Array<{ item: string; error: string }> = [];
    const allDeals: Deal[] = [];

    const campaigns = await this.getCampaigns(credentials);

    for (const campaign of campaigns) {
      try {
        const url = buildUrl(credentials, `Campaigns/${campaign.CampaignId}/Deals`);
        const rawDeals = await this.client.paginatedGet<ImpactDealsListResponse, ImpactDealResponse>(
          url,
          credentials,
          (r) => r.Deals || [],
        );

        for (const d of rawDeals) {
          allDeals.push({
            externalId: d.Id,
            campaignId: d.CampaignId || campaign.CampaignId,
            campaignName: d.CampaignName || campaign.CampaignName,
            name: d.Name,
            description: d.Description,
            dealType: d.Type,
            discountType: d.DiscountType,
            discountAmount: d.DiscountAmount,
            discountPercent: d.DiscountPercent,
            minimumPurchase: d.MinimumPurchaseAmount,
            dealScope: d.Scope,
            trackingLink: d.TrackingLink || d.DefaultTrackingLink,
            startDate: parseISODate(d.StartDate),
            endDate: parseISODate(d.EndDate),
          });
        }
      } catch (err) {
        errors.push({
          item: campaign.CampaignName || campaign.CampaignId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      created: allDeals.length,
      updated: 0,
      skipped: 0,
      errors,
      items: allDeals,
    };
  }

  // ==================== PROMO CODES ====================

  async syncPromoCodes(credentials: NetworkCredentials): Promise<SyncResult<PromoCode>> {
    const errors: Array<{ item: string; error: string }> = [];

    try {
      const url = buildUrl(credentials, "PromoCodes");
      const rawPromos = await this.client.paginatedGet<ImpactPromoCodesListResponse, ImpactPromoCodeResponse>(
        url,
        credentials,
        (r) => r.PromoCodes || [],
      );

      const items: PromoCode[] = rawPromos.map((p) => ({
        externalId: p.Id,
        campaignId: p.CampaignId,
        campaignName: p.CampaignName,
        code: p.Code,
        description: p.Description,
        discountType: p.DiscountType,
        discountAmount: p.DiscountAmount,
        discountPercent: p.DiscountPercent,
        minimumPurchase: p.MinimumPurchaseAmount,
        startDate: parseISODate(p.StartDate),
        endDate: parseISODate(p.EndDate),
        status: p.Status,
      }));

      return { created: items.length, updated: 0, skipped: 0, errors, items };
    } catch (err) {
      errors.push({
        item: "promo-codes",
        error: err instanceof Error ? err.message : String(err),
      });
      return { created: 0, updated: 0, skipped: 0, errors, items: [] };
    }
  }

  // ==================== ADS ====================

  async syncAds(credentials: NetworkCredentials): Promise<SyncResult<Ad>> {
    const errors: Array<{ item: string; error: string }> = [];

    try {
      const url = buildUrl(credentials, "Ads");
      const rawAds = await this.client.paginatedGet<ImpactAdsListResponse, ImpactAdResponse>(
        url,
        credentials,
        (r) => r.Ads || [],
      );

      const items: Ad[] = rawAds.map((a) => ({
        externalId: a.Id,
        campaignId: a.CampaignId,
        campaignName: a.CampaignName,
        name: a.Name,
        adType: a.Type,
        width: a.Width,
        height: a.Height,
        imageUrl: a.ImageUrl,
        trackingLink: a.TrackingLink,
        embedCode: a.Code || a.IFrameCode,
        language: a.Language,
        status: a.Status,
      }));

      return { created: items.length, updated: 0, skipped: 0, errors, items };
    } catch (err) {
      errors.push({
        item: "ads",
        error: err instanceof Error ? err.message : String(err),
      });
      return { created: 0, updated: 0, skipped: 0, errors, items: [] };
    }
  }

  // ==================== MARKETPLACE DISCOVERY ====================

  async getMarketplacePrograms(
    credentials: NetworkCredentials,
    query: DiscoveryQuery,
  ): Promise<ProgramListing[]> {
    // Impact doesn't have a true open marketplace search API.
    // We list joined campaigns and filter by the query criteria.
    const campaigns = await this.getCampaigns(credentials);
    const results: ProgramListing[] = [];

    const keywords = (query.keywords || []).map((k) => k.toLowerCase());
    const categories = (query.categories || []).map((c) => c.toLowerCase());

    for (const c of campaigns) {
      const text = `${c.CampaignName || ""} ${c.CampaignDescription || ""} ${c.AdvertiserName || ""}`.toLowerCase();

      const matchesKeyword = keywords.length === 0 || keywords.some((kw) => text.includes(kw));
      const matchesCategory = categories.length === 0 || categories.some((cat) => text.includes(cat));

      if (matchesKeyword && matchesCategory) {
        results.push({
          externalId: c.CampaignId,
          name: c.CampaignName,
          websiteUrl: c.CampaignUrl || "",
          description: c.CampaignDescription,
          category: undefined,
          status: c.Status,
        });
      }
    }

    return results;
  }

  // ==================== VALIDATE CREDENTIALS ====================

  async validateCredentials(credentials: NetworkCredentials): Promise<ConnectionTestResult> {
    try {
      const sid = getAccountSid(credentials);
      const token = getAuthToken(credentials);

      if (!sid || !token) {
        return {
          valid: false,
          error: "Missing accountId (Account SID) or apiSecret (Auth Token)",
        };
      }

      const url = buildUrl(credentials, "Catalogs");
      const response = await this.client["fetchWithRetry"](
        url,
        { headers: getAuthHeaders(credentials) as Record<string, string> },
        credentials,
      );

      if (response.ok) {
        const data = (await response.json()) as Record<string, unknown>;
        const catalogs = (data.Catalogs || data.catalogs || []) as unknown[];
        return {
          valid: true,
          info: `Connected successfully. Found ${catalogs.length} catalogs.`,
        };
      }

      return {
        valid: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    } catch (err) {
      return {
        valid: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // ==================== PRIVATE HELPERS ====================

  private async getCampaigns(credentials: NetworkCredentials): Promise<ImpactCampaign[]> {
    const url = buildUrl(credentials, "Campaigns");
    return this.client.paginatedGet<ImpactCampaignsResponse, ImpactCampaign>(
      url,
      credentials,
      (r) => r.Campaigns || [],
    );
  }

  private async searchCampaignCatalog(
    credentials: NetworkCredentials,
    campaignId: string,
    options?: SyncProductsOptions,
  ): Promise<ImpactCatalogItem[]> {
    const allItems: ImpactCatalogItem[] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage && page <= MAX_PAGES_PER_CAMPAIGN) {
      const params = new URLSearchParams({
        CampaignId: campaignId,
        PageSize: String(DEFAULT_PAGE_SIZE),
        Page: String(page),
      });

      if (options?.since) {
        params.set("StartDate", options.since.toISOString().split("T")[0]);
      }

      const url = buildUrl(credentials, `Catalogs/ItemSearch?${params.toString()}`);
      const response = await this.client["fetchWithRetry"](
        url,
        { headers: getAuthHeaders(credentials) },
        credentials,
      );

      const data = (await response.json()) as ImpactCatalogResponse;
      const items = data.Items || data.Products || [];

      if (items.length === 0) break;
      allItems.push(...items);

      hasNextPage = !!data["@nextpageuri"];
      page++;
    }

    return allItems;
  }

  private mapCatalogItemToProduct(
    item: ImpactCatalogItem,
    campaign: ImpactCampaign,
  ): ImportedProduct {
    const price = parsePriceToCents(item.SalePrice || item.CurrentPrice || item.Price);
    const originalPrice = item.OriginalPrice
      ? parsePriceToCents(item.OriginalPrice)
      : undefined;

    const imageUrls: string[] = [];
    if (item.ImageUrl) imageUrls.push(item.ImageUrl);
    if (item.AdditionalImageUrls) {
      for (const url of item.AdditionalImageUrls) {
        if (url && !imageUrls.includes(url)) imageUrls.push(url);
      }
    }

    return {
      externalProductId: `impact-${campaign.CampaignId}-${item.Id || item.CatalogItemId || item.Sku || ""}`,
      productName: item.Name || "",
      productUrl: item.Url || "",
      affiliateUrl: item.TrackingLink || item.AffiliateUrl || item.Url || "",
      imageUrl: imageUrls[0],
      additionalImageUrls: imageUrls.length > 1 ? imageUrls.slice(1) : undefined,
      priceCents: price,
      originalPriceCents: originalPrice && originalPrice !== price ? originalPrice : undefined,
      currency: (item.Currency || "USD").toUpperCase(),
      category: item.Category || item.SubCategory,
      brand: item.Brand || item.Manufacturer || campaign.CampaignName,
      description: item.Description,
      sku: item.Sku || item.Upc,
      availability: parseStockAvailability(item.StockAvailability),
      campaignId: campaign.CampaignId,
      campaignName: campaign.CampaignName,
    };
  }
}
