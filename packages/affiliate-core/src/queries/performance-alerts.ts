/**
 * Performance alert query functions.
 */

import { eq, and, desc, sql, count, gte, lte, or, ne } from "drizzle-orm";

import {
  performanceAlerts,
  campaigns,
  affiliatePartners,
  campaignMetrics,
} from "../schema/index.js";

import type {
  DrizzleDB,
  PerformanceAlert,
  NewPerformanceAlert,
  AlertType,
  AlertSeverity,
  AlertStatus,
} from "../types.js";

// ==================== ALERT CRUD ====================

export async function getAlerts(
  db: DrizzleDB,
  opts: {
    status?: AlertStatus;
    severity?: AlertSeverity;
    type?: AlertType;
    campaignId?: number;
    partnerId?: number;
    limit?: number;
    offset?: number;
  } = {},
) {
  const { status, severity, type, campaignId, partnerId, limit = 50, offset = 0 } = opts;

  const conditions = [];
  if (status) conditions.push(eq(performanceAlerts.status, status));
  if (severity) conditions.push(eq(performanceAlerts.severity, severity));
  if (type) conditions.push(eq(performanceAlerts.type, type));
  if (campaignId) conditions.push(eq(performanceAlerts.campaignId, campaignId));
  if (partnerId) conditions.push(eq(performanceAlerts.partnerId, partnerId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(performanceAlerts)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const list = await db
    .select({
      alert: performanceAlerts,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(performanceAlerts)
    .leftJoin(campaigns, eq(performanceAlerts.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(performanceAlerts.partnerId, affiliatePartners.id))
    .where(whereClause)
    .orderBy(desc(performanceAlerts.createdAt))
    .limit(limit)
    .offset(offset);

  return { alerts: list, total };
}

export async function getActiveAlerts(db: DrizzleDB) {
  return getAlerts(db, { status: "active" });
}

export async function getAlertById(db: DrizzleDB, id: number) {
  const result = await db
    .select({
      alert: performanceAlerts,
      campaignName: campaigns.name,
      partnerName: affiliatePartners.name,
    })
    .from(performanceAlerts)
    .leftJoin(campaigns, eq(performanceAlerts.campaignId, campaigns.id))
    .leftJoin(affiliatePartners, eq(performanceAlerts.partnerId, affiliatePartners.id))
    .where(eq(performanceAlerts.id, id))
    .limit(1);

  return result[0] ?? null;
}

export async function createAlert(
  db: DrizzleDB,
  data: NewPerformanceAlert,
): Promise<PerformanceAlert> {
  const result = await db.insert(performanceAlerts).values(data).returning();
  return result[0];
}

export async function acknowledgeAlert(
  db: DrizzleDB,
  id: number,
  userId?: string,
): Promise<PerformanceAlert | null> {
  const result = await db
    .update(performanceAlerts)
    .set({
      status: "acknowledged",
      acknowledgedBy: userId ?? null,
      acknowledgedAt: sql`(unixepoch())`,
    })
    .where(eq(performanceAlerts.id, id))
    .returning();

  return result[0] || null;
}

export async function resolveAlert(
  db: DrizzleDB,
  id: number,
): Promise<PerformanceAlert | null> {
  const result = await db
    .update(performanceAlerts)
    .set({
      status: "resolved",
      resolvedAt: sql`(unixepoch())`,
    })
    .where(eq(performanceAlerts.id, id))
    .returning();

  return result[0] || null;
}

export async function snoozeAlert(
  db: DrizzleDB,
  id: number,
  hours: number,
): Promise<PerformanceAlert | null> {
  const snoozedUntil = new Date(Date.now() + hours * 3600 * 1000);

  const result = await db
    .update(performanceAlerts)
    .set({
      status: "snoozed",
      snoozedUntil,
    })
    .where(eq(performanceAlerts.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteAlert(
  db: DrizzleDB,
  id: number,
): Promise<boolean> {
  await db.delete(performanceAlerts).where(eq(performanceAlerts.id, id));
  return true;
}

export async function getAlertSummary(db: DrizzleDB) {
  const [activeResult, criticalResult, warningResult, todayResult] =
    await Promise.all([
      db
        .select({ count: count() })
        .from(performanceAlerts)
        .where(eq(performanceAlerts.status, "active")),
      db
        .select({ count: count() })
        .from(performanceAlerts)
        .where(
          and(
            eq(performanceAlerts.status, "active"),
            eq(performanceAlerts.severity, "critical"),
          ),
        ),
      db
        .select({ count: count() })
        .from(performanceAlerts)
        .where(
          and(
            eq(performanceAlerts.status, "active"),
            eq(performanceAlerts.severity, "warning"),
          ),
        ),
      db
        .select({ count: count() })
        .from(performanceAlerts)
        .where(
          gte(
            performanceAlerts.createdAt,
            sql`${Math.floor(Date.now() / 1000) - 86400}`,
          ),
        ),
    ]);

  return {
    active: Number(activeResult[0]?.count ?? 0),
    critical: Number(criticalResult[0]?.count ?? 0),
    warning: Number(warningResult[0]?.count ?? 0),
    today: Number(todayResult[0]?.count ?? 0),
  };
}

// ==================== ALERT EVALUATION ENGINE ====================

/**
 * Evaluate all active campaigns and generate alerts for underperformance.
 *
 * This function is designed to be called periodically (e.g. daily cron).
 * It checks each active campaign against configurable thresholds.
 */
export async function evaluateCampaignAlerts(
  db: DrizzleDB,
  thresholds: {
    minRoas?: number;
    maxSpendCentsPerDay?: number;
    noConversionsDays?: number;
    minCtr?: number;
  } = {},
): Promise<PerformanceAlert[]> {
  const {
    minRoas = 1.0,
    maxSpendCentsPerDay = 50_00, // $50/day
    noConversionsDays = 7,
    minCtr = 0.5,
  } = thresholds;

  const generated: PerformanceAlert[] = [];

  // Get active campaigns with recent metrics
  const activeCampaigns = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.status, "active"));

  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - noConversionsDays * 86400 * 1000)
    .toISOString()
    .slice(0, 10);

  for (const campaign of activeCampaigns) {
    // Get metrics for the last N days
    const metrics = await db
      .select()
      .from(campaignMetrics)
      .where(
        and(
          eq(campaignMetrics.campaignId, campaign.id),
          gte(campaignMetrics.date, weekAgo),
        ),
      );

    if (metrics.length === 0) continue;

    const totalSpend = metrics.reduce((s, m) => s + m.spendCents, 0);
    const totalConversions = metrics.reduce((s, m) => s + m.conversions, 0);
    const totalClicks = metrics.reduce((s, m) => s + m.clicks, 0);
    const totalImpressions = metrics.reduce((s, m) => s + m.impressions, 0);
    const totalConversionValue = metrics.reduce(
      (s, m) => s + (m.conversionValueCents ?? 0),
      0,
    );

    const roas = totalSpend > 0 ? totalConversionValue / totalSpend : 0;
    const dailySpend = totalSpend / metrics.length;
    const ctr =
      totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    // Check: Low ROAS
    if (totalSpend > 0 && roas < minRoas) {
      const alert = await createAlert(db, {
        campaignId: campaign.id,
        type: "low_roas",
        severity: roas < minRoas / 2 ? "critical" : "warning",
        title: `Low ROAS on "${campaign.name}"`,
        message: `ROAS is ${roas.toFixed(2)}x (threshold: ${minRoas}x). Total spend: $${(totalSpend / 100).toFixed(2)}, revenue: $${(totalConversionValue / 100).toFixed(2)}.`,
        threshold: `${minRoas}`,
        currentValue: `${roas.toFixed(2)}`,
        metadata: { campaignId: campaign.id, period: `${weekAgo} to ${today}` },
      });
      generated.push(alert);
    }

    // Check: High daily spend
    if (dailySpend > maxSpendCentsPerDay) {
      const alert = await createAlert(db, {
        campaignId: campaign.id,
        type: "high_spend",
        severity: dailySpend > maxSpendCentsPerDay * 2 ? "critical" : "warning",
        title: `High spend on "${campaign.name}"`,
        message: `Daily spend is $${(dailySpend / 100).toFixed(2)} (threshold: $${(maxSpendCentsPerDay / 100).toFixed(2)}).`,
        threshold: `${maxSpendCentsPerDay}`,
        currentValue: `${Math.round(dailySpend)}`,
      });
      generated.push(alert);
    }

    // Check: No conversions
    if (totalConversions === 0 && totalSpend > 0) {
      const alert = await createAlert(db, {
        campaignId: campaign.id,
        type: "no_conversions",
        severity: "warning",
        title: `No conversions on "${campaign.name}"`,
        message: `No conversions in the last ${noConversionsDays} days despite $${(totalSpend / 100).toFixed(2)} spend.`,
        threshold: `${noConversionsDays} days`,
        currentValue: "0",
      });
      generated.push(alert);
    }

    // Check: CTR drop
    if (totalImpressions > 100 && ctr < minCtr) {
      const alert = await createAlert(db, {
        campaignId: campaign.id,
        type: "ctr_drop",
        severity: "info",
        title: `Low CTR on "${campaign.name}"`,
        message: `CTR is ${ctr.toFixed(2)}% (threshold: ${minCtr}%). Consider refreshing ad creatives.`,
        threshold: `${minCtr}`,
        currentValue: `${ctr.toFixed(2)}`,
      });
      generated.push(alert);
    }
  }

  return generated;
}
