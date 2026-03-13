"use server";

import { z } from "zod";
import type { AdminChecker, CampaignQueries, CampaignMetricRow, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const campaignSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  platform: z.enum(["google_ads", "bing_ads", "facebook", "instagram", "linkedin", "tiktok", "manual", "other"]),
  status: z.enum(["draft", "active", "paused", "completed", "archived"]).default("draft"),
  budgetCents: z.number().int().nonnegative().optional().nullable(),
  dailyBudgetCents: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().default("EUR"),
  utmSource: z.string().max(200).optional().nullable(),
  utmMedium: z.string().max(200).optional().nullable(),
  utmCampaign: z.string().max(200).optional().nullable(),
  externalCampaignId: z.string().max(200).optional().nullable(),
  externalAccountId: z.string().max(200).optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const adGroupSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  externalAdGroupId: z.string().max(200).optional().nullable(),
  utmContent: z.string().max(200).optional().nullable(),
  utmTerm: z.string().max(200).optional().nullable(),
  status: z.enum(["active", "paused", "removed"]).default("active"),
});

export { campaignSchema, adGroupSchema };

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 100);
}

// ==================== CAMPAIGN ACTIONS ====================

export async function createCampaignAction(
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const rawData = {
    name: formData.get("name") as string,
    platform: formData.get("platform") as string,
    status: (formData.get("status") as string) || "draft",
    budgetCents: formData.get("budgetCents") ? Number(formData.get("budgetCents")) : null,
    dailyBudgetCents: formData.get("dailyBudgetCents") ? Number(formData.get("dailyBudgetCents")) : null,
    currency: (formData.get("currency") as string) || "EUR",
    utmSource: formData.get("utmSource") as string | null,
    utmMedium: formData.get("utmMedium") as string | null,
    utmCampaign: formData.get("utmCampaign") as string | null,
    externalCampaignId: formData.get("externalCampaignId") as string | null,
    externalAccountId: formData.get("externalAccountId") as string | null,
    startDate: formData.get("startDate") as string | null,
    endDate: formData.get("endDate") as string | null,
    notes: formData.get("notes") as string | null,
  };

  const validated = campaignSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const slug = generateSlug(validated.data.name) + "-" + Date.now().toString(36);

    const campaign = await deps.queries.createCampaign({
      name: validated.data.name,
      slug,
      platform: validated.data.platform,
      status: validated.data.status,
      budgetCents: validated.data.budgetCents ?? undefined,
      dailyBudgetCents: validated.data.dailyBudgetCents ?? undefined,
      currency: validated.data.currency,
      utmSource: validated.data.utmSource ?? undefined,
      utmMedium: validated.data.utmMedium ?? undefined,
      utmCampaign: validated.data.utmCampaign ?? undefined,
      externalCampaignId: validated.data.externalCampaignId ?? undefined,
      externalAccountId: validated.data.externalAccountId ?? undefined,
      startDate: validated.data.startDate ? new Date(validated.data.startDate) : undefined,
      endDate: validated.data.endDate ? new Date(validated.data.endDate) : undefined,
      notes: validated.data.notes ?? undefined,
      createdBy: user.id,
    });

    deps.revalidatePath("/[locale]/admin/campaigns", "page");
    return { success: true, data: { id: campaign.id } };
  } catch (err) {
    console.error("Failed to create campaign:", err);
    return { success: false, error: "Failed to create campaign" };
  }
}

export async function updateCampaignAction(
  id: number,
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const rawData = {
    name: formData.get("name") as string,
    platform: formData.get("platform") as string,
    status: (formData.get("status") as string) || "draft",
    budgetCents: formData.get("budgetCents") ? Number(formData.get("budgetCents")) : null,
    dailyBudgetCents: formData.get("dailyBudgetCents") ? Number(formData.get("dailyBudgetCents")) : null,
    currency: (formData.get("currency") as string) || "EUR",
    utmSource: formData.get("utmSource") as string | null,
    utmMedium: formData.get("utmMedium") as string | null,
    utmCampaign: formData.get("utmCampaign") as string | null,
    externalCampaignId: formData.get("externalCampaignId") as string | null,
    externalAccountId: formData.get("externalAccountId") as string | null,
    startDate: formData.get("startDate") as string | null,
    endDate: formData.get("endDate") as string | null,
    notes: formData.get("notes") as string | null,
  };

  const validated = campaignSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const updated = await deps.queries.updateCampaign(id, {
      name: validated.data.name,
      platform: validated.data.platform,
      status: validated.data.status,
      budgetCents: validated.data.budgetCents ?? undefined,
      dailyBudgetCents: validated.data.dailyBudgetCents ?? undefined,
      currency: validated.data.currency,
      utmSource: validated.data.utmSource ?? undefined,
      utmMedium: validated.data.utmMedium ?? undefined,
      utmCampaign: validated.data.utmCampaign ?? undefined,
      externalCampaignId: validated.data.externalCampaignId ?? undefined,
      externalAccountId: validated.data.externalAccountId ?? undefined,
      startDate: validated.data.startDate ? new Date(validated.data.startDate) : undefined,
      endDate: validated.data.endDate ? new Date(validated.data.endDate) : undefined,
      notes: validated.data.notes ?? undefined,
    });

    if (!updated) {
      return { success: false, error: "Campaign not found" };
    }

    deps.revalidatePath("/[locale]/admin/campaigns", "page");
    deps.revalidatePath(`/[locale]/admin/campaigns/${id}`, "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update campaign:", err);
    return { success: false, error: "Failed to update campaign" };
  }
}

