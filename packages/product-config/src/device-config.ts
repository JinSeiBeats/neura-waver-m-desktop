/**
 * DeviceConfig — ODYN ecosystem entity configuration.
 *
 * Extends EntityConfig<DeviceAttributes> for hardware devices
 * (ODYN Original, ODYN Koffer, future devices).
 */

import type { EntityConfig } from "./entity-config";
import type { DeviceAttributes } from "./types";

// ---------------------------------------------------------------------------
// Type alias
// ---------------------------------------------------------------------------

/**
 * A fully typed device configuration for the ODYN ecosystem.
 *
 * Usage:
 *   const odynOriginal: DeviceConfig = { ... };
 *   const odynKoffer: DeviceConfig = { ... };
 */
export type DeviceConfig = EntityConfig<DeviceAttributes>;

// ---------------------------------------------------------------------------
// Factory helper
// ---------------------------------------------------------------------------

/**
 * Create a DeviceConfig with sensible defaults derived from the key.
 * Override any field as needed.
 */
export function defineDeviceConfig(
  overrides: Partial<DeviceConfig> & Pick<DeviceConfig, "key" | "name" | "attributes">
): DeviceConfig {
  const key = overrides.key;

  return {
    slug: overrides.slug ?? key,
    port: overrides.port ?? 3000,
    description: overrides.description ?? `${overrides.name} device configuration`,
    database: overrides.database ?? {
      name: `${key}.db`,
      path: `./data/${key}.db`,
    },
    routes: overrides.routes ?? {
      dashboard: `/devices/${key}`,
      detail: `/devices/${key}/detail`,
      firmware: `/devices/${key}/firmware`,
    },
    email: overrides.email ?? {
      domain: "odyn.dev",
      senderEmail: "noreply@odyn.dev",
      contactEmail: "info@odyn.dev",
      appDisplayName: overrides.name,
      brandColor: "#10b981",
    },
    navItems: overrides.navItems ?? [],
    ...overrides,
  };
}
