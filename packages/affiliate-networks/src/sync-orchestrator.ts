/**
 * Sync Orchestrator
 *
 * Coordinates sync operations across multiple affiliate networks.
 * Works with a NetworkAdapterRegistry and a credential resolver
 * to sync all active networks or a specific one.
 *
 * This is a pure coordination layer -- it does NOT access the database.
 * The consumer provides a credential resolver and handles persistence.
 */

import type {
  AffiliateNetworkAdapter,
  NetworkCredentials,
  SyncResult,
  ImportedProduct,
  SyncProductsOptions,
  AdapterLogger,
} from "./types";
import type { NetworkAdapterRegistry } from "./registry";

// ==================== TYPES ====================

/**
 * Resolves credentials for a given network slug.
 * Consumers implement this to load credentials from their database,
 * environment variables, or secret manager.
 */
export interface CredentialResolver {
  /**
   * Get credentials for a network.
   * Return undefined if the network is not configured or inactive.
   */
  getCredentials(networkSlug: string): Promise<NetworkCredentials | undefined>;

  /**
   * Get all active network slugs that should be synced.
   */
  getActiveNetworkSlugs(): Promise<string[]>;
}

/**
 * Result of a sync-all operation.
 */
export interface OrchestratorSyncAllResult {
  /** Per-network results keyed by adapter slug */
  results: Map<string, SyncResult<ImportedProduct>>;
  /** Networks that were skipped (no credentials or no adapter) */
  skipped: string[];
  /** Total products across all networks */
  totalProducts: number;
  /** Total errors across all networks */
  totalErrors: number;
  /** Total duration in milliseconds */
  durationMs: number;
}

/**
 * Listener for sync progress events.
 */
export interface SyncProgressListener {
  onNetworkStart?(slug: string): void;
  onNetworkComplete?(slug: string, result: SyncResult<ImportedProduct>): void;
  onNetworkError?(slug: string, error: Error): void;
  onComplete?(result: OrchestratorSyncAllResult): void;
}

// ==================== ORCHESTRATOR ====================

export class SyncOrchestrator {
  private registry: NetworkAdapterRegistry;
  private credentialResolver: CredentialResolver;
  private logger?: AdapterLogger;
  private progressListener?: SyncProgressListener;
  private syncingNetworks = new Set<string>();

  constructor(
    registry: NetworkAdapterRegistry,
    credentialResolver: CredentialResolver,
    options?: {
      logger?: AdapterLogger;
      progressListener?: SyncProgressListener;
    },
  ) {
    this.registry = registry;
    this.credentialResolver = credentialResolver;
    this.logger = options?.logger;
    this.progressListener = options?.progressListener;
  }

  /**
   * Sync all active networks.
   *
   * Iterates over all active network slugs from the credential resolver,
   * syncs each one that has a registered adapter and valid credentials.
   */
  async syncAll(
    options?: SyncProductsOptions,
  ): Promise<OrchestratorSyncAllResult> {
    const startTime = Date.now();
    const results = new Map<string, SyncResult<ImportedProduct>>();
    const skipped: string[] = [];

    const activeSlugs = await this.credentialResolver.getActiveNetworkSlugs();

    for (const slug of activeSlugs) {
      const adapter = this.registry.get(slug);
      if (!adapter) {
        this.logger?.warn(`No adapter registered for network: ${slug}`);
        skipped.push(slug);
        continue;
      }

      const credentials = await this.credentialResolver.getCredentials(slug);
      if (!credentials) {
        this.logger?.warn(`No credentials configured for network: ${slug}`);
        skipped.push(slug);
        continue;
      }

      try {
        this.progressListener?.onNetworkStart?.(slug);
        this.syncingNetworks.add(slug);

        this.logger?.info(`Starting sync for ${adapter.name}...`);
        const result = await adapter.syncProducts(credentials, options);
        results.set(slug, result);

        this.logger?.info(
          `${adapter.name} sync complete: ${result.items.length} products, ${result.errors.length} errors`,
        );

        this.progressListener?.onNetworkComplete?.(slug, result);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        this.logger?.error(`${adapter.name} sync failed: ${error.message}`);

        results.set(slug, {
          created: 0,
          updated: 0,
          skipped: 0,
          errors: [{ item: slug, error: error.message }],
          items: [],
        });

        this.progressListener?.onNetworkError?.(slug, error);
      } finally {
        this.syncingNetworks.delete(slug);
      }
    }

    const totalProducts = Array.from(results.values()).reduce(
      (sum, r) => sum + r.items.length,
      0,
    );
    const totalErrors = Array.from(results.values()).reduce(
      (sum, r) => sum + r.errors.length,
      0,
    );

    const orchResult: OrchestratorSyncAllResult = {
      results,
      skipped,
      totalProducts,
      totalErrors,
      durationMs: Date.now() - startTime,
    };

    this.progressListener?.onComplete?.(orchResult);

    return orchResult;
  }

  /**
   * Sync a specific network by slug.
   */
  async syncNetwork(
    networkSlug: string,
    options?: SyncProductsOptions,
  ): Promise<SyncResult<ImportedProduct>> {
    const adapter = this.registry.get(networkSlug);
    if (!adapter) {
      return {
        created: 0,
        updated: 0,
        skipped: 0,
        errors: [{ item: networkSlug, error: `No adapter registered for network: ${networkSlug}` }],
        items: [],
      };
    }

    const credentials = await this.credentialResolver.getCredentials(networkSlug);
    if (!credentials) {
      return {
        created: 0,
        updated: 0,
        skipped: 0,
        errors: [{ item: networkSlug, error: `No credentials configured for network: ${networkSlug}` }],
        items: [],
      };
    }

    this.syncingNetworks.add(networkSlug);
    try {
      return await adapter.syncProducts(credentials, options);
    } finally {
      this.syncingNetworks.delete(networkSlug);
    }
  }

  /**
   * Get sync status for all registered adapters.
   */
  getSyncStatus(): Array<{
    slug: string;
    name: string;
    isSyncing: boolean;
    hasAdapter: boolean;
  }> {
    return this.registry.getAll().map((adapter) => ({
      slug: adapter.slug,
      name: adapter.name,
      isSyncing: this.syncingNetworks.has(adapter.slug),
      hasAdapter: true,
    }));
  }

  /**
   * Validate credentials for a specific network.
   */
  async validateNetwork(
    networkSlug: string,
  ): Promise<{ valid: boolean; error?: string; info?: string }> {
    const adapter = this.registry.get(networkSlug);
    if (!adapter) {
      return { valid: false, error: `No adapter registered for network: ${networkSlug}` };
    }

    const credentials = await this.credentialResolver.getCredentials(networkSlug);
    if (!credentials) {
      return { valid: false, error: `No credentials configured for network: ${networkSlug}` };
    }

    return adapter.validateCredentials(credentials);
  }

  /**
   * Validate credentials for all active networks.
   */
  async validateAll(): Promise<Map<string, { valid: boolean; error?: string; info?: string }>> {
    const results = new Map<string, { valid: boolean; error?: string; info?: string }>();
    const activeSlugs = await this.credentialResolver.getActiveNetworkSlugs();

    for (const slug of activeSlugs) {
      results.set(slug, await this.validateNetwork(slug));
    }

    return results;
  }
}
