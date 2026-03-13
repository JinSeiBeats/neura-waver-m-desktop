/**
 * Adapter Registry
 *
 * Central registry for affiliate network adapters.
 * Consumers can use the default registry with built-in adapters,
 * or create a custom registry and register additional adapters.
 */

import type { AffiliateNetworkAdapter, AdapterLogger } from "./types";
import { ImpactAdapter } from "./adapters/impact";
import { AwinAdapter } from "./adapters/awin";
import { AmazonAdapter } from "./adapters/amazon";
import { DirectAdapter } from "./adapters/direct";

/**
 * Registry of affiliate network adapters.
 *
 * Example usage:
 * ```ts
 * const registry = createDefaultRegistry();
 * const impact = registry.get("impact");
 * const result = await impact.syncProducts(credentials);
 * ```
 */
export class NetworkAdapterRegistry {
  private adapters = new Map<string, AffiliateNetworkAdapter>();

  /**
   * Register an adapter. Overwrites any existing adapter with the same slug.
   */
  register(adapter: AffiliateNetworkAdapter): void {
    this.adapters.set(adapter.slug, adapter);
  }

  /**
   * Get an adapter by slug. Returns undefined if not found.
   */
  get(slug: string): AffiliateNetworkAdapter | undefined {
    return this.adapters.get(slug);
  }

  /**
   * Get all registered adapters.
   */
  getAll(): AffiliateNetworkAdapter[] {
    return Array.from(this.adapters.values());
  }

  /**
   * Check if an adapter is registered for the given slug.
   */
  has(slug: string): boolean {
    return this.adapters.has(slug);
  }

  /**
   * Remove an adapter by slug.
   */
  remove(slug: string): boolean {
    return this.adapters.delete(slug);
  }

  /**
   * Get all registered adapter slugs.
   */
  getSlugs(): string[] {
    return Array.from(this.adapters.keys());
  }
}

/**
 * Create a registry pre-populated with all built-in adapters.
 *
 * Built-in adapters:
 * - `impact`  -- Impact.com (REST API, Basic Auth)
 * - `awin`    -- AWIN (CSV product feeds)
 * - `amazon`  -- Amazon PA-API 5.0 (HMAC-SHA256)
 * - `direct`  -- CSV/XML feed import
 *
 * @param logger Optional logger to inject into all adapters
 */
export function createDefaultRegistry(logger?: AdapterLogger): NetworkAdapterRegistry {
  const registry = new NetworkAdapterRegistry();
  registry.register(new ImpactAdapter(logger));
  registry.register(new AwinAdapter(logger));
  registry.register(new AmazonAdapter(logger));
  registry.register(new DirectAdapter(logger));
  return registry;
}

/**
 * List of built-in adapter slugs.
 */
export const BUILT_IN_ADAPTERS = ["impact", "awin", "amazon", "direct"] as const;
export type BuiltInAdapter = (typeof BUILT_IN_ADAPTERS)[number];
