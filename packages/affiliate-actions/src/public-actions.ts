import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
} from './types.js';
import { extractValidationError } from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const applicationSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(200),
  contactName: z.string().min(1, 'Contact name is required').max(200),
  email: z.string().email('Valid email is required'),
  websiteUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  type: z.enum(['shop', 'affiliate', 'other']),
  message: z.string().max(2000).optional(),
});

export type PartnerApplicationData = z.infer<typeof applicationSchema>;

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createPublicActions(config: ActionConfig) {
  const { db, mailer, onApplicationSubmitted } = config;

  return {
    /**
     * Submit a public partner application.
     * Creates the partner as a "lead" and sends an admin notification email.
     * No authentication required -- this is a public-facing action.
     *
     * Returns `{ error: "DUPLICATE_EMAIL" }` if the email is already in the system.
     */
    async submitApplication(
      data: PartnerApplicationData,
    ): Promise<ActionResult> {
      const validated = applicationSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        // Duplicate email check
        const existing = await db.partners.getByEmail(validated.data.email);
        if (existing) {
          return { success: false, error: 'DUPLICATE_EMAIL' };
        }

        const partner = await db.partners.create({
          name: validated.data.contactName,
          company: validated.data.companyName,
          email: validated.data.email,
          websiteUrl: validated.data.websiteUrl || undefined,
          type: validated.data.type,
          status: 'lead',
          notes: validated.data.message || undefined,
          tags: ['public_application'],
        });

        await db.activityLog.create({
          partnerId: partner.id,
          activityType: 'partner_created',
          description: 'Partner application submitted via public form',
          metadata: {
            source: 'public_form',
            companyName: validated.data.companyName,
            businessType: validated.data.type,
          },
          performedById: null,
        });

        // Send admin notification if a mailer is configured
        if (mailer) {
          const htmlBody = `
            <h2>New Partner Application</h2>
            <p>A new partner application has been submitted via the public form.</p>
            <table style="border-collapse: collapse; width: 100%;">
              <tr><td style="padding: 8px; font-weight: bold;">Company:</td><td style="padding: 8px;">${validated.data.companyName}</td></tr>
              <tr><td style="padding: 8px; font-weight: bold;">Contact:</td><td style="padding: 8px;">${validated.data.contactName}</td></tr>
              <tr><td style="padding: 8px; font-weight: bold;">Email:</td><td style="padding: 8px;">${validated.data.email}</td></tr>
              <tr><td style="padding: 8px; font-weight: bold;">Website:</td><td style="padding: 8px;">${validated.data.websiteUrl || 'N/A'}</td></tr>
              <tr><td style="padding: 8px; font-weight: bold;">Type:</td><td style="padding: 8px;">${validated.data.type}</td></tr>
              <tr><td style="padding: 8px; font-weight: bold;">Message:</td><td style="padding: 8px;">${validated.data.message || 'N/A'}</td></tr>
            </table>
          `;

          const textBody = [
            'New Partner Application',
            '',
            `Company: ${validated.data.companyName}`,
            `Contact: ${validated.data.contactName}`,
            `Email: ${validated.data.email}`,
            `Website: ${validated.data.websiteUrl || 'N/A'}`,
            `Type: ${validated.data.type}`,
            `Message: ${validated.data.message || 'N/A'}`,
          ].join('\n');

          // Best-effort — don't fail the application if the notification fails
          try {
            await mailer({
              to: 'admin', // Consumer should map this to the actual admin email
              subject: `New Partner Application: ${validated.data.companyName}`,
              html: htmlBody,
              text: textBody,
            });
          } catch (mailErr) {
            console.error('Failed to send admin notification email:', mailErr);
          }
        }

        if (onApplicationSubmitted) {
          await onApplicationSubmitted(partner);
        }

        return { success: true };
      } catch (err) {
        console.error('Failed to submit partner application:', err);
        return { success: false, error: 'Failed to submit application' };
      }
    },

    /**
     * Get active partners for a specific site (public listing).
     */
    async getActivePartners(
      siteKey: string,
    ): Promise<ActionResult<import('./types.js').AffiliatePartner[]>> {
      try {
        const partners = await db.sites.getActivePartnersForSite(siteKey);
        return { success: true, data: partners };
      } catch (err) {
        console.error('Failed to get active partners:', err);
        return { success: false, error: 'Failed to get active partners' };
      }
    },
  };
}

export type PublicActions = ReturnType<typeof createPublicActions>;
