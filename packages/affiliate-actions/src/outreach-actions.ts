import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  OutreachRecord,
  EmailTemplate,
} from './types.js';
import {
  OUTREACH_RESPONSE_STATUSES,
  TEMPLATE_TYPES,
  extractValidationError,
} from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const sendOutreachSchema = z.object({
  partnerId: z.number(),
  templateId: z.number().optional(),
  subject: z.string().min(1, 'Subject is required'),
  bodyHtml: z.string().min(1, 'Email body is required'),
  sendMethod: z.enum(['smtp', 'manual_copy']),
});

const updateResponseSchema = z.object({
  outreachId: z.number(),
  responseStatus: z.enum(OUTREACH_RESPONSE_STATUSES),
  responseNotes: z.string().optional(),
});

const createTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  type: z.enum(TEMPLATE_TYPES),
  subject: z.string().min(1, 'Subject is required'),
  bodyHtml: z.string().min(1, 'HTML body is required'),
  bodyText: z.string().optional(),
  locale: z.string().default('de'),
  isActive: z.boolean().default(true),
});

const updateTemplateSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(200),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  type: z.enum(TEMPLATE_TYPES),
  subject: z.string().min(1, 'Subject is required'),
  bodyHtml: z.string().min(1, 'HTML body is required'),
  bodyText: z.string().optional(),
  locale: z.string().default('de'),
  isActive: z.boolean().default(true),
});

const deleteTemplateSchema = z.object({ id: z.number() });

const toggleTemplateActiveSchema = z.object({ id: z.number() });

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createOutreachActions(config: ActionConfig) {
  const { db, mailer, onOutreachSent, onPositiveResponse, onPartnerStatusChanged } = config;

  return {
    /**
     * Send an outreach email to a partner, or record it as manually copied.
     * Auto-transitions the partner from "lead" to "contacted" on first outreach.
     */
    async sendEmail(
      data: z.infer<typeof sendOutreachSchema>,
      userId?: string,
    ): Promise<ActionResult<OutreachRecord>> {
      const validated = sendOutreachSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const partner = await db.partners.getById(validated.data.partnerId);
        if (!partner) {
          return { success: false, error: 'Partner not found' };
        }

        // Send via SMTP if requested and a mailer is configured
        if (validated.data.sendMethod === 'smtp') {
          if (!mailer) {
            return { success: false, error: 'SMTP mailer is not configured' };
          }

          const sent = await mailer({
            to: partner.email,
            subject: validated.data.subject,
            html: validated.data.bodyHtml,
          });

          if (!sent) {
            return { success: false, error: 'Failed to send email via SMTP' };
          }
        }

        // Create the outreach record
        const outreach = await db.outreach.create({
          partnerId: validated.data.partnerId,
          templateId: validated.data.templateId,
          subject: validated.data.subject,
          bodyHtml: validated.data.bodyHtml,
          sendMethod: validated.data.sendMethod,
          sentById: userId,
        });

        // Log the activity
        const activityType =
          validated.data.sendMethod === 'smtp' ? 'email_sent' : 'email_copied';
        await db.activityLog.create({
          partnerId: validated.data.partnerId,
          activityType,
          description:
            validated.data.sendMethod === 'smtp'
              ? `Email sent to ${partner.email}: "${validated.data.subject}"`
              : `Email copied for manual sending: "${validated.data.subject}"`,
          performedById: userId ?? null,
        });

        if (onOutreachSent) {
          await onOutreachSent(outreach, partner, userId);
        }

        // Auto-update status from "lead" to "contacted" on first outreach
        if (partner.status === 'lead') {
          await db.partners.update(partner.id, { status: 'contacted' });

          await db.activityLog.create({
            partnerId: partner.id,
            activityType: 'status_change',
            description: 'Status changed from "lead" to "contacted"',
            metadata: { from: 'lead', to: 'contacted' },
            performedById: userId ?? null,
          });

          if (onPartnerStatusChanged) {
            await onPartnerStatusChanged(
              { ...partner, status: 'contacted' },
              'lead',
              'contacted',
              userId,
            );
          }
        }

        return { success: true, data: outreach };
      } catch (err) {
        console.error('Failed to send outreach email:', err);
        return { success: false, error: 'Failed to send outreach email' };
      }
    },

    /**
     * Update the response status and notes for an existing outreach record.
     */
    async updateResponse(
      data: z.infer<typeof updateResponseSchema>,
      userId?: string,
    ): Promise<ActionResult> {
      const validated = updateResponseSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const outreach = await db.outreach.updateResponse(
          validated.data.outreachId,
          validated.data.responseStatus,
          validated.data.responseNotes,
        );

        if (!outreach) {
          return { success: false, error: 'Outreach record not found' };
        }

        await db.activityLog.create({
          partnerId: outreach.partnerId,
          activityType: 'response_received',
          description: `Outreach response updated to "${validated.data.responseStatus}"`,
          metadata: {
            outreachId: validated.data.outreachId,
            responseStatus: validated.data.responseStatus,
          },
          performedById: userId ?? null,
        });

        // Fire hook for positive responses
        if (['replied', 'converted'].includes(validated.data.responseStatus) && onPositiveResponse) {
          await onPositiveResponse(validated.data.outreachId, validated.data.responseStatus, userId);
        }

        return { success: true };
      } catch (err) {
        console.error('Failed to update outreach response:', err);
        return { success: false, error: 'Failed to update outreach response' };
      }
    },

    /**
     * Create a new email template.
     */
    async createTemplate(
      data: z.infer<typeof createTemplateSchema>,
    ): Promise<ActionResult<EmailTemplate>> {
      const validated = createTemplateSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const template = await db.templates.create(validated.data as any);
        return { success: true, data: template };
      } catch (err) {
        console.error('Failed to create email template:', err);
        return { success: false, error: 'Failed to create email template' };
      }
    },

    /**
     * Update an existing email template.
     */
    async updateTemplate(
      data: z.infer<typeof updateTemplateSchema>,
    ): Promise<ActionResult> {
      const validated = updateTemplateSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const { id, ...updateData } = validated.data;
        await db.templates.update(id, updateData as any);
        return { success: true };
      } catch (err) {
        console.error('Failed to update email template:', err);
        return { success: false, error: 'Failed to update email template' };
      }
    },

    /**
     * Delete an email template by ID.
     */
    async deleteTemplate(
      data: z.infer<typeof deleteTemplateSchema>,
    ): Promise<ActionResult> {
      const validated = deleteTemplateSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.templates.delete(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to delete email template:', err);
        return { success: false, error: 'Failed to delete email template' };
      }
    },

    /**
     * Toggle the active state of an email template.
     */
    async toggleTemplateActive(
      data: z.infer<typeof toggleTemplateActiveSchema>,
    ): Promise<ActionResult> {
      const validated = toggleTemplateActiveSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.templates.toggleActive(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to toggle template active status:', err);
        return { success: false, error: 'Failed to toggle template status' };
      }
    },
  };
}

export type OutreachActions = ReturnType<typeof createOutreachActions>;
