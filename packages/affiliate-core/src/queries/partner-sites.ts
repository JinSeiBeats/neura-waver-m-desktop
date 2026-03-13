/**
 * Partner site-assignment query functions.
 *
 * `siteKey` is a generic string — consumers define their own valid keys.
 */

import { eq, and, desc, sql, count } from "drizzle-orm";

import {
  partnerSiteAssignments,
  affiliatePartners,
} from "../schema/index.js";

import type {
  DrizzleDB,
  PartnerSiteAssignment,
  NewPartnerSiteAssignment,
} from "../types.js";

// ==================== PARTNER SITE ASSIGNMENTS ====================

export async function getPartnerSiteAssignments(
  db: DrizzleDB,
  partnerId: number
): Promise<PartnerSiteAssignment[]> {
  return db.query.partnerSiteAssignments.findMany({
    where: eq(partnerSiteAssignments.partnerId, partnerId),
  });
}

export async function getPartnerSiteAssignment(
  db: DrizzleDB,
  partnerId: number,
  siteKey: string
): Promise<PartnerSiteAssignment | undefined> {
  return db.query.partnerSiteAssignments.findFirst({
    where: and(
      eq(partnerSiteAssignments.partnerId, partnerId),
      eq(partnerSiteAssignments.siteKey, siteKey)
    ),
  });
}

export async function getActivePartnersForSite(
  db: DrizzleDB,
  siteKey: string
): Promise<
  Array<{
    id: number;
    name: string;
    company: string | null;
    websiteUrl: string | null;
    email: string;
    commissionRate: string | null;
    customAffiliateTag: string | null;
  }>
> {
  const result = await db
    .select({
      id: affiliatePartners.id,
      name: affiliatePartners.name,
      company: affiliatePartners.company,
      websiteUrl: affiliatePartners.websiteUrl,
      email: affiliatePartners.email,
      commissionRate: partnerSiteAssignments.commissionRate,
      customAffiliateTag: partnerSiteAssignments.customAffiliateTag,
    })
    .from(partnerSiteAssignments)
    .innerJoin(
      affiliatePartners,
      eq(partnerSiteAssignments.partnerId, affiliatePartners.id)
    )
    .where(
      and(
        eq(partnerSiteAssignments.siteKey, siteKey),
        eq(partnerSiteAssignments.isActive, true),
        eq(affiliatePartners.globalEnabled, true),
        eq(affiliatePartners.status, "active")
      )
    )
    .orderBy(affiliatePartners.name);

  return result;
}

export async function getPartnersWithSiteAssignments(
  db: DrizzleDB,
  options: {
    page?: number;
    limit?: number;
    siteKey?: string;
  } = {}
) {
  const { page = 1, limit = 20, siteKey } = options;
  const offset = (page - 1) * limit;

  const conditions = siteKey
    ? eq(partnerSiteAssignments.siteKey, siteKey)
    : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(partnerSiteAssignments)
    .where(conditions);
  const total = Number(countResult[0]?.count ?? 0);

  const assignments = await db
    .select({
      assignment: partnerSiteAssignments,
      partnerName: affiliatePartners.name,
      partnerCompany: affiliatePartners.company,
      partnerEmail: affiliatePartners.email,
      partnerStatus: affiliatePartners.status,
      globalEnabled: affiliatePartners.globalEnabled,
    })
    .from(partnerSiteAssignments)
    .innerJoin(
      affiliatePartners,
      eq(partnerSiteAssignments.partnerId, affiliatePartners.id)
    )
    .where(conditions)
    .orderBy(desc(partnerSiteAssignments.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    assignments,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createPartnerSiteAssignment(
  db: DrizzleDB,
  data: NewPartnerSiteAssignment
): Promise<PartnerSiteAssignment> {
  const result = await db.insert(partnerSiteAssignments).values(data).returning();
  return result[0];
}

export async function updatePartnerSiteAssignment(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewPartnerSiteAssignment, "id" | "createdAt" | "partnerId" | "siteKey">>
): Promise<PartnerSiteAssignment | null> {
  const result = await db
    .update(partnerSiteAssignments)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(partnerSiteAssignments.id, id))
    .returning();

  return result[0] || null;
}

export async function deletePartnerSiteAssignment(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(partnerSiteAssignments).where(eq(partnerSiteAssignments.id, id));
  return true;
}

export async function togglePartnerSiteActive(
  db: DrizzleDB,
  partnerId: number,
  siteKey: string
): Promise<PartnerSiteAssignment | null> {
  const existing = await getPartnerSiteAssignment(db, partnerId, siteKey);

  if (!existing) {
    return createPartnerSiteAssignment(db, {
      partnerId,
      siteKey,
      isActive: true,
    });
  }

  return updatePartnerSiteAssignment(db, existing.id, {
    isActive: !existing.isActive,
  });
}

/**
 * Bulk assign a partner to multiple sites.
 * Consumers pass their own site keys array — no hardcoded values.
 */
export async function assignPartnerToSites(
  db: DrizzleDB,
  partnerId: number,
  siteKeys: string[],
  options?: {
    commissionRate?: string;
    customAffiliateTag?: string;
  }
): Promise<PartnerSiteAssignment[]> {
  const results: PartnerSiteAssignment[] = [];

  for (const siteKey of siteKeys) {
    const existing = await getPartnerSiteAssignment(db, partnerId, siteKey);
    if (!existing) {
      const created = await createPartnerSiteAssignment(db, {
        partnerId,
        siteKey,
        isActive: true,
        commissionRate: options?.commissionRate,
        customAffiliateTag: options?.customAffiliateTag,
      });
      results.push(created);
    } else {
      results.push(existing);
    }
  }

  return results;
}

export async function getPartnerSitesCount(db: DrizzleDB): Promise<{
  total: number;
  active: number;
  bySite: { site: string; count: number }[];
}> {
  const [totalResult, activeResult, bySiteResult] = await Promise.all([
    db.select({ count: count() }).from(partnerSiteAssignments),
    db
      .select({ count: count() })
      .from(partnerSiteAssignments)
      .where(eq(partnerSiteAssignments.isActive, true)),
    db
      .select({
        site: partnerSiteAssignments.siteKey,
        count: count(),
      })
      .from(partnerSiteAssignments)
      .groupBy(partnerSiteAssignments.siteKey),
  ]);

  return {
    total: Number(totalResult[0]?.count ?? 0),
    active: Number(activeResult[0]?.count ?? 0),
    bySite: bySiteResult.map((row) => ({
      site: row.site,
      count: Number(row.count),
    })),
  };
}
