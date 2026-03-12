"use server";

import { z } from "zod";
import type { AdminChecker, UserEditQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const updateProfileSchema = z.object({
  userId: z.string().min(1),
  displayName: z.string().max(100).optional(),
  username: z.string().min(2).max(30).optional(),
  bio: z.string().max(500).optional(),
  verified: z.boolean().optional(),
});

const updateRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["user", "moderator", "admin", "super_admin", "manufacturer"]),
});

const classAssignmentSchema = z.object({
  userId: z.string().min(1),
  classId: z.number(),
});

export { updateProfileSchema, updateRoleSchema, classAssignmentSchema };

// ==================== PROFILE UPDATE ====================

export async function updateUserProfileAction(
  data: z.infer<typeof updateProfileSchema>,
  deps: { requireAdmin: AdminChecker; queries: UserEditQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = updateProfileSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const { userId, ...profileData } = validated.data;
    await deps.queries.updateUserProfile(userId, profileData);

    await deps.queries.logAudit(user.id, userId, "profile_updated", {
      changes: Object.keys(profileData),
    });

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update profile:", err);
    return { success: false, error: "Failed to update profile" };
  }
}

// ==================== ROLE UPDATE ====================

export async function updateUserRoleAction(
  data: z.infer<typeof updateRoleSchema>,
  deps: { requireSuperAdmin: AdminChecker; queries: UserEditQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireSuperAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = updateRoleSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  // Prevent removing own admin role
  if (validated.data.userId === user.id && validated.data.role !== "admin") {
    return { success: false, error: "Cannot remove your own admin role" };
  }

  try {
    await deps.queries.updateUserRole(validated.data.userId, validated.data.role);

    await deps.queries.logAudit(user.id, validated.data.userId, "role_changed", {
      newRole: validated.data.role,
    });

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update role:", err);
    return { success: false, error: "Failed to update role" };
  }
}

// ==================== CLASS ASSIGNMENT ====================

export async function assignUserClassAction(
  data: z.infer<typeof classAssignmentSchema>,
  deps: { requireAdmin: AdminChecker; queries: UserEditQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = classAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Validation error" };
  }

  try {
    const assigned = await deps.queries.assignClass(validated.data.userId, validated.data.classId, user.id);
    if (!assigned) {
      return { success: false, error: "Class already assigned" };
    }

    await deps.queries.logAudit(user.id, validated.data.userId, "class_assigned", {
      classId: validated.data.classId,
    });

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to assign class:", err);
    return { success: false, error: "Failed to assign class" };
  }
}

export async function removeUserClassAction(
  data: z.infer<typeof classAssignmentSchema>,
  deps: { requireAdmin: AdminChecker; queries: UserEditQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = classAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Validation error" };
  }

  try {
    await deps.queries.removeClass(validated.data.userId, validated.data.classId);

    await deps.queries.logAudit(user.id, validated.data.userId, "class_removed", {
      classId: validated.data.classId,
    });

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to remove class:", err);
    return { success: false, error: "Failed to remove class" };
  }
}
