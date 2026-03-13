import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  AffiliatePartner,
  PartnerApi,
} from './types.js';
import {
  PARTNER_TYPES,
  PARTNER_STATUSES,
  DATA_ACCESS_METHODS,
  extractValidationError,
} from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createPartnerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  company: z.string().max(200).optional(),
  email: z.string().email('Valid email is required'),
  phone: z.string().max(50).optional(),
  websiteUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  type: z.enum(PARTNER_TYPES),
  status: z.enum(PARTNER_STATUSES).default('lead'),
  shopSourceId: z.number().optional(),
  apis: z
    .array(
      z.object({
        type: z.string().min(1),
        label: z.string().min(1),
        url: z.string().url().or(z.literal('')),
      }),
    )
    .optional(),
  notes: z.string().optional(),
  dataAccessMethod: z.enum(DATA_ACCESS_METHODS).default('none'),
  dataAccessNotes: z.string().optional(),
});

const updatePartnerSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(200),
  company: z.string().max(200).optional(),
  email: z.string().email('Valid email is required'),
  phone: z.string().max(50).optional(),
  websiteUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  type: z.enum(PARTNER_TYPES),
  status: z.enum(PARTNER_STATUSES).default('lead'),
  shopSourceId: z.number().optional(),
  apis: z
    .array(
      z.object({
        type: z.string().min(1),
        label: z.string().min(1),
        url: z.string().url().or(z.literal('')),
      }),
    )
    .optional(),
  notes: z.string().optional(),
  dataAccessMethod: z.enum(DATA_ACCESS_METHODS).default('none'),
  dataAccessNotes: z.string().optional(),
});

const deletePartnerSchema = z.object({ id: z.number() });

const updateStatusSchema = z.object({
  id: z.number(),
  status: z.enum(PARTNER_STATUSES),
});

const updateApisSchema = z.object({
  id: z.number(),
  apis: z.array(
    z.object({
      type: z.string().min(1),
      label: z.string().min(1),
      url: z.string().url().or(z.literal('')),
    }),
  ),
});

