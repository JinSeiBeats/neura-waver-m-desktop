/**
 * ProductConfig — Finder ecosystem entity configuration.
 *
 * Extends EntityConfig<ProductAttributes> for product comparison apps
 * (filament_finder, machine_finder, resin_finder, finder_finder).
 */

import type { EntityConfig } from "./entity-config";
import type { ProductAttributes } from "./types";

// ---------------------------------------------------------------------------
// Type alias
// ---------------------------------------------------------------------------

/**
 * A fully typed product configuration for the Finder ecosystem.
 *
 * Usage:
 *   const filamentConfig: ProductConfig = { ... };
 *   const machineConfig: ProductConfig = { ... };
 */
export type ProductConfig = EntityConfig<ProductAttributes>;

// ---------------------------------------------------------------------------
// Factory helper
// ---------------------------------------------------------------------------

/**
 * Create a ProductConfig with sensible defaults derived from the key.
 * Override any field as needed.
 */
export function defineProductConfig(
  overrides: Partial<ProductConfig> & Pick<ProductConfig, "key" | "name" | "port" | "attributes">
): ProductConfig {
  const key = overrides.key;
  const plural = overrides.slug ?? `${key}s`;

  return {
    slug: plural,
    description: overrides.description ?? `${overrides.name} product configuration`,
    database: overrides.database ?? {
      name: `${key}hub.db`,
      path: `./data/${key}hub.db`,
    },
    routes: overrides.routes ?? {
      list: `/${plural}`,
      detail: `/${plural}/[slug]`,
      compare: `/${plural}/compare`,
    },
    email: overrides.email ?? {
      domain: `${key}finder.org`,
      senderEmail: `noreply@${key}finder.org`,
      contactEmail: `info@${key}finder.org`,
      appDisplayName: `${overrides.name}Finder`,
      brandColor: "#06b6d4",
    },
    navItems: overrides.navItems ?? [],
    ...overrides,
  };
}
