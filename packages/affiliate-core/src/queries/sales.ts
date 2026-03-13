/**
 * Sales dashboard query functions.
 */

import { eq, desc, count } from "drizzle-orm";

import {
  affiliatePartners,
  affiliateNetworks,
  affiliateProducts,
  partnerActivityLog,
  partnerSiteAssignments,
} from "../schema/index.js";

import type { DrizzleDB } from "../types.js";

// ==================== SALES DASHBOARD ====================

export interface SalesDashboardStats {
  activePartners: number;
  totalPartners: number;
  activeNetworks: number;
  totalNetworks: number;
  approvedProducts: number;
  pendingProducts: number;
  partnersByStatus: { status: string; count: number }[];
}

export async function getSalesDashboardStats(
  db: DrizzleDB
): Promise<SalesDashboardStats> {
  const [
    activePartnersResult,
    totalPartnersResult,
    activeNetworksResult,
    totalNetworksResult,
    approvedProductsResult,
    pendingProductsResult,
    statusBreakdown,
  ] = await Promise.all([
    db
      .select({ count: count() })
      .from(affiliatePartners)
      .where(eq(affiliatePartners.status, "active")),
    db.select({ count: count() }).from(affiliatePartners),
    db
      .select({ count: count() })
      .from(affiliateNetworks)
      .where(eq(affiliateNetworks.isActive, true)),
    db.select({ count: count() }).from(affiliateNetworks),
    db
      .select({ count: count() })
      .from(affiliateProducts)
      .where(eq(affiliateProducts.approvalStatus, "approved")),
    db
      .select({ count: count() })
      .from(affiliateProducts)
      .where(eq(affiliateProducts.approvalStatus, "pending")),
    db
      .select({ status: affiliatePartners.status, count: count() })
      .from(affiliatePartners)
      .groupBy(affiliatePartners.status),
  ]);

  return {
    activePartners: Number(activePartnersResult[0]?.count ?? 0),
    totalPartners: Number(totalPartnersResult[0]?.count ?? 0),
    activeNetworks: Number(activeNetworksResult[0]?.count ?? 0),
    totalNetworks: Number(totalNetworksResult[0]?.count ?? 0),
    approvedProducts: Number(approvedProductsResult[0]?.count ?? 0),
    pendingProducts: Number(pendingProductsResult[0]?.count ?? 0),
    partnersByStatus: statusBreakdown.map((row) => ({
      status: row.status,
      count: Number(row.count),
    })),
  };
}

export interface PartnerMetric {
  name: string;
  company: string | null;
  type: string;
  status: string;
  siteCount: number;
}

export async function getPartnerMetrics(
  db: DrizzleDB
): Promise<PartnerMetric[]> {
  const partners = await db
    .select({
      name: affiliatePartners.name,
      company: affiliatePartners.company,
      type: affiliatePartners.type,
      status: affiliatePartners.status,
      id: affiliatePartners.id,
    })
    .from(affiliatePartners)
    .orderBy(desc(affiliatePartners.createdAt))
    .limit(20);

  const siteCountResults = await db
    .select({
      partnerId: partnerSiteAssignments.partnerId,
      count: count(),
    })
    .from(partnerSiteAssignments)
    .where(eq(partnerSiteAssignments.isActive, true))
    .groupBy(partnerSiteAssignments.partnerId);

  const siteCountMap = new Map(
    siteCountResults.map((r) => [r.partnerId, Number(r.count)])
  );

  return partners.map((p) => ({
    ...p,
    siteCount: siteCountMap.get(p.id) || 0,
  }));
}

export interface NetworkStatus {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
  lastSyncedAt: Date | null;
  lastError: string | null;
  productCount: number;
}

export async function getNetworkStatuses(
  db: DrizzleDB
): Promise<NetworkStatus[]> {
  const networks = await db
    .select({
      id: affiliateNetworks.id,
      name: affiliateNetworks.name,
      slug: affiliateNetworks.slug,
      isActive: affiliateNetworks.isActive,
      lastSyncedAt: affiliateNetworks.lastSyncedAt,
      lastError: affiliateNetworks.lastError,
    })
    .from(affiliateNetworks)
    .orderBy(affiliateNetworks.name);

  const productCounts = await db
    .select({
      networkId: affiliateProducts.networkId,
      count: count(),
    })
    .from(affiliateProducts)
    .groupBy(affiliateProducts.networkId);

  const countMap = new Map(
    productCounts.map((r) => [r.networkId, Number(r.count)])
  );

  return networks.map((n) => ({
    ...n,
    isActive: n.isActive ?? false,
    productCount: countMap.get(n.id) || 0,
  }));
}

export interface RecentActivity {
  id: number;
  action: string;
  details: string | null;
  createdAt: Date;
  partnerName: string;
}

export async function getRecentActivity(
  db: DrizzleDB,
  limit = 10
): Promise<RecentActivity[]> {
  const results = await db
    .select({
      id: partnerActivityLog.id,
      action: partnerActivityLog.activityType,
      details: partnerActivityLog.description,
      createdAt: partnerActivityLog.createdAt,
      partnerName: affiliatePartners.name,
    })
    .from(partnerActivityLog)
    .innerJoin(
      affiliatePartners,
      eq(partnerActivityLog.partnerId, affiliatePartners.id)
    )
    .orderBy(desc(partnerActivityLog.createdAt))
    .limit(limit);

  return results;
}
