/**
 * Impact.com sync and query functions.
 */

import { eq, and, sql, desc } from "drizzle-orm";

import {
  impactDeals,
  impactPromoCodes,
  impactAds,
} from "../schema/index.js";

import type {
  DrizzleDB,
  ImpactDealRecord,
  ImpactPromoCodeRecord,
  ImpactAdRecord,
} from "../types.js";

// ==================== SYNC UPSERTS ====================

export async function syncDeals(
  db: DrizzleDB,
  deals: {
    impactDealId: string;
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
  }[]
): Promise<{ upserted: number }> {
  let upserted = 0;
  const now = new Date();

  for (const deal of deals) {
    const existing = await db.query.impactDeals.findFirst({
      where: eq(impactDeals.impactDealId, deal.impactDealId),
    });

    if (existing) {
      await db
        .update(impactDeals)
        .set({
          campaignId: deal.campaignId,
          campaignName: deal.campaignName,
          name: deal.name,
          description: deal.description,
          dealType: deal.dealType,
          discountType: deal.discountType,
          discountAmount: deal.discountAmount,
          discountPercent: deal.discountPercent,
          minimumPurchase: deal.minimumPurchase,
          dealScope: deal.dealScope,
          trackingLink: deal.trackingLink,
          startDate: deal.startDate,
          endDate: deal.endDate,
          isActive: deal.endDate ? deal.endDate > now : true,
          lastSyncedAt: now,
        })
        .where(eq(impactDeals.id, existing.id));
    } else {
      await db.insert(impactDeals).values({
        impactDealId: deal.impactDealId,
        campaignId: deal.campaignId,
        campaignName: deal.campaignName,
        name: deal.name,
        description: deal.description,
        dealType: deal.dealType,
        discountType: deal.discountType,
        discountAmount: deal.discountAmount,
        discountPercent: deal.discountPercent,
        minimumPurchase: deal.minimumPurchase,
        dealScope: deal.dealScope,
        trackingLink: deal.trackingLink,
        startDate: deal.startDate,
        endDate: deal.endDate,
        isActive: deal.endDate ? deal.endDate > now : true,
        lastSyncedAt: now,
      });
    }
    upserted++;
  }

  return { upserted };
}

export async function syncPromoCodes(
  db: DrizzleDB,
  promos: {
    impactPromoId: string;
    campaignId: string;
    campaignName?: string;
    code: string;
    description?: string;
    discountType?: string;
    discountAmount?: string;
    discountPercent?: string;
    minimumPurchase?: string;
    startDate?: Date;
    endDate?: Date;
  }[]
): Promise<{ upserted: number }> {
  let upserted = 0;
  const now = new Date();

  for (const promo of promos) {
    const existing = await db.query.impactPromoCodes.findFirst({
      where: eq(impactPromoCodes.impactPromoId, promo.impactPromoId),
    });

    if (existing) {
      await db
        .update(impactPromoCodes)
        .set({
          campaignId: promo.campaignId,
          campaignName: promo.campaignName,
          code: promo.code,
          description: promo.description,
          discountType: promo.discountType,
          discountAmount: promo.discountAmount,
          discountPercent: promo.discountPercent,
          minimumPurchase: promo.minimumPurchase,
          startDate: promo.startDate,
          endDate: promo.endDate,
          isActive: promo.endDate ? promo.endDate > now : true,
          lastSyncedAt: now,
        })
        .where(eq(impactPromoCodes.id, existing.id));
    } else {
      await db.insert(impactPromoCodes).values({
        impactPromoId: promo.impactPromoId,
        campaignId: promo.campaignId,
        campaignName: promo.campaignName,
        code: promo.code,
        description: promo.description,
        discountType: promo.discountType,
        discountAmount: promo.discountAmount,
        discountPercent: promo.discountPercent,
        minimumPurchase: promo.minimumPurchase,
        startDate: promo.startDate,
        endDate: promo.endDate,
        isActive: promo.endDate ? promo.endDate > now : true,
        lastSyncedAt: now,
      });
    }
    upserted++;
  }

  return { upserted };
}

export async function syncAds(
  db: DrizzleDB,
  ads: {
    impactAdId: string;
    campaignId: string;
    campaignName?: string;
    name?: string;
    adType?: string;
    width?: number;
    height?: number;
    imageUrl?: string;
    trackingLink?: string;
    embedCode?: string;
    language?: string;
  }[]
): Promise<{ upserted: number }> {
  let upserted = 0;
  const now = new Date();

  for (const ad of ads) {
    const existing = await db.query.impactAds.findFirst({
      where: eq(impactAds.impactAdId, ad.impactAdId),
    });

    if (existing) {
      await db
        .update(impactAds)
        .set({
          campaignId: ad.campaignId,
          campaignName: ad.campaignName,
          name: ad.name,
          adType: ad.adType,
          width: ad.width,
          height: ad.height,
          imageUrl: ad.imageUrl,
          trackingLink: ad.trackingLink,
          embedCode: ad.embedCode,
          language: ad.language,
          lastSyncedAt: now,
        })
        .where(eq(impactAds.id, existing.id));
    } else {
      await db.insert(impactAds).values({
        impactAdId: ad.impactAdId,
        campaignId: ad.campaignId,
        campaignName: ad.campaignName,
        name: ad.name,
        adType: ad.adType,
        width: ad.width,
        height: ad.height,
        imageUrl: ad.imageUrl,
        trackingLink: ad.trackingLink,
        embedCode: ad.embedCode,
        language: ad.language,
        lastSyncedAt: now,
      });
    }
    upserted++;
  }

  return { upserted };
}

