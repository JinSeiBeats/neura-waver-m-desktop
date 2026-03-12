/**
 * Semrush Analytics API v3 client.
 *
 * API key is passed as a query parameter (?key=API_KEY).
 * Responses are semicolon-delimited CSV with headers on the first line.
 *
 * Docs: https://developer.semrush.com/api/v3/analytics/
 *
 * Environment variables:
 *   SEMRUSH_API_KEY -- API key from Semrush account (Subscription info > API units)
 */

const SEMRUSH_BASE_URL = "https://api.semrush.com";
const SEMRUSH_BACKLINKS_URL = "https://api.semrush.com/analytics/v1";

// ==================== Types ====================

export interface SemrushDomainOverviewData {
  organicKeywords: number;
  organicTraffic: number;
  organicCost: number;
  paidKeywords: number;
  paidTraffic: number;
  paidCost: number;
  backlinks: number;
  referringDomains: number;
  authorityScore: number;
}

export interface SemrushKeywordRow {
  keyword: string;
  position: number;
  previousPosition: number;
  searchVolume: number;
  cpc: number;
  url: string;
  traffic: number;
  trafficPercent: number;
}

export interface SemrushBacklinkOverview {
  totalBacklinks: number;
  referringDomains: number;
  referringIps: number;
  followLinks: number;
  nofollowLinks: number;
}

// ==================== Helpers ====================

export function isSemrushConfigured(): boolean {
  return !!process.env.SEMRUSH_API_KEY;
}

/**
 * Parse Semrush semicolon-delimited CSV response into array of objects.
 * First line is headers, subsequent lines are data rows.
 */
function parseSemrushResponse(raw: string): Record<string, string>[] {
  const lines = raw.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = lines[0].split(";").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(";");
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = (values[i] || "").trim();
    });
    return obj;
  });
}

function int(val: string | undefined): number {
  return parseInt(val || "0", 10) || 0;
}

function float(val: string | undefined): number {
  return parseFloat(val || "0") || 0;
}

async function semrushFetch(
  baseUrl: string,
  params: Record<string, string>,
): Promise<string | null> {
  const apiKey = process.env.SEMRUSH_API_KEY;
  if (!apiKey) return null;

  const url = new URL(baseUrl);
  url.searchParams.set("key", apiKey);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString(), {
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`Semrush API error ${res.status}: ${text}`);
    return null;
  }

  const text = await res.text();

  // Semrush returns "ERROR ..." lines on API errors (e.g., invalid key, no data)
  if (text.startsWith("ERROR")) {
    console.error(`Semrush API returned error: ${text.trim()}`);
    return null;
  }

  return text;
}

// ==================== API Functions ====================

/**
 * Domain Overview (All Databases) -- type=domain_ranks
 * Returns organic/paid traffic, keywords, costs, backlinks, authority score.
 *
 * Column codes: Db=database, Rk=rank, Or=organic keywords, Ot=organic traffic,
 * Oc=organic cost, Ad=paid keywords, At=paid traffic, Ac=paid cost,
 * Sh=Semrush rank, Sv=?, As=authority score
 */
export async function getDomainOverview(
  domain: string,
  database = "us",
): Promise<SemrushDomainOverviewData | null> {
  const raw = await semrushFetch(SEMRUSH_BASE_URL, {
    type: "domain_ranks",
    domain,
    database,
    export_columns: "Db,Or,Ot,Oc,Ad,At,Ac,As",
  });
  if (!raw) return null;

  const rows = parseSemrushResponse(raw);
  // Find the row matching the requested database, or use the first row
  const row = rows.find((r) => r.Db === database) || rows[0];
  if (!row) return null;

  return {
    organicKeywords: int(row.Or),
    organicTraffic: int(row.Ot),
    organicCost: float(row.Oc),
    paidKeywords: int(row.Ad),
    paidTraffic: int(row.At),
    paidCost: float(row.Ac),
    backlinks: 0, // filled by getBacklinksOverview
    referringDomains: 0, // filled by getBacklinksOverview
    authorityScore: int(row.As),
  };
}

/**
 * Domain Organic Search Keywords -- type=domain_organic
 * Returns top organic keywords with positions, traffic, and volumes.
 *
 * Column codes: Ph=keyword, Po=position, Pp=previous position,
 * Nq=search volume, Cp=CPC, Ur=URL, Tr=traffic, Tc=traffic cost
 */
export async function getOrganicKeywords(
  domain: string,
  database = "us",
  limit = 20,
): Promise<SemrushKeywordRow[]> {
  const raw = await semrushFetch(SEMRUSH_BASE_URL, {
    type: "domain_organic",
    domain,
    database,
    display_limit: limit.toString(),
    export_columns: "Ph,Po,Pp,Nq,Cp,Ur,Tr,Tc",
  });
  if (!raw) return [];

  return parseSemrushResponse(raw).map((row) => ({
    keyword: row.Ph || "",
    position: int(row.Po),
    previousPosition: int(row.Pp),
    searchVolume: int(row.Nq),
    cpc: float(row.Cp),
    url: row.Ur || "",
    traffic: int(row.Tr),
    trafficPercent: float(row.Tc),
  }));
}

/**
 * Backlinks Overview -- type=backlinks_overview
 * Returns total backlinks, referring domains/IPs, follow/nofollow counts.
 */
export async function getBacklinksOverview(
  domain: string,
): Promise<SemrushBacklinkOverview | null> {
  const raw = await semrushFetch(SEMRUSH_BACKLINKS_URL, {
    type: "backlinks_overview",
    target: domain,
    target_type: "root_domain",
    export_columns: "total,domains_num,ips_num,follows_num,nofollows_num",
  });
  if (!raw) return null;

  const rows = parseSemrushResponse(raw);
  if (rows.length === 0) return null;

  const row = rows[0];
  return {
    totalBacklinks: int(row.total),
    referringDomains: int(row.domains_num),
    referringIps: int(row.ips_num),
    followLinks: int(row.follows_num),
    nofollowLinks: int(row.nofollows_num),
  };
}
