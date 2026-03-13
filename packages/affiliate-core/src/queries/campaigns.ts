/**
 * Campaign query functions.
 */

import { eq, and, desc, asc, sql, gte, lte, count } from "drizzle-orm";

import {
  campaigns,
  campaignAdGroups,
  campaignMetrics,
} from "../schema/index.js";

import type {
  DrizzleDB,
  Campaign,
  NewCampaign,
  CampaignAdGroup,
  NewCampaignAdGroup,
  NewCampaignMetric,
  DateRange,
} from "../types.js";

// ==================== CAMPAIGN RETRIEVAL ====================

export interface GetCampaignsOptions {
  status?: Campaign["status"];
  platform?: Campaign["platform"];
  limit?: number;
  offset?: number;
}

export async function getCampaigns(
  db: DrizzleDB,
  opts: GetCampaignsOptions = {}
) {
  const { status, platform, limit = 50, offset = 0 } = opts;

  const conditions = [];
  if (status) {
    conditions.push(eq(campaigns.status, status));
  }
  if (platform) {
    conditions.push(eq(campaigns.platform, platform));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(campaigns)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const list = await db
    .select()
    .from(campaigns)
    .where(whereClause)
    .orderBy(desc(campaigns.updatedAt))
    .limit(limit)
    .offset(offset);

  return { campaigns: list, total };
}

export async function getCampaignById(db: DrizzleDB, id: number) {
  return db.query.campaigns.findFirst({
    where: eq(campaigns.id, id),
    with: {
      adGroups: true,
    },
  });
}

export async function getCampaignBySlug(db: DrizzleDB, slug: string) {
  return db.query.campaigns.findFirst({
    where: eq(campaigns.slug, slug),
    with: {
      adGroups: true,
    },
  });
}

// ==================== CAMPAIGN CRUD ====================

export async function createCampaign(
  db: DrizzleDB,
  data: NewCampaign
): Promise<Campaign> {
  const result = await db.insert(campaigns).values(data).returning();
  return result[0];
}

export async function updateCampaign(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewCampaign, "id" | "createdAt">>
): Promise<Campaign | null> {
  const result = await db
    .update(campaigns)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(campaigns.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteCampaign(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(campaigns).where(eq(campaigns.id, id));
  return true;
}

// ==================== AD GROUP CRUD ====================

export async function createAdGroup(
  db: DrizzleDB,
  campaignId: number,
  data: Omit<NewCampaignAdGroup, "campaignId">
): Promise<CampaignAdGroup> {
  const result = await db
    .insert(campaignAdGroups)
    .values({ ...data, campaignId })
    .returning();
  return result[0];
}

export async function updateAdGroup(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewCampaignAdGroup, "id" | "campaignId" | "createdAt">>
): Promise<CampaignAdGroup | null> {
  const result = await db
    .update(campaignAdGroups)
    .set(data)
    .where(eq(campaignAdGroups.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteAdGroup(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(campaignAdGroups).where(eq(campaignAdGroups.id, id));
  return true;
}

// ==================== METRICS ====================

export async function insertCampaignMetrics(
  db: DrizzleDB,
  metrics: NewCampaignMetric[]
): Promise<number> {
  if (metrics.length === 0) return 0;

  await db.insert(campaignMetrics).values(metrics);
  return metrics.length;
}

export async function getCampaignMetrics(
  db: DrizzleDB,
  campaignId: number,
  dateRange?: DateRange
) {
  const conditions = [eq(campaignMetrics.campaignId, campaignId)];

  if (dateRange) {
    conditions.push(gte(campaignMetrics.date, dateRange.startDate));
    conditions.push(lte(campaignMetrics.date, dateRange.endDate));
  }

  return db
    .select()
    .from(campaignMetrics)
    .where(and(...conditions))
    .orderBy(asc(campaignMetrics.date));
}

export async function getCampaignSummary(
  db: DrizzleDB,
  campaignId: number,
  dateRange?: DateRange
) {
  const conditions = [eq(campaignMetrics.campaignId, campaignId)];

  if (dateRange) {
    conditions.push(gte(campaignMetrics.date, dateRange.startDate));
    conditions.push(lte(campaignMetrics.date, dateRange.endDate));
  }

  const [result] = await db
    .select({
      totalImpressions: sql<number>`coalesce(sum(${campaignMetrics.impressions}), 0)`,
      totalClicks: sql<number>`coalesce(sum(${campaignMetrics.clicks}), 0)`,
      totalSpendCents: sql<number>`coalesce(sum(${campaignMetrics.spendCents}), 0)`,
      totalConversions: sql<number>`coalesce(sum(${campaignMetrics.conversions}), 0)`,
      totalConversionValueCents: sql<number>`coalesce(sum(${campaignMetrics.conversionValueCents}), 0)`,
      dayCount: count(campaignMetrics.id),
    })
    .from(campaignMetrics)
    .where(and(...conditions));

  const totalImpressions = Number(result?.totalImpressions ?? 0);
  const totalClicks = Number(result?.totalClicks ?? 0);
  const totalSpendCents = Number(result?.totalSpendCents ?? 0);
  const totalConversions = Number(result?.totalConversions ?? 0);
  const totalConversionValueCents = Number(result?.totalConversionValueCents ?? 0);

  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
  const cpc = totalClicks > 0 ? totalSpendCents / totalClicks / 100 : 0;
  const cpa = totalConversions > 0 ? totalSpendCents / totalConversions / 100 : 0;
  const roas = totalSpendCents > 0 ? totalConversionValueCents / totalSpendCents : 0;

  return {
    totalImpressions,
    totalClicks,
    totalSpendCents,
    totalConversions,
    totalConversionValueCents,
    ctr: Math.round(ctr * 100) / 100,
    cpc: Math.round(cpc * 100) / 100,
    cpa: Math.round(cpa * 100) / 100,
    roas: Math.round(roas * 100) / 100,
    dayCount: Number(result?.dayCount ?? 0),
  };
}

export async function getAllCampaignsSummary(
  db: DrizzleDB,
  dateRange?: DateRange
) {
  const allCampaigns = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      slug: campaigns.slug,
      platform: campaigns.platform,
      status: campaigns.status,
    })
    .from(campaigns)
    .orderBy(desc(campaigns.updatedAt));

  const summaries = await Promise.all(
    allCampaigns.map(async (campaign) => {
      const summary = await getCampaignSummary(db, campaign.id, dateRange);
      return {
        ...campaign,
        ...summary,
      };
    })
  );

  return summaries;
}

export async function deleteCampaignMetric(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(campaignMetrics).where(eq(campaignMetrics.id, id));
  return true;
}

export async function updateCampaignMetric(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewCampaignMetric, "id" | "campaignId" | "createdAt">>
): Promise<void> {
  await db
    .update(campaignMetrics)
    .set(data)
    .where(eq(campaignMetrics.id, id));
}