const addNoteSchema = z.object({
  partnerId: z.number(),
  note: z.string().min(1, 'Note is required'),
});

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createPartnershipActions(config: ActionConfig) {
  const { db, onPartnerCreated, onPartnerStatusChanged } = config;

  return {
    /**
     * Create a new affiliate partner.
     */
    async create(
      data: z.infer<typeof createPartnerSchema>,
      userId?: string,
    ): Promise<ActionResult<AffiliatePartner>> {
      const validated = createPartnerSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const partner = await db.partners.create({
          ...validated.data,
          websiteUrl: validated.data.websiteUrl || undefined,
        });

        await db.activityLog.create({
          partnerId: partner.id,
          activityType: 'partner_created',
          description: 'Partner created',
          performedById: userId ?? null,
        });

        if (onPartnerCreated) {
          await onPartnerCreated(partner, userId);
        }

        return { success: true, data: partner };
      } catch (err) {
        console.error('Failed to create partner:', err);
        return { success: false, error: 'Failed to create partner' };
      }
    },

    /**
     * Update an existing partner. Detects status changes and logs them separately.
     */
    async update(
      data: z.infer<typeof updatePartnerSchema>,
      userId?: string,
    ): Promise<ActionResult> {
      const validated = updatePartnerSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const currentPartner = await db.partners.getById(validated.data.id);
        if (!currentPartner) {
          return { success: false, error: 'Partner not found' };
        }

        const { id, ...updateData } = validated.data;
        await db.partners.update(id, {
          ...updateData,
          websiteUrl: updateData.websiteUrl || undefined,
        });

        await db.activityLog.create({
          partnerId: id,
          activityType: 'partner_updated',
          description: 'Partner information updated',
          performedById: userId ?? null,
        });

        // Detect status change and log separately
        if (currentPartner.status !== validated.data.status) {
          await db.activityLog.create({
            partnerId: id,
            activityType: 'status_change',
            description: `Status changed from "${currentPartner.status}" to "${validated.data.status}"`,
            metadata: { from: currentPartner.status, to: validated.data.status },
            performedById: userId ?? null,
          });

          if (onPartnerStatusChanged) {
            await onPartnerStatusChanged(
              { ...currentPartner, status: validated.data.status },
              currentPartner.status,
              validated.data.status,
              userId,
            );
          }
        }

        return { success: true };
      } catch (err) {
        console.error('Failed to update partner:', err);
        return { success: false, error: 'Failed to update partner' };
      }
    },

    /**
     * Delete a partner by ID.
     */
    async delete(
      data: z.infer<typeof deletePartnerSchema>,
    ): Promise<ActionResult> {
      const validated = deletePartnerSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.partners.delete(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to delete partner:', err);
        return { success: false, error: 'Failed to delete partner' };
      }
    },

    /**
     * Get a single partner by ID.
     */
    async getById(id: number): Promise<ActionResult<AffiliatePartner>> {
      try {
        const partner = await db.partners.getById(id);
        if (!partner) {
          return { success: false, error: 'Partner not found' };
        }
        return { success: true, data: partner };
      } catch (err) {
        console.error('Failed to get partner:', err);
        return { success: false, error: 'Failed to get partner' };
      }
    },

    /**
     * List partners with pagination, search, and filtering.
     */
    async list(
      options?: { page?: number; limit?: number; search?: string; status?: string; type?: string },
    ): Promise<ActionResult<{ partners: AffiliatePartner[]; total: number }>> {
      try {
        const result = await db.partners.list(options as any);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to list partners:', err);
        return { success: false, error: 'Failed to list partners' };
      }
    },

    /**
     * Update only the status of a partner.
     */
    async updateStatus(
      data: z.infer<typeof updateStatusSchema>,
      userId?: string,
    ): Promise<ActionResult> {
      const validated = updateStatusSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const currentPartner = await db.partners.getById(validated.data.id);
        if (!currentPartner) {
          return { success: false, error: 'Partner not found' };
        }

        await db.partners.update(validated.data.id, { status: validated.data.status });

        await db.activityLog.create({
          partnerId: validated.data.id,
          activityType: 'status_change',
          description: `Status changed from "${currentPartner.status}" to "${validated.data.status}"`,
          metadata: { from: currentPartner.status, to: validated.data.status },
          performedById: userId ?? null,
        });

        if (onPartnerStatusChanged) {
          await onPartnerStatusChanged(
            { ...currentPartner, status: validated.data.status },
            currentPartner.status,
            validated.data.status,
            userId,
          );
        }

        return { success: true };
      } catch (err) {
        console.error('Failed to update partner status:', err);
        return { success: false, error: 'Failed to update partner status' };
      }
    },

    /**
     * Update a partner's API endpoints.
     */
    async updateApis(
      data: z.infer<typeof updateApisSchema>,
      userId?: string,
    ): Promise<ActionResult> {
      const validated = updateApisSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const currentPartner = await db.partners.getById(validated.data.id);
        if (!currentPartner) {
          return { success: false, error: 'Partner not found' };
        }

        await db.partners.update(validated.data.id, { apis: validated.data.apis as PartnerApi[] });

        await db.activityLog.create({
          partnerId: validated.data.id,
          activityType: 'partner_updated',
          description: 'Partner APIs updated',
          performedById: userId ?? null,
        });

        return { success: true };
      } catch (err) {
        console.error('Failed to update partner APIs:', err);
        return { success: false, error: 'Failed to update partner APIs' };
      }
    },

    /**
     * Add a note to a partner's activity log.
     */
    async addNote(
      data: z.infer<typeof addNoteSchema>,
      userId?: string,
    ): Promise<ActionResult> {
      const validated = addNoteSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.activityLog.create({
          partnerId: validated.data.partnerId,
          activityType: 'note_added',
          description: validated.data.note,
          performedById: userId ?? null,
        });

        return { success: true };
      } catch (err) {
        console.error('Failed to add partner note:', err);
        return { success: false, error: 'Failed to add note' };
      }
    },
  };
}

export type PartnershipActions = ReturnType<typeof createPartnershipActions>;