// ==================== DASHBOARD QUERIES ====================

export async function getImpactDashboardStats(db: DrizzleDB): Promise<{
  activeDeals: number;
  activePromoCodes: number;
  activeAds: number;
  lastSyncAt: Date | null;
}> {
  const [dealCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(impactDeals)
    .where(eq(impactDeals.isActive, true));

  const [promoCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(impactPromoCodes)
    .where(eq(impactPromoCodes.isActive, true));

  const [adCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(impactAds)
    .where(eq(impactAds.isActive, true));

  const [lastDealSync] = await db
    .select({ lastSync: impactDeals.lastSyncedAt })
    .from(impactDeals)
    .orderBy(desc(impactDeals.lastSyncedAt))
    .limit(1);

  return {
    activeDeals: Number(dealCount?.count ?? 0),
    activePromoCodes: Number(promoCount?.count ?? 0),
    activeAds: Number(adCount?.count ?? 0),
    lastSyncAt: lastDealSync?.lastSync ?? null,
  };
}

export async function getCachedDeals(
  db: DrizzleDB,
  options?: {
    campaignId?: string;
    activeOnly?: boolean;
  }
): Promise<ImpactDealRecord[]> {
  const conditions = [];
  if (options?.activeOnly !== false) {
    conditions.push(eq(impactDeals.isActive, true));
  }
  if (options?.campaignId) {
    conditions.push(eq(impactDeals.campaignId, options.campaignId));
  }

  return db.query.impactDeals.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    orderBy: [desc(impactDeals.createdAt)],
  });
}

export async function getCachedPromoCodes(
  db: DrizzleDB,
  options?: {
    campaignId?: string;
    activeOnly?: boolean;
  }
): Promise<ImpactPromoCodeRecord[]> {
  const conditions = [];
  if (options?.activeOnly !== false) {
    conditions.push(eq(impactPromoCodes.isActive, true));
  }
  if (options?.campaignId) {
    conditions.push(eq(impactPromoCodes.campaignId, options.campaignId));
  }

  return db.query.impactPromoCodes.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    orderBy: [desc(impactPromoCodes.createdAt)],
  });
}

export async function getCachedAds(
  db: DrizzleDB,
  options?: {
    campaignId?: string;
    activeOnly?: boolean;
  }
): Promise<ImpactAdRecord[]> {
  const conditions = [];
  if (options?.activeOnly !== false) {
    conditions.push(eq(impactAds.isActive, true));
  }
  if (options?.campaignId) {
    conditions.push(eq(impactAds.campaignId, options.campaignId));
  }

  return db.query.impactAds.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    orderBy: [desc(impactAds.createdAt)],
  });
}

// ==================== PUBLIC PAGE QUERIES ====================

export async function getActiveDealsForCampaign(
  db: DrizzleDB,
  campaignName: string
): Promise<ImpactDealRecord[]> {
  return db.query.impactDeals.findMany({
    where: and(
      eq(impactDeals.campaignName, campaignName),
      eq(impactDeals.isActive, true)
    ),
    orderBy: [desc(impactDeals.createdAt)],
  });
}

export async function getActivePromoCodesForCampaign(
  db: DrizzleDB,
  campaignName: string
): Promise<ImpactPromoCodeRecord[]> {
  return db.query.impactPromoCodes.findMany({
    where: and(
      eq(impactPromoCodes.campaignName, campaignName),
      eq(impactPromoCodes.isActive, true)
    ),
    orderBy: [desc(impactPromoCodes.createdAt)],
  });
}

export async function toggleDealActive(
  db: DrizzleDB,
  id: number,
  isActive: boolean
): Promise<void> {
  await db.update(impactDeals).set({ isActive }).where(eq(impactDeals.id, id));
}

export async function togglePromoCodeActive(
  db: DrizzleDB,
  id: number,
  isActive: boolean
): Promise<void> {
  await db
    .update(impactPromoCodes)
    .set({ isActive })
    .where(eq(impactPromoCodes.id, id));
}

export async function toggleAdActive(
  db: DrizzleDB,
  id: number,
  isActive: boolean
): Promise<void> {
  await db.update(impactAds).set({ isActive }).where(eq(impactAds.id, id));
}
