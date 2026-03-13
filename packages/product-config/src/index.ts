/**
 * @mw/product-config — Generic EntityConfig<T> base with ecosystem extensions.
 *
 * Core:
 *   EntityConfig<T>  — generic base interface
 *   EntityRegistry   — typed registry + lookup utilities
 *
 * Finder ecosystem:
 *   ProductConfig    — EntityConfig<ProductAttributes>
 *   defineProductConfig() — factory with sensible defaults
 *
 * ODYN ecosystem:
 *   DeviceConfig     — EntityConfig<DeviceAttributes>
 *   defineDeviceConfig()  — factory with sensible defaults
 */

// ── Core ──────────────────────────────────────────────────────────────────
export type {
  EntityConfig,
  NavItem,
  EmailConfig,
  DatabaseConfig,
} from "./entity-config";

// ── Domain attribute types ────────────────────────────────────────────────
export type {
  ProductAttributes,
  ProductLabels,
  ProductFeatureFlags,
  DeviceAttributes,
  DeviceCategory,
  DeviceCapabilities,
  FanCurvePoint,
  ThermalConfigSpec,
  I2CSensorSpec,
  PogoInterfaceSpec,
  PowerConfigSpec,
  StorageSlotSpec,
} from "./types";

export { DEVICE_CATEGORIES } from "./types";

// ── Finder extension ──────────────────────────────────────────────────────
export type { ProductConfig } from "./product-config";
export { defineProductConfig } from "./product-config";

// ── ODYN extension ────────────────────────────────────────────────────────
export type { DeviceConfig } from "./device-config";
export { defineDeviceConfig } from "./device-config";

// ── Registry & utilities ──────────────────────────────────────────────────
export {
  EntityRegistry,
  getConfigByKey,
  getConfigBySlug,
  getConfigByPort,
  getRoute,
  resolveRoute,
} from "./utils";
