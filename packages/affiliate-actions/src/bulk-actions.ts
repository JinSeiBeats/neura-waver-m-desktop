import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  AffiliatePartner,
} from './types.js';
import {
  PARTNER_STATUSES,
  extractValidationError,
} from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const bulkUpdateStatusSchema = z.object({
  partnerIds: z.array(z.number()).min(1, 'At least one partner must be selected'),
  status: z.enum(PARTNER_STATUSES),
});

const exportCsvSchema = z.object({
  partnerIds: z.array(z.number()).optional(),
  filters: z
    .object({
      status: z.string().optional(),
      type: z.string().optional(),
      dataAccessMethod: z.string().optional(),
    })
    .optional(),
});

// ---------------------------------------------------------------------------
// CSV helper
// ---------------------------------------------------------------------------

function escapeCSV(value: string | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function partnersToCSV(partners: AffiliatePartner[]): string {
  const headers = [
    'ID',
    'Name',
    'Company',
    'Email',
    'Phone',
    'Website',
    'Type',
    'Status',
    'Data Access Method',
    'Data Access Notes',
    'Notes',
    'Tags',
    'Created At',
    'Updated At',
  ];

  const rows = partners.map((p) => [
    String(p.id),
    escapeCSV(p.name),
    escapeCSV(p.company),
    escapeCSV(p.email),
    escapeCSV(p.phone),
    escapeCSV(p.websiteUrl),
    escapeCSV(p.type),
    escapeCSV(p.status),
    escapeCSV(p.dataAccessMethod),
    escapeCSV(p.dataAccessNotes),
    escapeCSV(p.notes),
    escapeCSV(Array.isArray(p.tags) ? p.tags.join('; ') : ''),
    p.createdAt ? new Date(p.createdAt as string).toISOString() : '',
    p.updatedAt ? new Date(p.updatedAt as string).toISOString() : '',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createBulkActions(config: ActionConfig) {
  const { db, onPartnerStatusChanged } = config;

  return {
    /**
     * Bulk-update the status of multiple partners.
     * Logs a status_change activity for each partner whose status actually changed.
     */
    async updateStatus(
      data: z.infer<typeof bulkUpdateStatusSchema>,
      userId?: string,
    ): Promise<ActionResult<{ updatedCount: number }>> {
      const validated = bulkUpdateStatusSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      const { partnerIds, status } = validated.data;

      try {
        // Fetch current statuses so we can detect actual changes
        const currentPartners = await db.partners.bulkSelect(partnerIds);

        if (currentPartners.length === 0) {
          return { success: false, error: 'No matching partners found' };
        }

        // Perform the bulk update
        await db.partners.bulkUpdateStatus(partnerIds, status);

        // Log activity for each partner that actually changed
        const changed = currentPartners.filter((p) => p.status !== status);
        const logPromises = changed.map((p) =>
          db.activityLog.create({
            partnerId: p.id,
            activityType: 'status_change',
            description: `Bulk status change from "${p.status}" to "${status}"`,
            metadata: { from: p.status, to: status, bulkOperation: true },
            performedById: userId ?? null,
          }),
        );
        await Promise.all(logPromises);

        // Fire lifecycle hooks for changed partners
        if (onPartnerStatusChanged) {
          for (const p of changed) {
            await onPartnerStatusChanged(
              { id: p.id, status } as AffiliatePartner,
              p.status,
              status,
              userId,
            );
          }
        }

        return { success: true, data: { updatedCount: currentPartners.length } };
      } catch (err) {
        console.error('Failed to bulk update partner status:', err);
        return { success: false, error: 'Failed to update partner statuses' };
      }
    },

    /**
     * Export partners as a CSV string.
     * Supports filtering by specific IDs, status, type, or data access method.
     */
    async export(
      data: z.infer<typeof exportCsvSchema>,
    ): Promise<ActionResult<{ csv: string }>> {
      const validated = exportCsvSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const { partnerIds, filters } = validated.data;

        const partners = await db.partners.selectAll({
          partnerIds,
          status: filters?.status,
          type: filters?.type,
          dataAccessMethod: filters?.dataAccessMethod,
        });

        if (partners.length === 0) {
          return { success: false, error: 'No partners found to export' };
        }

        const csv = partnersToCSV(partners);
        return { success: true, data: { csv } };
      } catch (err) {
        console.error('Failed to export partners CSV:', err);
        return { success: false, error: 'Failed to export partners' };
      }
    },
  };
}

export type BulkActions = ReturnType<typeof createBulkActions>;
