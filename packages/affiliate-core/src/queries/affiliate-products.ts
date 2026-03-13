/**
 * Affiliate product query functions.
 */

import { eq, and, desc, sql, count, or, like } from "drizzle-orm";

import {
  affiliateProducts,
  affiliateNetworks,
  affiliatePartners,
} from "../schema/index.js";

import type {
  DrizzleDB,
  AffiliateProduct,
  NewAffiliateProduct,
  AffiliateProductApprovalStatus,
} from "../types.js";

// ==================== AFFILIATE PRODUCTS ====================

export interface GetAffiliateProductsOptions {
  page?: number;
  limit?: number;
  networkId?: number;
  partnerId?: number;
  siteKey?: string;
  approvalStatus?: AffiliateProductApprovalStatus;
  search?: string;
  isActive?: boolean;
}

export async function getAffiliateProducts(
  db: DrizzleDB,
  options: GetAffiliateProductsOptions = {}
) {
  const {
    page = 1,
    limit = 20,
    networkId,
    partnerId,
    siteKey,
    approvalStatus,
    search,
    isActive,
  } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (networkId) {
    conditions.push(eq(affiliateProducts.networkId, networkId));
  }

  if (partnerId) {
    conditions.push(eq(affiliateProducts.partnerId, partnerId));
  }

  if (siteKey) {
    conditions.push(eq(affiliateProducts.siteKey, siteKey));
  }

  if (approvalStatus) {
    conditions.push(eq(affiliateProducts.approvalStatus, approvalStatus));
  }

  if (typeof isActive === "boolean") {
    conditions.push(eq(affiliateProducts.isActive, isActive));
  }

  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        like(affiliateProducts.productName, pattern),
        like(affiliateProducts.brand, pattern),
        like(affiliateProducts.category, pattern)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(affiliateProducts)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const products = await db
    .select({
      product: affiliateProducts,
      networkName: affiliateNetworks.name,
      partnerName: affiliatePartners.name,
    })
    .from(affiliateProducts)
    .leftJoin(affiliateNetworks, eq(affiliateProducts.networkId, affiliateNetworks.id))
    .leftJoin(affiliatePartners, eq(affiliateProducts.partnerId, affiliatePartners.id))
    .where(whereClause)
    .orderBy(desc(affiliateProducts.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    products,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAffiliateProductById(
  db: DrizzleDB,
  id: number
): Promise<
  (AffiliateProduct & { networkName: string | null; partnerName: string | null }) | undefined
> {
  const result = await db
    .select({
      product: affiliateProducts,
      networkName: affiliateNetworks.name,
      partnerName: affiliatePartners.name,
    })
    .from(affiliateProducts)
    .leftJoin(affiliateNetworks, eq(affiliateProducts.networkId, affiliateNetworks.id))
    .leftJoin(affiliatePartners, eq(affiliateProducts.partnerId, affiliatePartners.id))
    .where(eq(affiliateProducts.id, id))
    .limit(1);

  if (result[0]) {
    return {
      ...result[0].product,
      networkName: result[0].networkName ?? null,
      partnerName: result[0].partnerName ?? null,
    };
  }
  return undefined;
}

export async function getProductsByNetwork(
  db: DrizzleDB,
  networkId: number
): Promise<AffiliateProduct[]> {
  return db.query.affiliateProducts.findMany({
    where: eq(affiliateProducts.networkId, networkId),
    orderBy: [desc(affiliateProducts.createdAt)],
  });
}

export async function getPendingProducts(
  db: DrizzleDB,
  options: {
    page?: number;
    limit?: number;
    siteKey?: string;
  } = {}
) {
  const { page = 1, limit = 20, siteKey } = options;
  const offset = (page - 1) * limit;

  const conditions = [eq(affiliateProducts.approvalStatus, "pending")];

  if (siteKey) {
    conditions.push(eq(affiliateProducts.siteKey, siteKey));
  }

  const whereClause = and(...conditions);

  const countResult = await db
    .select({ count: count() })
    .from(affiliateProducts)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const products = await db
    .select({
      product: affiliateProducts,
      networkName: affiliateNetworks.name,
      partnerName: affiliatePartners.name,
    })
    .from(affiliateProducts)
    .innerJoin(affiliateNetworks, eq(affiliateProducts.networkId, affiliateNetworks.id))
    .leftJoin(affiliatePartners, eq(affiliateProducts.partnerId, affiliatePartners.id))
    .where(whereClause)
    .orderBy(desc(affiliateProducts.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    products: products.map((p) => ({
      ...p.product,
      networkName: p.networkName,
      partnerName: p.partnerName,
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createAffiliateProduct(
  db: DrizzleDB,
  data: Omit<NewAffiliateProduct, "id">
): Promise<AffiliateProduct> {
  const result = await db.insert(affiliateProducts).values(data).returning();
  return result[0];
}

export async function bulkInsertAffiliateProducts(
  db: DrizzleDB,
  products: Array<Omit<NewAffiliateProduct, "id">>
): Promise<{ created: number; updated: number; errors: number }> {
  let created = 0;
  let updated = 0;
  let errors = 0;

  for (const product of products) {
    try {
      const existing = await db
        .select()
        .from(affiliateProducts)
        .where(
          and(
            eq(affiliateProducts.networkId, product.networkId),
            eq(affiliateProducts.externalProductId, product.externalProductId),
            eq(affiliateProducts.siteKey, product.siteKey || "")
          )
        )
        .limit(1);

      if (existing[0]) {
        await db
          .update(affiliateProducts)
          .set({
            ...product,
            updatedAt: sql`(unixepoch())`,
          })
          .where(eq(affiliateProducts.id, existing[0].id));
        updated++;
      } else {
        await db.insert(affiliateProducts).values(product);
        created++;
      }
    } catch {
      errors++;
    }
  }

  return { created, updated, errors };
}

export async function updateAffiliateProduct(
  db: DrizzleDB,
  id: number,
  data: Partial<
    Omit<NewAffiliateProduct, "id" | "createdAt" | "networkId" | "externalProductId" | "siteKey">
  >
): Promise<AffiliateProduct | null> {
  const result = await db
    .update(affiliateProducts)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(affiliateProducts.id, id))
    .returning();

  return result[0] || null;
}

export async function approveAffiliateProduct(
  db: DrizzleDB,
  id: number
): Promise<AffiliateProduct | null> {
  return updateAffiliateProduct(db, id, { approvalStatus: "approved" });
}

export async function rejectAffiliateProduct(
  db: DrizzleDB,
  id: number
): Promise<AffiliateProduct | null> {
  return updateAffiliateProduct(db, id, {
    approvalStatus: "rejected",
    isActive: false,
  });
}

export async function bulkApproveProducts(
  db: DrizzleDB,
  ids: number[]
): Promise<{ approved: number; errors: number }> {
  let approved = 0;
  let errors = 0;

  for (const id of ids) {
    try {
      const result = await approveAffiliateProduct(db, id);
      if (result) approved++;
      else errors++;
    } catch {
      errors++;
    }
  }

  return { approved, errors };
}

export async function bulkRejectProducts(
  db: DrizzleDB,
  ids: number[]
): Promise<{ rejected: number; errors: number }> {
  let rejected = 0;
  let errors = 0;

  for (const id of ids) {
    try {
      const result = await rejectAffiliateProduct(db, id);
      if (result) rejected++;
      else errors++;
    } catch {
      errors++;
    }
  }

  return { rejected, errors };
}

export async function deleteAffiliateProduct(
  db: DrizzleDB,
  id: number
): Promise<boolean> {
  await db.delete(affiliateProducts).where(eq(affiliateProducts.id, id));
  return true;
}

export async function toggleProductAutoSync(
  db: DrizzleDB,
  id: number
): Promise<AffiliateProduct | null> {
  const product = await getAffiliateProductById(db, id);
  if (!product) return null;

  return updateAffiliateProduct(db, id, {
    autoSyncEnabled: !product.autoSyncEnabled,
  });
}

export async function getAffiliateProductsSummary(db: DrizzleDB): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  autoSync: number;
}> {
  const [totalResult, pendingResult, approvedResult, rejectedResult, autoSyncResult] =
    await Promise.all([
      db.select({ count: count() }).from(affiliateProducts),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.approvalStatus, "pending")),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.approvalStatus, "approved")),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.approvalStatus, "rejected")),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.autoSyncEnabled, true)),
    ]);

  return {
    total: Number(totalResult[0]?.count ?? 0),
    pending: Number(pendingResult[0]?.count ?? 0),
    approved: Number(approvedResult[0]?.count ?? 0),
    rejected: Number(rejectedResult[0]?.count ?? 0),
    autoSync: Number(autoSyncResult[0]?.count ?? 0),
  };
}

/**
 * Get product counts grouped by site key.
 * Consumers pass their own site keys — no hardcoded values.
 */
export async function getProductsCountBySiteKeys(
  db: DrizzleDB,
  siteKeys: string[]
): Promise<
  Array<{ site: string; total: number; pending: number; approved: number }>
> {
  const result: Array<{
    site: string;
    total: number;
    pending: number;
    approved: number;
  }> = [];

  for (const site of siteKeys) {
    const [totalResult, pendingResult, approvedResult] = await Promise.all([
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(eq(affiliateProducts.siteKey, site)),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(
          and(
            eq(affiliateProducts.siteKey, site),
            eq(affiliateProducts.approvalStatus, "pending")
          )
        ),
      db
        .select({ count: count() })
        .from(affiliateProducts)
        .where(
          and(
            eq(affiliateProducts.siteKey, site),
            eq(affiliateProducts.approvalStatus, "approved")
          )
        ),
    ]);

    result.push({
      site,
      total: Number(totalResult[0]?.count ?? 0),
      pending: Number(pendingResult[0]?.count ?? 0),
      approved: Number(approvedResult[0]?.count ?? 0),
    });
  }

  return result;
}
