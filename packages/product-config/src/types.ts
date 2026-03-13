/**
 * Domain-specific attribute types for each ecosystem.
 *
 * These are the `T` in `EntityConfig<T>` — they capture the fields
 * that only make sense within a particular ecosystem.
 */

// ---------------------------------------------------------------------------
// Finder ecosystem — ProductAttributes
// ---------------------------------------------------------------------------

/** Product identity labels used by Finder shared components. */
export interface ProductLabels {
  /** Singular form (e.g., "filament") */
  singular: string;
  /** Plural form (e.g., "filaments") */
  plural: string;
  /** Capitalized singular (e.g., "Filament") */
  singularCap: string;
  /** Capitalized plural (e.g., "Filaments") */
  pluralCap: string;
  /** Review label (e.g., "Filament Review") */
  reviewLabel: string;
  /** Reviews label (e.g., "Filament Reviews") */
  reviewsLabel: string;
  /** Offer label (e.g., "Filament Offer") */
  offerLabel: string;
  /** Manufacturer label (e.g., "Manufacturer") */
  manufacturerLabel: string;
  /** Manufacturers label (e.g., "Manufacturers") */
  manufacturersLabel: string;
}

/** Feature flags for Finder products (some products lack reviews, offers, etc.). */
export interface ProductFeatureFlags {
  hasReviews: boolean;
  hasOffers: boolean;
  hasProductFavorites: boolean;
  hasManufacturers: boolean;
}

/**
 * Domain-specific attributes for the Finder ecosystem (filaments, machines, resins).
 */
export interface ProductAttributes {
  /** Database column name for the product type (e.g., "materialType", "machineType") */
  typeField: string;
  /** Database column name for the product ID (e.g., "filamentId", "machineId") */
  productIdColumn: string;

  /** Labels for UI strings not covered by i18n */
  labels: ProductLabels;

  /** Feature flags */
  features: ProductFeatureFlags;

  /** Translation page keys */
  listPageKey: string;
  detailPageKey: string;

  /** SEO audit paths */
  seoAuditPaths: string[];

  /** Permission key for product management (e.g., "management.machines") */
  managementPermission: string;

  /** Browser storage keys */
  themeStorageKey: string;
  consentStorageKey: string;

  /** Production URL (e.g., "https://www.filamentfinder.org") */
  prodUrl: string;

  /** Extra image domains for Next.js config remotePatterns */
  imageDomains: string[];

  /** Extra serverExternalPackages for Next.js config */
  extraServerPackages: string[];
}

// ---------------------------------------------------------------------------
// ODYN ecosystem — DeviceAttributes
// ---------------------------------------------------------------------------

export const DEVICE_CATEGORIES = [
  "dock",
  "mobile",
  "server",
  "peripheral",
  "cluster",
] as const;

export type DeviceCategory = (typeof DEVICE_CATEGORIES)[number];

/** Hardware capability flags for conditional subsystem enabling. */
export interface DeviceCapabilities {
  hasThermalManagement: boolean;
  hasPogoInterface: boolean;
  hasBattery: boolean;
  hasWifi: boolean;
  hasBluetooth: boolean;
  hasLoRa: boolean;
  hasGnss: boolean;
  hasDisplay: boolean;
  hasInputControls: boolean;
  hasNpu: boolean;
  hasPcie: boolean;
  hasIpSealing: boolean;
}

/** A single point on a temperature-to-PWM fan curve. */
export interface FanCurvePoint {
  tempC: number;
  pwmPercent: number;
}

/** Thermal management parameters. */
export interface ThermalConfigSpec {
  fanCurve: FanCurvePoint[];
  maxTempC: number;
  emergencyShutdownTempC: number;
  dewPointMarginC: number;
}

/** I2C sensor specification. */
export interface I2CSensorSpec {
  name: string;
  muxChannel: number;
  address: number;
  sensorType: string;
}

/** Pogo-pin docking interface specification. */
export interface PogoInterfaceSpec {
  pinCount: number;
  protocol: string;
  maxCurrent: number;
}

/** Power delivery configuration. */
export interface PowerConfigSpec {
  inputVoltage: number;
  maxWattage: number;
  hasPoe: boolean;
}

/** Storage slot specification. */
export interface StorageSlotSpec {
  type: string;
  count: number;
}

/**
 * Domain-specific attributes for the ODYN ecosystem (hardware devices).
 */
export interface DeviceAttributes {
  /** Device category */
  category: DeviceCategory;

  /** Hardware capabilities */
  capabilities: DeviceCapabilities;

  /** Primary compute boards (e.g., ["rpi5", "jetson-orin-nano"]) */
  computeBoards: string[];
  /** Max number of compute nodes */
  maxNodes: number;

  /** Overall dimensions in mm [width, height, depth] */
  dimensions: [number, number, number];
  /** Target manufacturing process */
  manufacturingProcess: "sls" | "fdm" | "sla" | "cnc" | "injection" | "mixed";
  /** Target material */
  material: string;
  /** IP ingress protection rating (e.g., "IP40", "IP54") */
  ipRating?: string;
  /** Weight in grams */
  weight?: number;

  /** Thermal management parameters */
  thermalConfig?: ThermalConfigSpec;
  /** I2C sensor array configuration */
  i2cSensors?: I2CSensorSpec[];
  /** Pogo-pin docking interface */
  pogoInterface?: PogoInterfaceSpec;
  /** Power delivery configuration */
  powerConfig?: PowerConfigSpec;
  /** Available network interfaces */
  networkInterfaces?: string[];
  /** Storage slot specifications */
  storageSlots?: StorageSlotSpec[];

  /** Relative path to firmware directory */
  firmwareDir: string;
  /** Python module name for pin/hardware config */
  pinConfigModule: string;
  /** Device operating modes (e.g., ["handheld", "docked"]) */
  operatingModes: string[];

  /** Relative path to CAD directory */
  cadDir: string;
  /** Relative path to dimensions file */
  dimensionsFile: string;
  /** Main assembly SCAD file */
  mainAssembly: string;
}