export async function deleteCampaignAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    await deps.queries.deleteCampaign(id);
    deps.revalidatePath("/[locale]/admin/campaigns", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete campaign:", err);
    return { success: false, error: "Failed to delete campaign" };
  }
}

// ==================== AD GROUP ACTIONS ====================

export async function createAdGroupAction(
  campaignId: number,
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const rawData = {
    name: formData.get("name") as string,
    externalAdGroupId: formData.get("externalAdGroupId") as string | null,
    utmContent: formData.get("utmContent") as string | null,
    utmTerm: formData.get("utmTerm") as string | null,
    status: (formData.get("status") as string) || "active",
  };

  const validated = adGroupSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const adGroup = await deps.queries.createAdGroup(campaignId, {
      name: validated.data.name,
      externalAdGroupId: validated.data.externalAdGroupId ?? undefined,
      utmContent: validated.data.utmContent ?? undefined,
      utmTerm: validated.data.utmTerm ?? undefined,
      status: validated.data.status,
    });

    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}`, "page");
    return { success: true, data: { id: adGroup.id } };
  } catch (err) {
    console.error("Failed to create ad group:", err);
    return { success: false, error: "Failed to create ad group" };
  }
}

// ==================== METRICS IMPORT ====================

export async function importMetricsCsvAction(
  campaignId: number,
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const csvContent = formData.get("csv") as string;
  if (!csvContent) {
    return { success: false, error: "No CSV data provided" };
  }

  try {
    const lines = csvContent.trim().split("\n");
    if (lines.length < 2) {
      return { success: false, error: "CSV must have a header row and at least one data row" };
    }

    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const dateIdx = header.indexOf("date");
    const impressionsIdx = header.indexOf("impressions");
    const clicksIdx = header.indexOf("clicks");
    const spendIdx = header.indexOf("spend");
    const conversionsIdx = header.indexOf("conversions");
    const conversionValueIdx = header.indexOf("conversion_value");

    if (dateIdx === -1) {
      return { success: false, error: "CSV must have a 'date' column" };
    }

    const metrics: CampaignMetricRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      if (!cols[dateIdx]) continue;

      const impressions = impressionsIdx >= 0 ? parseInt(cols[impressionsIdx], 10) || 0 : 0;
      const clicks = clicksIdx >= 0 ? parseInt(cols[clicksIdx], 10) || 0 : 0;
      const spendCents = spendIdx >= 0 ? Math.round(parseFloat(cols[spendIdx]) * 100) || 0 : 0;
      const conversions = conversionsIdx >= 0 ? parseInt(cols[conversionsIdx], 10) || 0 : 0;
      const conversionValueCents = conversionValueIdx >= 0
        ? Math.round(parseFloat(cols[conversionValueIdx]) * 100) || 0
        : 0;

      const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
      const cpc = clicks > 0 ? spendCents / clicks / 100 : 0;
      const cpa = conversions > 0 ? spendCents / conversions / 100 : 0;
      const roas = spendCents > 0 ? conversionValueCents / spendCents : 0;

      metrics.push({
        campaignId,
        date: cols[dateIdx],
        impressions,
        clicks,
        spendCents,
        conversions,
        conversionValueCents,
        ctr: Math.round(ctr * 100) / 100,
        cpc: Math.round(cpc * 100) / 100,
        cpa: Math.round(cpa * 100) / 100,
        roas: Math.round(roas * 100) / 100,
        dataSource: "csv_import",
      });
    }

    if (metrics.length === 0) {
      return { success: false, error: "No valid data rows found in CSV" };
    }

    const inserted = await deps.queries.insertCampaignMetrics(metrics);

    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}`, "page");
    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}/metrics`, "page");
    return { success: true, data: { count: inserted } };
  } catch (err) {
    console.error("Failed to import CSV metrics:", err);
    return { success: false, error: "Failed to import CSV data" };
  }
}

export async function addMetricsManuallyAction(
  campaignId: number,
  data: {
    date: string;
    impressions: number;
    clicks: number;
    spendCents: number;
    conversions: number;
    conversionValueCents: number;
  },
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    const { impressions, clicks, spendCents, conversions, conversionValueCents } = data;

    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const cpc = clicks > 0 ? spendCents / clicks / 100 : 0;
    const cpa = conversions > 0 ? spendCents / conversions / 100 : 0;
    const roas = spendCents > 0 ? conversionValueCents / spendCents : 0;

    await deps.queries.insertCampaignMetrics([
      {
        campaignId,
        date: data.date,
        impressions,
        clicks,
        spendCents,
        conversions,
        conversionValueCents,
        ctr: Math.round(ctr * 100) / 100,
        cpc: Math.round(cpc * 100) / 100,
        cpa: Math.round(cpa * 100) / 100,
        roas: Math.round(roas * 100) / 100,
        dataSource: "manual",
      },
    ]);

    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}`, "page");
    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}/metrics`, "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to add manual metrics:", err);
    return { success: false, error: "Failed to add metrics" };
  }
}

export async function deleteMetricAction(
  metricId: number,
  campaignId: number,
  deps: { requireAdmin: AdminChecker; queries: CampaignQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    await deps.queries.deleteCampaignMetric(metricId);
    deps.revalidatePath(`/[locale]/admin/campaigns/${campaignId}/metrics`, "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete metric:", err);
    return { success: false, error: "Failed to delete metric" };
  }
}
