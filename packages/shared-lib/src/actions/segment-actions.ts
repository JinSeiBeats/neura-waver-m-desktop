"use server";

import { z } from "zod";
import type { AdminChecker, SegmentQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const segmentRuleSchema = z.object({
  field: z.enum([
    "lead_score",
    "tier",
    "cohort",
    "event_count",
    "last_visit_days",
    "signup_days",
    "has_given_feedback",
  ]),
  operator: z.enum(["eq", "equals", "gte", "lte", "gt", "lt"]),
  value: z.unknown(),
});

const segmentSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z.string().min(1, "Slug is required").max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().max(1000).optional(),
  criteria: z.object({
    rules: z.array(segmentRuleSchema).min(1, "At least one rule is required"),
    operator: z.enum(["and", "or"]),
  }),
  isActive: z.boolean().default(true),
});

export { segmentSchema, segmentRuleSchema };

// ==================== ACTIONS ====================

export async function createSegmentAction(
  data: z.infer<typeof segmentSchema>,
  deps: { requireAdmin: AdminChecker; queries: SegmentQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const validated = segmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const segment = await deps.queries.createSegment({
      name: validated.data.name,
      slug: validated.data.slug,
      description: validated.data.description || null,
      criteria: validated.data.criteria,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/automation/segments", "page");
    return { success: true, data: segment };
  } catch (err) {
    console.error("Failed to create segment:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "A segment with this slug already exists"
      : "Failed to create segment";
    return { success: false, error: message };
  }
}

export async function updateSegmentAction(
  id: number,
  data: z.infer<typeof segmentSchema>,
  deps: { requireAdmin: AdminChecker; queries: SegmentQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid segment ID" };
  }

  const validated = segmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const segment = await deps.queries.updateSegment(id, {
      name: validated.data.name,
      slug: validated.data.slug,
      description: validated.data.description || null,
      criteria: validated.data.criteria,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/automation/segments", "page");
    return { success: true, data: segment };
  } catch (err) {
    console.error("Failed to update segment:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "A segment with this slug already exists"
      : "Failed to update segment";
    return { success: false, error: message };
  }
}

export async function deleteSegmentAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: SegmentQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid segment ID" };
  }

  try {
    await deps.queries.deleteSegment(id);
    deps.revalidatePath("/[locale]/admin/automation/segments", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete segment:", err);
    return { success: false, error: "Failed to delete segment" };
  }
}

export async function recomputeSegmentAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: SegmentQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid segment ID" };
  }

  try {
    const memberCount = await deps.queries.recomputeSegmentCount(id);
    deps.revalidatePath("/[locale]/admin/automation/segments", "page");
    return { success: true, data: { memberCount } };
  } catch (err) {
    console.error("Failed to recompute segment:", err);
    return { success: false, error: "Failed to recompute segment" };
  }
}
