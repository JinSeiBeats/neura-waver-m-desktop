/**
 * @mw/affiliate-networks
 *
 * Pluggable adapter system for integrating with affiliate networks.
 * Provides a registry pattern where consumers can use built-in adapters
 * (Impact.com, AWIN, Amazon, Direct feeds) or register custom ones.
 *
 * @example
 * ```ts
 * import { createDefaultRegistry } from "@mw/affiliate-networks";
 *
 * const registry = createDefaultRegistry();
 * const impact = registry.get("impact")!;
 *
 * const result = await impact.syncProducts({
 *   accountId: "your-account-sid",
 *   apiSecret: "your-auth-token",
 *   apiKey: "your-account-sid", // same as accountId for Impact
 * });
 *
 * console.log(`Synced ${result.items.length} products`);
 * ```
 */

// ==================== TYPES ====================

export type {
  NetworkCredentials,
  ImportedProduct,
  Deal,
  PromoCode,
  Ad,
  DiscoveryQuery,
  ProgramListing,
  SyncResult,
  ConnectionTestResult,
  AffiliateNetworkAdapter,
  SyncProductsOptions,
  AdapterLogger,
} from "./types";

// ==================== REGISTRY ====================

export {
  NetworkAdapterRegistry,
  createDefaultRegistry,
  BUILT_IN_ADAPTERS,
} from "./registry";

export type { BuiltInAdapter } from "./registry";

// ==================== ADAPTERS ====================

export { ImpactAdapter } from "./adapters/impact";
export { AwinAdapter } from "./adapters/awin";
export { AmazonAdapter } from "./adapters/amazon";
export { DirectAdapter, parseCsvFeed, parseXmlFeedFromUrl } from "./adapters/direct";

// ==================== SYNC ORCHESTRATOR ====================

export {
  SyncOrchestrator,
} from "./sync-orchestrator";

export type {
  CredentialResolver,
  OrchestratorSyncAllResult,
  SyncProgressListener,
} from "./sync-orchestrator";

// ==================== UTILITIES ====================

export { parsePriceToCents, slugify, buildBasicAuth } from "./base-client";
export { parseCSV } from "./csv-parser";
