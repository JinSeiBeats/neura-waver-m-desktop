"use server";

import { z } from "zod";
import type { AdminChecker, ConsentQueries, Revalidator } from "./types";

// ==================== VALIDATION SCHEMAS ====================

const scriptSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  slug: z.string().min(1, "Slug is required").max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().max(500).optional().nullable(),
  category: z.enum(["necessary", "analytics", "marketing"]),
  scriptSrc: z.string().max(2000).optional().nullable(),
  scriptInline: z.string().max(10000).optional().nullable(),
  scriptAttributes: z.record(z.string(), z.string()).optional().nullable(),
  loadStrategy: z.enum(["beforeInteractive", "afterInteractive", "lazyOnload"]).default("afterInteractive"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export { scriptSchema };

// ==================== ACTIONS ====================

export async function createScriptAction(
  data: z.infer<typeof scriptSchema>,
  deps: { requireAdmin: AdminChecker; queries: ConsentQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = scriptSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Invalid data: " + validated.error.message };
  }

  try {
    const script = await deps.queries.insertScript({
      ...validated.data,
      description: validated.data.description ?? null,
      scriptSrc: validated.data.scriptSrc ?? null,
      scriptInline: validated.data.scriptInline ?? null,
      scriptAttributes: validated.data.scriptAttributes ?? null,
    });

    deps.revalidatePath("/[locale]/admin/consent/scripts", "page");
    deps.revalidatePath("/api/consent/scripts");
    return { success: true, data: script };
  } catch (err) {
    console.error("Failed to create script:", err);
    const message = err instanceof Error ? err.message : "Failed to create script";
    return { success: false, error: message };
  }
}

export async function updateScriptAction(
  id: number,
  data: z.infer<typeof scriptSchema>,
  deps: { requireAdmin: AdminChecker; queries: ConsentQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  const validated = scriptSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Invalid data: " + validated.error.message };
  }

  try {
    const script = await deps.queries.updateScript(id, {
      ...validated.data,
      description: validated.data.description ?? null,
      scriptSrc: validated.data.scriptSrc ?? null,
      scriptInline: validated.data.scriptInline ?? null,
      scriptAttributes: validated.data.scriptAttributes ?? null,
    });

    if (!script) {
      return { success: false, error: "Script not found" };
    }

    deps.revalidatePath("/[locale]/admin/consent/scripts", "page");
    deps.revalidatePath("/api/consent/scripts");
    return { success: true, data: script };
  } catch (err) {
    console.error("Failed to update script:", err);
    const message = err instanceof Error ? err.message : "Failed to update script";
    return { success: false, error: message };
  }
}

export async function deleteScriptAction(
  id: number,
  deps: { requireAdmin: AdminChecker; queries: ConsentQueries; revalidatePath: Revalidator },
) {
  const { error, user } = await deps.requireAdmin();
  if (error || !user) return { success: false, error: error || "Not authenticated" };

  try {
    await deps.queries.deleteScript(id);

    deps.revalidatePath("/[locale]/admin/consent/scripts", "page");
    deps.revalidatePath("/api/consent/scripts");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete script:", err);
    const message = err instanceof Error ? err.message : "Failed to delete script";
    return { success: false, error: message };
  }
}
