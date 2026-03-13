"use server";

import { z } from "zod";
import type { ActionResult, AdminCheckerOrThrow, CohortQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const cohortSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  slug: z.string().min(1, "Slug is required").max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().max(500).optional(),
  cohortType: z.enum(["signup_date", "acquisition_channel", "first_action", "custom"]),
  criteria: z.record(z.string(), z.unknown()).optional(),
});

export { cohortSchema };

// ==================== ACTIONS ====================

export async function createCohortAction(
  formData: FormData,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult<{ id: number }>> {
  try {
    await deps.requireAdmin();

    const rawData = {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: (formData.get("description") as string) || undefined,
      cohortType: formData.get("cohortType") as string,
      criteria: formData.get("criteria")
        ? JSON.parse(formData.get("criteria") as string)
        : undefined,
    };

    const validated = cohortSchema.parse(rawData);

    const cohort = await deps.queries.createCohort({
      name: validated.name,
      slug: validated.slug,
      description: validated.description,
      cohortType: validated.cohortType,
      criteria: validated.criteria,
    });

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true, data: { id: cohort.id } };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues.map((e) => e.message).join(", "),
      };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create cohort",
    };
  }
}

export async function updateCohortAction(
  id: number,
  formData: FormData,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult> {
  try {
    await deps.requireAdmin();

    const rawData = {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: (formData.get("description") as string) || undefined,
      cohortType: formData.get("cohortType") as string,
      isActive: formData.get("isActive") === "true",
      criteria: formData.get("criteria")
        ? JSON.parse(formData.get("criteria") as string)
        : undefined,
    };

    const validated = cohortSchema.parse(rawData);

    const result = await deps.queries.updateCohort(id, {
      name: validated.name,
      slug: validated.slug,
      description: validated.description,
      cohortType: validated.cohortType,
      criteria: validated.criteria,
      isActive: rawData.isActive,
    });

    if (!result) {
      return { success: false, error: "Cohort not found" };
    }

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues.map((e) => e.message).join(", "),
      };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update cohort",
    };
  }
}

export async function deleteCohortAction(
  id: number,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult> {
  try {
    await deps.requireAdmin();

    await deps.queries.deleteCohort(id);

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete cohort",
    };
  }
}

export async function addUserToCohortAction(
  userId: string,
  cohortId: number,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult> {
  try {
    await deps.requireAdmin();

    await deps.queries.addUserToCohort(userId, cohortId);

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add user to cohort",
    };
  }
}

export async function removeUserFromCohortAction(
  userId: string,
  cohortId: number,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult> {
  try {
    await deps.requireAdmin();

    await deps.queries.removeUserFromCohort(userId, cohortId);

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to remove user from cohort",
    };
  }
}

export async function recomputeCohortAction(
  id: number,
  deps: { requireAdmin: AdminCheckerOrThrow; queries: CohortQueries; revalidatePath: Revalidator },
): Promise<ActionResult<{ memberCount: number }>> {
  try {
    await deps.requireAdmin();

    const memberCount = await deps.queries.recomputeCohortMembership(id);

    deps.revalidatePath("/[locale]/admin/analytics/cohorts");

    return { success: true, data: { memberCount } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to recompute cohort",
    };
  }
}
