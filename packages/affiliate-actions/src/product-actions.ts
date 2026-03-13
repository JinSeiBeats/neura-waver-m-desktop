import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  AffiliateProduct,
} from './types.js';
import { extractValidationError } from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const updateProductSchema = z.object({
  id: z.number(),
  productName: z.string().optional(),
  productUrl: z.string().optional(),
  affiliateUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  price: z.number().optional(),
  currency: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  availability: z.string().optional(),
  partnerId: z.number().optional(),
  isActive: z.boolean().optional(),
  autoSyncEnabled: z.boolean().optional(),
});

const deleteProductSchema = z.object({ id: z.number() });

const approveProductSchema = z.object({ id: z.number() });

const rejectProductSchema = z.object({ id: z.number() });

const bulkIdsSchema = z.object({
  ids: z.array(z.number()).min(1, 'At least one product ID is required'),
});

const toggleAutoSyncSchema = z.object({ id: z.number() });

const importProductSchema = z.object({
  networkId: z.number(),
  partnerId: z.number().optional(),
  externalProductId: z.string(),
  productName: z.string(),
  productUrl: z.string().url(),
  affiliateUrl: z.string().url(),
  imageUrl: z.string().url().optional(),
  price: z.number().optional(),
  currency: z.string().default('USD'),
  category: z.string().optional(),
  brand: z.string().optional(),
  availability: z.string().optional(),
  siteKey: z.string().optional(),
  autoSyncEnabled: z.boolean().default(false),
});

const bulkImportSchema = z.object({
  products: z.array(importProductSchema),
  networkId: z.number(),
});

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createAffiliateProductActions(config: ActionConfig) {
  const { db } = config;

  return {
    /**
     * Update a single affiliate product.
     */
    async update(
      data: z.infer<typeof updateProductSchema>,
    ): Promise<ActionResult<AffiliateProduct>> {
      const validated = updateProductSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const { id, ...updateData } = validated.data;
        const product = await db.products.update(id, updateData);
        return { success: true, data: product };
      } catch (err) {
        console.error('Failed to update affiliate product:', err);
        return { success: false, error: 'Failed to update product' };
      }
    },

    /**
     * Delete a single affiliate product.
     */
    async delete(
      data: z.infer<typeof deleteProductSchema>,
    ): Promise<ActionResult> {
      const validated = deleteProductSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.products.delete(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to delete affiliate product:', err);
        return { success: false, error: 'Failed to delete product' };
      }
    },

    /**
     * Approve a single product.
     */
    async approve(
      data: z.infer<typeof approveProductSchema>,
    ): Promise<ActionResult<AffiliateProduct>> {
      const validated = approveProductSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const product = await db.products.update(validated.data.id, {
          approvalStatus: 'approved',
        });
        return { success: true, data: product };
      } catch (err) {
        console.error('Failed to approve product:', err);
        return { success: false, error: 'Failed to approve product' };
      }
    },

    /**
     * Reject a single product (also deactivates it).
     */
    async reject(
      data: z.infer<typeof rejectProductSchema>,
    ): Promise<ActionResult<AffiliateProduct>> {
      const validated = rejectProductSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const product = await db.products.update(validated.data.id, {
          approvalStatus: 'rejected',
          isActive: false,
        });
        return { success: true, data: product };
      } catch (err) {
        console.error('Failed to reject product:', err);
        return { success: false, error: 'Failed to reject product' };
      }
    },

    /**
     * Bulk-approve multiple products by ID.
     */
    async bulkApprove(
      data: z.infer<typeof bulkIdsSchema>,
    ): Promise<ActionResult<{ count: number }>> {
      const validated = bulkIdsSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const result = await db.products.bulkApprove(validated.data.ids);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to bulk approve products:', err);
        return { success: false, error: 'Failed to approve products' };
      }
    },

    /**
     * Bulk-reject multiple products by ID.
     */
    async bulkReject(
      data: z.infer<typeof bulkIdsSchema>,
    ): Promise<ActionResult<{ count: number }>> {
      const validated = bulkIdsSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const result = await db.products.bulkReject(validated.data.ids);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to bulk reject products:', err);
        return { success: false, error: 'Failed to reject products' };
      }
    },

    /**
     * Toggle auto-sync for a single product.
     */
    async toggleAutoSync(
      data: z.infer<typeof toggleAutoSyncSchema>,
    ): Promise<ActionResult<AffiliateProduct>> {
      const validated = toggleAutoSyncSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const product = await db.products.toggleAutoSync(validated.data.id);
        return { success: true, data: product };
      } catch (err) {
        console.error('Failed to toggle auto sync:', err);
        return { success: false, error: 'Failed to toggle auto sync' };
      }
    },

    /**
     * Bulk-import products from a network feed.
     */
    async bulkImport(
      data: z.infer<typeof bulkImportSchema>,
    ): Promise<ActionResult<{ count: number }>> {
      const validated = bulkImportSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const result = await db.products.bulkInsert(validated.data.products);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to import products:', err);
        return { success: false, error: 'Failed to import products' };
      }
    },

    /**
     * Get pending products for review, with optional site filter and pagination.
     */
    async getPending(
      options: { page?: number; limit?: number; siteKey?: string } = {},
    ): Promise<ActionResult<{ products: AffiliateProduct[]; total: number }>> {
      try {
        const result = await db.products.getPending(options);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to get pending products:', err);
        return { success: false, error: 'Failed to get pending products' };
      }
    },

    /**
     * Get product counts grouped by site key.
     */
    async getCountBySite(): Promise<ActionResult<Record<string, number>>> {
      try {
        const stats = await db.products.getCountBySite();
        return { success: true, data: stats };
      } catch (err) {
        console.error('Failed to get product counts by site:', err);
        return { success: false, error: 'Failed to get pending products' };
      }
    },
  };
}

export type AffiliateProductActions = ReturnType<typeof createAffiliateProductActions>;
