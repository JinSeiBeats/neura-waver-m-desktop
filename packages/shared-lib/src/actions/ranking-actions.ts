"use server";

import { z } from "zod";
import type { AdminChecker, RankingQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const keywordSchema = z.object({
  keyword: z.string().min(1, "Keyword is required").max(500),
  locale: z.string().default("de"),
  targetUrl: z.string().url().optional().nullable().or(z.literal("")),
  searchEngine: z.enum(["google", "bing", "google_de", "google_en"]).default("google"),
  isActive: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
  notes: z.string().optional().nullable(),
});

const competitorSchema = z.object({
  domain: z.string().min(1, "Domain is required").max(500),
  name: z.string().max(200).optional().nullable(),
  notes: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export { keywordSchema, competitorSchema };

// ==================== KEYWORD ACTIONS ====================

export async function createKeywordAction(
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const rawData = {
    keyword: formData.get("keyword") as string,
    locale: (formData.get("locale") as string) || "de",
    targetUrl: formData.get("targetUrl") as string | null,
    searchEngine: (formData.get("searchEngine") as string) || "google",
    isActive: formData.get("isActive") !== "false",
    tags: formData.get("tags")
      ? (formData.get("tags") as string).split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    notes: formData.get("notes") as string | null,
  };

  const validated = keywordSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const keyword = await deps.queries.createKeyword({
      keyword: validated.data.keyword,
      locale: validated.data.locale,
      targetUrl: validated.data.targetUrl || undefined,
      searchEngine: validated.data.searchEngine,
      isActive: validated.data.isActive,
      tags: validated.data.tags,
      notes: validated.data.notes ?? undefined,
    });

    deps.revalidatePath("/[locale]/admin/seo/rankings", "page");
    deps.revalidatePath("/[locale]/admin/seo/rankings/keywords", "page");
    return { success: true, data: { id: keyword.id } };
  } catch (err) {
    console.error("Failed to create keyword:", err);
    return { success: false, error: "Failed to create keyword" };
  }
}

export async function bulkCreateKeywordsAction(
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const keywordsText = formData.get("keywords") as string;
  const locale = (formData.get("locale") as string) || "de";
  const searchEngine = (formData.get("searchEngine") as string) || "google";

  if (!keywordsText?.trim()) {
    return { success: false, error: "No keywords provided" };
  }

  try {
    const keywordLines = keywordsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (keywordLines.length === 0) {
      return { success: false, error: "No valid keywords found" };
    }

    const keywordsData = keywordLines.map((keyword) => ({
      keyword,
      locale,
      searchEngine: searchEngine as "google" | "bing" | "google_de" | "google_en",
      isActive: true,
      tags: [] as string[],
    }));

    const created = await deps.queries.bulkCreateKeywords(keywordsData);

    deps.revalidatePath("/[locale]/admin/seo/rankings", "page");
    deps.revalidatePath("/[locale]/admin/seo/rankings/keywords", "page");
    return { success: true, data: { count: created.length } };
  } catch (err) {
    console.error("Failed to bulk create keywords:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "Some keywords already exist for this locale and search engine"
      : "Failed to create keywords";
    return { success: false, error: message };
  }
}

export async function updateKeywordAction(
  id: number,
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const rawData = {
    keyword: formData.get("keyword") as string,
    locale: (formData.get("locale") as string) || "de",
    targetUrl: formData.get("targetUrl") as string | null,
    searchEngine: (formData.get("searchEngine") as string) || "google",
    isActive: formData.get("isActive") !== "false",
    tags: formData.get("tags")
      ? (formData.get("tags") as string).split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    notes: formData.get("notes") as string | null,
  };

  const validated = keywordSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const updated = await deps.queries.updateKeyword(id, {
      keyword: validated.data.keyword,
      locale: validated.data.locale,
      targetUrl: validated.data.targetUrl || undefined,
      searchEngine: validated.data.searchEngine,
      isActive: validated.data.isActive,
      tags: validated.data.tags,
      notes: validated.data.notes ?? undefined,
    });

    if (!updated) {
      return { success: false, error: "Keyword not found" };
    }

    deps.revalidatePath("/[locale]/admin/seo/rankings", "page");
    deps.revalidatePath("/[locale]/admin/seo/rankings/keywords", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update keyword:", err);
    return { success: false, error: "Failed to update keyword" };
  }
}

export async function deleteKeywordAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    await deps.queries.deleteKeyword(id);
    deps.revalidatePath("/[locale]/admin/seo/rankings", "page");
    deps.revalidatePath("/[locale]/admin/seo/rankings/keywords", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete keyword:", err);
    return { success: false, error: "Failed to delete keyword" };
  }
}

// ==================== COMPETITOR ACTIONS ====================

export async function createCompetitorAction(
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const rawData = {
    domain: formData.get("domain") as string,
    name: formData.get("name") as string | null,
    notes: formData.get("notes") as string | null,
    isActive: formData.get("isActive") !== "false",
  };

  const validated = competitorSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const competitor = await deps.queries.createCompetitor({
      domain: validated.data.domain,
      name: validated.data.name ?? undefined,
      notes: validated.data.notes ?? undefined,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/seo/rankings/competitors", "page");
    return { success: true, data: { id: competitor.id } };
  } catch (err) {
    console.error("Failed to create competitor:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "This domain already exists"
      : "Failed to create competitor";
    return { success: false, error: message };
  }
}

export async function updateCompetitorAction(
  id: number,
  formData: FormData,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const rawData = {
    domain: formData.get("domain") as string,
    name: formData.get("name") as string | null,
    notes: formData.get("notes") as string | null,
    isActive: formData.get("isActive") !== "false",
  };

  const validated = competitorSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {
    const updated = await deps.queries.updateCompetitor(id, {
      domain: validated.data.domain,
      name: validated.data.name ?? undefined,
      notes: validated.data.notes ?? undefined,
      isActive: validated.data.isActive,
    });

    if (!updated) {
      return { success: false, error: "Competitor not found" };
    }

    deps.revalidatePath("/[locale]/admin/seo/rankings/competitors", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update competitor:", err);
    return { success: false, error: "Failed to update competitor" };
  }
}

export async function deleteCompetitorAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: RankingQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    await deps.queries.deleteCompetitor(id);
    deps.revalidatePath("/[locale]/admin/seo/rankings/competitors", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete competitor:", err);
    return { success: false, error: "Failed to delete competitor" };
  }
}
