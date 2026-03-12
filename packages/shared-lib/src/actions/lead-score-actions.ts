"use server";

import { z } from "zod";
import type { AdminChecker, LeadScoreQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const ruleSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().max(1000).optional(),
  triggerType: z.enum([
    "event_type",
    "event_name",
    "page_visit",
    "form_submit",
    "offer_click",
    "review_submit",
    "signup",
    "login",
    "session_duration",
    "page_count",
  ]),
  triggerValue: z.string().max(500).optional(),
  triggerOperator: z.enum(["equals", "contains", "starts_with", "regex", "gte", "lte"]).default("equals"),
  pointsValue: z.number().int().min(-1000).max(1000),
  maxPerUser: z.number().int().min(0).nullable().optional(),
  maxPerDay: z.number().int().min(0).nullable().optional(),
  isActive: z.boolean().default(true),
});

export { ruleSchema as leadScoreRuleSchema };

// ==================== ACTIONS ====================

export async function createRuleAction(
  data: z.infer<typeof ruleSchema>,
  deps: { requireAdmin: AdminChecker; queries: LeadScoreQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  const validated = ruleSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const rule = await deps.queries.createRule({
      name: validated.data.name,
      description: validated.data.description || null,
      triggerType: validated.data.triggerType,
      triggerValue: validated.data.triggerValue || null,
      triggerOperator: validated.data.triggerOperator,
      pointsValue: validated.data.pointsValue,
      maxPerUser: validated.data.maxPerUser ?? null,
      maxPerDay: validated.data.maxPerDay ?? null,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/automation/lead-scoring", "page");
    return { success: true, data: rule };
  } catch (err) {
    console.error("Failed to create lead score rule:", err);
    return { success: false, error: "Failed to create rule" };
  }
}

export async function updateRuleAction(
  id: number,
  data: z.infer<typeof ruleSchema>,
  deps: { requireAdmin: AdminChecker; queries: LeadScoreQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid rule ID" };
  }

  const validated = ruleSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const rule = await deps.queries.updateRule(id, {
      name: validated.data.name,
      description: validated.data.description || null,
      triggerType: validated.data.triggerType,
      triggerValue: validated.data.triggerValue || null,
      triggerOperator: validated.data.triggerOperator,
      pointsValue: validated.data.pointsValue,
      maxPerUser: validated.data.maxPerUser ?? null,
      maxPerDay: validated.data.maxPerDay ?? null,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/automation/lead-scoring", "page");
    return { success: true, data: rule };
  } catch (err) {
    console.error("Failed to update lead score rule:", err);
    return { success: false, error: "Failed to update rule" };
  }
}

export async function deleteRuleAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: LeadScoreQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid rule ID" };
  }

  try {
    await deps.queries.deleteRule(id);
    deps.revalidatePath("/[locale]/admin/automation/lead-scoring", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete lead score rule:", err);
    return { success: false, error: "Failed to delete rule" };
  }
}

export async function recomputeScoresAction(
  deps: { requireAdmin: AdminChecker; queries: LeadScoreQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  try {
    await deps.queries.recomputeAllScores();
    deps.revalidatePath("/[locale]/admin/automation/lead-scoring", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to recompute scores:", err);
    return { success: false, error: "Failed to recompute scores" };
  }
}
