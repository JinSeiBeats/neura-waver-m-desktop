"use server";

import { z } from "zod";
import type { AdminChecker, WorkflowQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const workflowSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z.string().min(1, "Slug is required").max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().max(1000).optional(),
  triggerType: z.enum(["event", "lead_score_change", "cohort_entry", "schedule", "manual"]),
  triggerConfig: z.record(z.string(), z.unknown()).optional(),
  actionType: z.enum(["send_email", "webhook", "assign_cohort", "update_lead_score", "send_notification", "add_tag"]),
  actionConfig: z.record(z.string(), z.unknown()).optional(),
  isActive: z.boolean().default(false),
});

export { workflowSchema };

// ==================== ACTIONS ====================

export async function createWorkflowAction(
  data: z.infer<typeof workflowSchema>,
  deps: { requireAdmin: AdminChecker; queries: WorkflowQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = workflowSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const workflow = await deps.queries.createWorkflow({
      name: validated.data.name,
      slug: validated.data.slug,
      description: validated.data.description || null,
      triggerType: validated.data.triggerType,
      triggerConfig: validated.data.triggerConfig || null,
      actionType: validated.data.actionType,
      actionConfig: validated.data.actionConfig || null,
      isActive: validated.data.isActive,
      createdBy: user.id,
    });

    deps.revalidatePath("/[locale]/admin/automation/workflows", "page");
    return { success: true, data: workflow };
  } catch (err) {
    console.error("Failed to create workflow:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "A workflow with this slug already exists"
      : "Failed to create workflow";
    return { success: false, error: message };
  }
}

export async function updateWorkflowAction(
  id: number,
  data: z.infer<typeof workflowSchema>,
  deps: { requireAdmin: AdminChecker; queries: WorkflowQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid workflow ID" };
  }

  const validated = workflowSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const workflow = await deps.queries.updateWorkflow(id, {
      name: validated.data.name,
      slug: validated.data.slug,
      description: validated.data.description || null,
      triggerType: validated.data.triggerType,
      triggerConfig: validated.data.triggerConfig || null,
      actionType: validated.data.actionType,
      actionConfig: validated.data.actionConfig || null,
      isActive: validated.data.isActive,
    });

    deps.revalidatePath("/[locale]/admin/automation/workflows", "page");
    deps.revalidatePath(`/[locale]/admin/automation/workflows/${id}`, "page");
    return { success: true, data: workflow };
  } catch (err) {
    console.error("Failed to update workflow:", err);
    const message = err instanceof Error && err.message.includes("UNIQUE")
      ? "A workflow with this slug already exists"
      : "Failed to update workflow";
    return { success: false, error: message };
  }
}

export async function deleteWorkflowAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: WorkflowQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid workflow ID" };
  }

  try {
    await deps.queries.deleteWorkflow(id);
    deps.revalidatePath("/[locale]/admin/automation/workflows", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete workflow:", err);
    return { success: false, error: "Failed to delete workflow" };
  }
}

export async function toggleWorkflowAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: WorkflowQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid workflow ID" };
  }

  try {
    const workflow = await deps.queries.toggleWorkflowActive(id);
    deps.revalidatePath("/[locale]/admin/automation/workflows", "page");
    deps.revalidatePath(`/[locale]/admin/automation/workflows/${id}`, "page");
    return { success: true, data: workflow };
  } catch (err) {
    console.error("Failed to toggle workflow:", err);
    return { success: false, error: "Failed to toggle workflow" };
  }
}

export async function testWorkflowAction(
  id: number,
  testUserId: string,
  deps: { requireAdmin: AdminChecker; queries: WorkflowQueries; revalidatePath: Revalidator },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error };

  if (!id || typeof id !== "number") {
    return { success: false, error: "Invalid workflow ID" };
  }

  if (!testUserId) {
    return { success: false, error: "Test user ID is required" };
  }

  try {
    const execution = await deps.queries.testWorkflow(id, testUserId);
    if (!execution) {
      return { success: false, error: "Workflow not found" };
    }

    deps.revalidatePath(`/[locale]/admin/automation/workflows/${id}`, "page");
    return { success: true, data: execution };
  } catch (err) {
    console.error("Failed to test workflow:", err);
    return { success: false, error: "Failed to test workflow" };
  }
}
