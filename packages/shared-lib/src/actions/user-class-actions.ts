"use server";

import { z } from "zod";
import type { AdminChecker, UserClassQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const createClassSchema = z.object({
  name: z.string().min(1).max(50),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  description: z.string().max(200).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  permissions: z.array(z.string()).optional(),
});

const updateClassSchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(50).optional(),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(200).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  permissions: z.array(z.string()).optional(),
});

const deleteClassSchema = z.object({
  id: z.number(),
});

export { createClassSchema, updateClassSchema, deleteClassSchema };

// ==================== GET CLASSES ====================

export async function getClassesAction(
  deps: { requireAdmin: AdminChecker; queries: UserClassQueries },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error, data: null };

  try {
    const classes = await deps.queries.getAllClasses();
    return { success: true, data: classes };
  } catch (err) {
    console.error("Failed to fetch classes:", err);
    return { success: false, error: "Failed to fetch classes", data: null };
  }
}

export async function getClassWithPermissionsAction(
  classId: number,
  deps: { requireAdmin: AdminChecker; queries: UserClassQueries },
) {
  const { error } = await deps.requireAdmin();
  if (error) return { success: false, error, data: null };

  try {
    const cls = await deps.queries.getClassById(classId);
    if (!cls) return { success: false, error: "Class not found", data: null };

    const permissions = await deps.queries.getClassPermissions(classId);
    return { success: true, data: { ...cls, permissions } };
  } catch (err) {
    console.error("Failed to fetch class:", err);
    return { success: false, error: "Failed to fetch class", data: null };
  }
}

// ==================== CREATE CLASS ====================

export async function createUserClassAction(
  data: z.infer<typeof createClassSchema>,
  deps: { requireSuperAdmin: AdminChecker; queries: UserClassQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireSuperAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = createClassSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const created = await deps.queries.createClass({
      name: validated.data.name,
      slug: validated.data.slug,
      description: validated.data.description,
      color: validated.data.color,
    });

    if (created && validated.data.permissions?.length) {
      await deps.queries.setClassPermissions(created.id, validated.data.permissions);
    }

    await deps.queries.logAudit(user.id, null, "class_created", {
      className: validated.data.name,
      classId: created?.id,
    });

    deps.revalidatePath("/[locale]/admin/user-classes", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to create class:", err);
    return { success: false, error: "Failed to create class" };
  }
}

// ==================== UPDATE CLASS ====================

export async function updateUserClassAction(
  data: z.infer<typeof updateClassSchema>,
  deps: { requireSuperAdmin: AdminChecker; queries: UserClassQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireSuperAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = updateClassSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    const { id, permissions, ...updateData } = validated.data;
    await deps.queries.updateClass(id, updateData);

    if (permissions) {
      await deps.queries.setClassPermissions(id, permissions);
    }

    await deps.queries.logAudit(user.id, null, "class_updated", {
      classId: id,
      changes: updateData,
    });

    deps.revalidatePath("/[locale]/admin/user-classes", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to update class:", err);
    return { success: false, error: "Failed to update class" };
  }
}

// ==================== DELETE CLASS ====================

export async function deleteUserClassAction(
  data: z.infer<typeof deleteClassSchema>,
  deps: { requireSuperAdmin: AdminChecker; queries: UserClassQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireSuperAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = deleteClassSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Validation error" };
  }

  try {
    const cls = await deps.queries.getClassById(validated.data.id);
    if (!cls) return { success: false, error: "Class not found" };
    if (cls.isSystem) return { success: false, error: "Cannot delete system class" };

    await deps.queries.deleteClass(validated.data.id);

    await deps.queries.logAudit(user.id, null, "class_deleted", {
      className: cls.name,
      classId: cls.id,
    });

    deps.revalidatePath("/[locale]/admin/user-classes", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete class:", err);
    return { success: false, error: "Failed to delete class" };
  }
}
