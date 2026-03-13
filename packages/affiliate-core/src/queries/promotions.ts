/**
 * Promotion calendar query functions.
 */

import { eq, and, desc, sql, count, gte, lte, or } from "drizzle-orm";

import {
  promotions,
  campaigns,
  affiliatePartners,
} from "../schema/index.js";

import type {
  DrizzleDB,
  Promotion,
  NewPromotion,
  DateRange,
} from "../types.js";

// ==================== PROMOTION CRUD ====================

export async function getPromotions(
  db: DrizzleDB,
  opts: {
    status?: Promotion["status"];
    type?: Promotion["type"];
    campaignId?: number;
    partnerId?: number;
    limit?: number;
    offset?: number;
  } = {},
) {
  const { status, type, campaignId, partnerId, limit = 50, offset = 0 } = opts;

  const conditions = [];
  if (status) conditions.push(eq(promotions.status, status));
  if (type) conditions.push(eq(promotions.type, type));
  if (campaignId) conditions.push(eq(promotions.campaignId, campaignId));
  if (partnerId) conditions.push(eq(promotions.partnerId, partnerId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(promotions)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const list = await db
    .select({
      promotion: promotions,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(promotions)
    .leftJoin(campaigns, eq(promotions.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(promotions.partnerId, affiliatePartners.id))
    .where(whereClause)
    .orderBy(desc(promotions.startDate))
    .limit(limit)
    .offset(offset);

  return { promotions: list, total };
}

export async function getPromotionById(db: DrizzleDB, id: number) {
  const result = await db
    .select({
      promotion: promotions,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(promotions)
    .leftJoin(campaigns, eq(promotions.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(promotions.partnerId, affiliatePartners.id))
    .where(eq(promotions.id, id))
    .limit(1);

  return result[0] ?? null;
}

/**
 * Get promotions within a date range (for calendar view).
 * Returns all promotions that overlap with the given range.
 */
export async function getPromotionsInRange(
  db: DrizzleDB,
  dateRange: DateRange,
) {
  const startTs = Math.floor(new Date(dateRange.startDate).getTime() / 1000);
  const endTs = Math.floor(new Date(dateRange.endDate).getTime() / 1000);

  return db
    .select({
      promotion: promotions,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(promotions)
    .leftJoin(campaigns, eq(promotions.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(promotions.partnerId, affiliatePartners.id))
    .where(
      and(
        // Promotion overlaps with the range if it starts before range ends
        // AND ends after range starts
        lte(promotions.startDate, sql`${endTs}`),
        gte(promotions.endDate, sql`${startTs}`),
      ),
    )
    .orderBy(promotions.startDate);
}

/**
 * Detect overlapping/conflicting promotions for the same partner.
 */
export async function getConflictingPromotions(
  db: DrizzleDB,
  promotion: { partnerId: number; startDate: Date; endDate: Date; id?: number },
) {
  const startTs = Math.floor(promotion.startDate.getTime() / 1000);
  const endTs = Math.floor(promotion.endDate.getTime() / 1000);

  const conditions = [
    eq(promotions.partnerId, promotion.partnerId),
    lte(promotions.startDate, sql`${endTs}`),
    gte(promotions.endDate, sql`${startTs}`),
  ];

  if (promotion.id) {
    conditions.push(sql`${promotions.id} != ${promotion.id}`);
  }

  return db
    .select()
    .from(promotions)
    .where(and(...conditions));
}

export async function createPromotion(
  db: DrizzleDB,
  data: NewPromotion,
): Promise<Promotion> {
  const result = await db.insert(promotions).values(data).returning();
  return result[0];
}

export async function updatePromotion(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewPromotion, "id" | "createdAt">>,
): Promise<Promotion | null> {
  const result = await db
    .update(promotions)
    .set({ ...data, updatedAt: sql`(unixepoch())` })
    .where(eq(promotions.id, id))
    .returning();

  return result[0] || null;
}

export async function deletePromotion(
  db: DrizzleDB,
  id: number,
): Promise<boolean> {
  await db.delete(promotions).where(eq(promotions.id, id));
  return true;
}

/**
 * Get upcoming promotions (next 30 days).
 */
export async function getUpcomingPromotions(db: DrizzleDB, days = 30) {
  const nowTs = Math.floor(Date.now() / 1000);
  const futureTs = nowTs + days * 86400;

  return db
    .select({
      promotion: promotions,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(promotions)
    .leftJoin(campaigns, eq(promotions.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(promotions.partnerId, affiliatePartners.id))
    .where(
      and(
        gte(promotions.startDate, sql`${nowTs}`),
        lte(promotions.startDate, sql`${futureTs}`),
        or(
          eq(promotions.status, "planned"),
          eq(promotions.status, "active"),
        ),
      ),
    )
    .orderBy(promotions.startDate);
}
