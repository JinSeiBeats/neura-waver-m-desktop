/**
 * Affiliate network query functions.
 */

import { eq, and, desc, sql, count } from "drizzle-orm";

import {
  affiliateNetworks,
  affiliateProducts,
} from "../schema/index.js";

import type {
  DrizzleDB,
  AffiliateNetwork,
  NewAffiliateNetwork,
} from "../types.js";

// ==================== AFFILIATE NETWORKS ====================

export async function getAffiliateNetworks(
  db: DrizzleDB
): Promise<AffiliateNetwork[]> {
  return db.query.affiliateNetworks.findMany({
    orderBy: [desc(affiliateNetworks.createdAt)],
  });
}

export async function getActiveAffiliateNetworks(
  db: DrizzleDB
): Promise<AffiliateNetwork[]> {
  return db.query.affiliateNetworks.findMany({
    where: eq(affiliateNetworks.isActive, true),
    orderBy: [desc(affiliateNetworks.createdAt)],
  });
}

export async function getAffiliateNetworkById(
  db: DrizzleDB,
  id: number
): Promise<AffiliateNetwork | undefined> {
  return db.query.affiliateNetworks.findFirst({
    where: eq(affiliateNetworks.id, id),
  });
}

export async function getAffiliateNetworkBySlug(
  db: DrizzleDB,
  slug: string
): Promise<AffiliateNetwork | undefined> {
  return db.query.affiliateNetworks.findFirst({
    where: eq(affiliateNetworks.slug, slug),
  });
}

export async function createAffiliateNetwork(
  db: DrizzleDB,
  data: Omit<NewAffiliateNetwork, "id">
): Promise<AffiliateNetwork> {
  const result = await db.insert(affiliateNetworks).values(data).returning();
  return result[0];
}

export async function updateAffiliateNetwork(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewAffiliateNetwork, "id" | "createdAt">>
): Promise<AffiliateNetwork | null> {
  const result = await db
    .update(affiliateNetworks)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(affiliateNetworks.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteAffiliateNetwork(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(affiliateNetworks).where(eq(affiliateNetworks.id, id));
  return true;
}

export async function toggleAffiliateNetworkActive(
  db: DrizzleDB,
  id: number
): Promise<AffiliateNetwork | null> {
  const network = await getAffiliateNetworkById(db, id);
  if (!network) return null;

  return updateAffiliateNetwork(db, id, { isActive: !network.isActive });
}

export async function updateNetworkSyncStatus(
  db: DrizzleDB,
  id: number,
  status: {
    lastSyncedAt?: Date;
    syncFailedAt?: Date | null;
    lastError?: string | null;
  }
): Promise<AffiliateNetwork | null> {
  return updateAffiliateNetwork(db, id, status);
}

export async function getAffiliateNetworkWithStats(
  db: DrizzleDB,
  id: number
): Promise<(AffiliateNetwork & { productCount: number }) | null> {
  const network = await getAffiliateNetworkById(db, id);
  if (!network) return null;

  const productCountResult = await db
    .select({ count: count() })
    .from(affiliateProducts)
    .where(eq(affiliateProducts.networkId, id));

  return {
    ...network,
    productCount: Number(productCountResult[0]?.count ?? 0),
  };
}

export async function getAffiliateNetworksWithStats(
  db: DrizzleDB
): Promise<
  Array<AffiliateNetwork & { productCount: number; pendingCount: number }>
> {
  const networks = await getAffiliateNetworks(db);
  const result: Array<
    AffiliateNetwork & { productCount: number; pendingCount: number }
  > = [];

  for (const network of networks) {
    const [productCountResult, pendingCountResult] = await Promise.all([
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.networkId, network.id)),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(
          and(
            eq(affiliateProducts.networkId, network.id),
            eq(affiliateProducts.approvalStatus, "pending")
          )
        ),
    ]);

    result.push({
      ...network,
      productCount: Number(productCountResult[0]?.count ?? 0),
      pendingCount: Number(pendingCountResult[0]?.count ?? 0),
    });
  }

  return result;
}

export async function getAffiliateNetworksSummary(db: DrizzleDB): Promise<{
  total: number;
  active: number;
  recentlySynced: number;
  withErrors: number;
}> {
  const [totalResult, activeResult, recentlySyncedResult, withErrorsResult] =
    await Promise.all([
      db.select({ count: count() }).from(affiliateNetworks),
      db
        .select({ count: count() })
        .from(affiliateNetworks)
        .where(eq(affiliateNetworks.isActive, true)),
      db
        .select({ count: count() })
        .from(affiliateNetworks)
        .where(
          sql`${affiliateNetworks.lastSyncedAt} > ${Math.floor(Date.now() / 1000) - 86400}`
        ),
      db
        .select({ count: count() })
        .from(affiliateNetworks)
        .where(sql`${affiliateNetworks.lastError} IS NOT NULL`),
    ]);

  return {
    total: Number(totalResult[0]?.count ?? 0),
    active: Number(activeResult[0]?.count ?? 0),
    recentlySynced: Number(recentlySyncedResult[0]?.count ?? 0),
    withErrors: Number(withErrorsResult[0]?.count ?? 0),
  };
}
