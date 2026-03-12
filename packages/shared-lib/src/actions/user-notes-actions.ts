"use server";

import { z } from "zod";
import type { AdminChecker, UserNoteQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const addNoteSchema = z.object({
  userId: z.string().min(1),
  content: z.string().min(1).max(2000),
});

const deleteNoteSchema = z.object({
  noteId: z.number(),
  userId: z.string().min(1),
});

export { addNoteSchema, deleteNoteSchema };

// ==================== ACTIONS ====================

export async function addUserNoteAction(
  data: z.infer<typeof addNoteSchema>,
  deps: { requireAdmin: AdminChecker; queries: UserNoteQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = addNoteSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0]?.message ?? "Validation error" };
  }

  try {
    await deps.queries.addNote(validated.data.userId, user.id, validated.data.content);

    await deps.queries.logAudit(user.id, validated.data.userId, "note_added", {});

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to add note:", err);
    return { success: false, error: "Failed to add note" };
  }
}

export async function deleteUserNoteAction(
  data: z.infer<typeof deleteNoteSchema>,
  deps: { requireAdmin: AdminChecker; queries: UserNoteQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = deleteNoteSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Validation error" };
  }

  try {
    await deps.queries.deleteNote(validated.data.noteId);

    deps.revalidatePath("/[locale]/admin/users", "page");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete note:", err);
    return { success: false, error: "Failed to delete note" };
  }
}
