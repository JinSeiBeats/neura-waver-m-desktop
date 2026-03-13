import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  AffiliatePartner,
  SiteAssignment,
} from './types.js';
import { extractValidationError } from './types.js';

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createSiteAssignmentActions(config: ActionConfig) {
  const { db, siteKeys } = config;

  // Build a dynamic enum from the consumer-provided siteKeys
  const siteKeyEnum = z.enum(siteKeys as [string, ...string[]]);

  // --- Schemas (use dynamic siteKeyEnum) ---

  const createSchema = z.object({
    partnerId: z.number(),
    siteKey: siteKeyEnum,
    isActive: z.boolean().default(true),
    commissionRate: z.string().optional(),
    customAffiliateTag: z.string().optional(),
    minOrderValue: z.number().optional(),
    notes: z.string().optional(),
  });

  const updateSchema = z.object({
    id: z.number(),
    isActive: z.boolean().optional(),
    commissionRate: z.string().optional(),
    customAffiliateTag: z.string().optional(),
    minOrderValue: z.number().optional(),
    notes: z.string().optional(),
  });

  const deleteSchema = z.object({ id: z.number() });

  const toggleSchema = z.object({
    partnerId: z.number(),
    siteKey: siteKeyEnum,
  });

  const assignAllSchema = z.object({
    partnerId: z.number(),
    commissionRate: z.string().optional(),
    customAffiliateTag: z.string().optional(),
  });

  return {
    /**
     * Assign a partner to a specific site.
     * Fails if the assignment already exists.
     */
    async create(
      data: z.infer<typeof createSchema>,
    ): Promise<ActionResult<SiteAssignment>> {
      const validated = createSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        // Check for duplicate assignment
        const existing = await db.sites.getAssignment(
          validated.data.partnerId,
          validated.data.siteKey,
        );

        if (existing) {
          return { success: false, error: 'Partner is already assigned to this site' };
        }

        const assignment = await db.sites.create(validated.data);
        return { success: true, data: assignment };
      } catch (err) {
        console.error('Failed to create site assignment:', err);
        return { success: false, error: 'Failed to create site assignment' };
      }
    },

    /**
     * Update an existing site assignment.
     */
    async update(
      data: z.infer<typeof updateSchema>,
    ): Promise<ActionResult<SiteAssignment>> {
      const validated = updateSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const assignment = await db.sites.update(validated.data.id, validated.data);
        return { success: true, data: assignment };
      } catch (err) {
        console.error('Failed to update site assignment:', err);
        return { success: false, error: 'Failed to update site assignment' };
      }
    },

    /**
     * Delete a site assignment by ID.
     */
    async delete(
      data: z.infer<typeof deleteSchema>,
    ): Promise<ActionResult> {
      const validated = deleteSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.sites.delete(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to delete site assignment:', err);
        return { success: false, error: 'Failed to delete site assignment' };
      }
    },

    /**
     * Toggle the active state of a partner's assignment to a specific site.
     */
    async toggle(
      data: z.infer<typeof toggleSchema>,
    ): Promise<ActionResult<SiteAssignment>> {
      const validated = toggleSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const assignment = await db.sites.toggleActive(
          validated.data.partnerId,
          validated.data.siteKey,
        );
        return { success: true, data: assignment };
      } catch (err) {
        console.error('Failed to toggle site active:', err);
        return { success: false, error: 'Failed to toggle site status' };
      }
    },

    /**
     * Assign a partner to all configured sites at once.
     */
    async assignAll(
      data: z.infer<typeof assignAllSchema>,
    ): Promise<ActionResult<SiteAssignment[]>> {
      const validated = assignAllSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const assignments = await db.sites.assignAll(validated.data.partnerId, {
          commissionRate: validated.data.commissionRate,
          customAffiliateTag: validated.data.customAffiliateTag,
        });
        return { success: true, data: assignments };
      } catch (err) {
        console.error('Failed to assign to all sites:', err);
        return { success: false, error: 'Failed to assign partner to all sites' };
      }
    },

    /**
     * Get all site assignments for a specific partner.
     */
    async getForPartner(partnerId: number): Promise<ActionResult<SiteAssignment[]>> {
      try {
        const assignments = await db.sites.getForPartner(partnerId);
        return { success: true, data: assignments };
      } catch (err) {
        console.error('Failed to get site assignments:', err);
        return { success: false, error: 'Failed to get site assignments' };
      }
    },

    /**
     * Get active partners for a specific site (public/read-only).
     */
    async getActivePartnersForSite(
      siteKey: string,
    ): Promise<ActionResult<AffiliatePartner[]>> {
      try {
        const partners = await db.sites.getActivePartnersForSite(siteKey);
        return { success: true, data: partners };
      } catch (err) {
        console.error('Failed to get active partners for site:', err);
        return { success: false, error: 'Failed to get active partners' };
      }
    },
  };
}

export type SiteAssignmentActions = ReturnType<typeof createSiteAssignmentActions>;
