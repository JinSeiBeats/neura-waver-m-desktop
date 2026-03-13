import { z } from 'zod';
import type {
  ActionConfig,
  ActionResult,
  AffiliateNetwork,
  NetworkWithStats,
} from './types.js';
import { extractValidationError } from './types.js';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createNetworkSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  apiKey: z.string().min(1, 'API key is required'),
  apiSecret: z.string().optional(),
  publisherId: z.string().optional(),
  accountId: z.string().optional(),
  isActive: z.boolean().default(true),
});

const updateNetworkSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(100).optional(),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .optional(),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  publisherId: z.string().optional(),
  accountId: z.string().optional(),
  isActive: z.boolean().optional(),
});

const deleteNetworkSchema = z.object({ id: z.number() });

const toggleActiveSchema = z.object({ id: z.number() });

const updateSyncStatusSchema = z.object({
  networkId: z.number(),
  lastSyncedAt: z.date().optional(),
  syncFailedAt: z.date().optional().nullable(),
  lastError: z.string().optional().nullable(),
});

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createNetworkActions(config: ActionConfig) {
  const { db, crypto, networkClientFactory } = config;

  return {
    /**
     * Create a new affiliate network.
     * Encrypts API credentials if a crypto adapter is provided.
     */
    async create(
      data: z.infer<typeof createNetworkSchema>,
    ): Promise<ActionResult<AffiliateNetwork>> {
      const validated = createNetworkSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const encryptedKey = crypto
          ? crypto.encrypt(validated.data.apiKey)
          : validated.data.apiKey;
        const encryptedSecret =
          validated.data.apiSecret && crypto
            ? crypto.encrypt(validated.data.apiSecret)
            : validated.data.apiSecret;

        const network = await db.networks.create({
          name: validated.data.name,
          slug: validated.data.slug,
          apiKey: encryptedKey,
          apiSecret: encryptedSecret,
          publisherId: validated.data.publisherId,
          accountId: validated.data.accountId,
          isActive: validated.data.isActive ?? true,
        });

        return { success: true, data: network };
      } catch (err) {
        console.error('Failed to create affiliate network:', err);
        return { success: false, error: 'Failed to create affiliate network' };
      }
    },

    /**
     * Update an existing affiliate network.
     * Re-encrypts credentials if they are provided.
     */
    async update(
      data: z.infer<typeof updateNetworkSchema>,
    ): Promise<ActionResult<AffiliateNetwork>> {
      const validated = updateNetworkSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const { id, apiKey, apiSecret, ...updateData } = validated.data;

        const encryptedKey = apiKey && crypto ? crypto.encrypt(apiKey) : apiKey;
        const encryptedSecret = apiSecret && crypto ? crypto.encrypt(apiSecret) : apiSecret;

        const network = await db.networks.update(id, {
          ...updateData,
          ...(encryptedKey !== undefined && { apiKey: encryptedKey }),
          ...(encryptedSecret !== undefined && { apiSecret: encryptedSecret }),
        });

        return { success: true, data: network };
      } catch (err) {
        console.error('Failed to update affiliate network:', err);
        return { success: false, error: 'Failed to update affiliate network' };
      }
    },

    /**
     * Delete an affiliate network by ID.
     */
    async delete(
      data: z.infer<typeof deleteNetworkSchema>,
    ): Promise<ActionResult> {
      const validated = deleteNetworkSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        await db.networks.delete(validated.data.id);
        return { success: true };
      } catch (err) {
        console.error('Failed to delete affiliate network:', err);
        return { success: false, error: 'Failed to delete affiliate network' };
      }
    },

    /**
     * Toggle the active state of a network.
     */
    async toggleActive(
      data: z.infer<typeof toggleActiveSchema>,
    ): Promise<ActionResult<AffiliateNetwork>> {
      const validated = toggleActiveSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const network = await db.networks.toggleActive(validated.data.id);
        return { success: true, data: network };
      } catch (err) {
        console.error('Failed to toggle network active:', err);
        return { success: false, error: 'Failed to toggle network status' };
      }
    },

    /**
     * Get decrypted API credentials for a network.
     * Returns an error if no crypto adapter is configured.
     */
    async getCredentials(
      networkId: number,
    ): Promise<
      ActionResult<{
        apiKey: string;
        apiSecret?: string;
        publisherId?: string | null;
        accountId?: string | null;
      }>
    > {
      try {
        const network = await db.networks.getById(networkId);
        if (!network) {
          return { success: false, error: 'Network not found' };
        }

        const decrypted = {
          apiKey: crypto ? crypto.decrypt(network.apiKey) : network.apiKey,
          apiSecret:
            network.apiSecret && crypto
              ? crypto.decrypt(network.apiSecret)
              : network.apiSecret ?? undefined,
          publisherId: network.publisherId,
          accountId: network.accountId,
        };

        return { success: true, data: decrypted };
      } catch (err) {
        console.error('Failed to get network credentials:', err);
        return { success: false, error: 'Failed to get network credentials' };
      }
    },

    /**
     * Update the sync status metadata for a network.
     */
    async updateSyncStatus(
      data: z.infer<typeof updateSyncStatusSchema>,
    ): Promise<ActionResult<AffiliateNetwork>> {
      const validated = updateSyncStatusSchema.safeParse(data);
      if (!validated.success) {
        return { success: false, error: extractValidationError(validated.error) };
      }

      try {
        const network = await db.networks.updateSyncStatus(
          validated.data.networkId,
          validated.data,
        );
        return { success: true, data: network };
      } catch (err) {
        console.error('Failed to update sync status:', err);
        return { success: false, error: 'Failed to update sync status' };
      }
    },

    /**
     * Get all networks with product count stats.
     */
    async listWithStats(): Promise<ActionResult<NetworkWithStats[]>> {
      try {
        const networks = await db.networks.listWithStats();
        return { success: true, data: networks };
      } catch (err) {
        console.error('Failed to get networks with stats:', err);
        return { success: false, error: 'Failed to get networks' };
      }
    },

    /**
     * Test connection to a network using the configured client factory.
     * Requires both `crypto` and `networkClientFactory` in the config.
     */
    async testConnection(
      networkId: number,
    ): Promise<ActionResult> {
      if (!networkClientFactory) {
        return { success: false, error: 'Network client factory is not configured' };
      }

      try {
        const network = await db.networks.getById(networkId);
        if (!network) {
          return { success: false, error: 'Network not found' };
        }

        const decryptedApiKey = crypto ? crypto.decrypt(network.apiKey) : network.apiKey;
        const decryptedApiSecret =
          network.apiSecret && crypto ? crypto.decrypt(network.apiSecret) : network.apiSecret;

        const client = networkClientFactory({
          slug: network.slug,
          apiKey: decryptedApiKey,
          apiSecret: decryptedApiSecret,
          publisherId: network.publisherId,
          accountId: network.accountId,
        });

        if (!client) {
          return { success: false, error: `Unknown network type: ${network.slug}` };
        }

        const result = await client.testConnection();

        // Update network error state based on result
        if (result.success) {
          await db.networks.update(networkId, { lastError: null });
        } else {
          await db.networks.update(networkId, {
            lastError: result.error || 'Connection test failed',
          });
        }

        return result;
      } catch (err) {
        console.error('Failed to test network connection:', err);
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to test connection',
        };
      }
    },

    /**
     * Sync products from a network using the configured client factory.
     * Requires both `crypto` and `networkClientFactory` in the config.
     */
    async sync(
      networkId: number,
    ): Promise<ActionResult<{ imported: number; updated: number; errors: string[] }>> {
      if (!networkClientFactory) {
        return { success: false, error: 'Network client factory is not configured' };
      }

      try {
        const network = await db.networks.getById(networkId);
        if (!network) {
          return { success: false, error: 'Network not found' };
        }

        const decryptedApiKey = crypto ? crypto.decrypt(network.apiKey) : network.apiKey;
        const decryptedApiSecret =
          network.apiSecret && crypto ? crypto.decrypt(network.apiSecret) : network.apiSecret;

        const client = networkClientFactory({
          slug: network.slug,
          apiKey: decryptedApiKey,
          apiSecret: decryptedApiSecret,
          publisherId: network.publisherId,
          accountId: network.accountId,
        });

        if (!client) {
          return { success: false, error: `Unknown network type: ${network.slug}` };
        }

        if (!client.syncProducts) {
          return { success: false, error: 'This network does not support product sync' };
        }

        const result = await client.syncProducts();

        // Update sync status
        await db.networks.updateSyncStatus(networkId, {
          lastSyncedAt: new Date(),
          lastError: null,
        });

        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to sync network products:', err);

        // Record the error on the network
        await db.networks.update(networkId, {
          lastError: err instanceof Error ? err.message : 'Sync failed',
        });

        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to sync products',
        };
      }
    },
  };
}

export type NetworkActions = ReturnType<typeof createNetworkActions>;
