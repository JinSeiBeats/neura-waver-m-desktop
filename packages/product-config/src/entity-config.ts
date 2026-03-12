/**
 * EntityConfig<T> — Generic base configuration for any Master Weaver entity.
 *
 * This is the shared foundation that all ecosystem configs extend:
 * - Finder ecosystem: ProductConfig extends EntityConfig<ProductAttributes>
 * - ODYN ecosystem:   DeviceConfig  extends EntityConfig<DeviceAttributes>
 * - New ecosystems:   FooConfig     extends EntityConfig<FooAttributes>
 *
 * The base captures the universal shape (identity, routing, database, email,
 * navigation) while the generic `attributes: T` slot holds domain-specific
 * fields that vary per ecosystem.
 */

// ---------------------------------------------------------------------------
// Shared sub-types used by every EntityConfig
// ---------------------------------------------------------------------------

/** A single navigation dropdown entry. */
export interface NavItem {
  /** Translation key for the label (resolved by i18n at runtime) */
  translationKey: string;
  /** Target href (may include query params) */
  href: string;
}

/** Email / branding config attached to an entity. */
export interface EmailConfig {
  /** Primary domain (e.g., "filamentfinder.org") */
  domain: string;
  /** Sender email address */
  senderEmail: string;
  /** Contact email address */
  contactEmail: string;
  /** Human-readable app name shown in emails */
  appDisplayName: string;
  /** Brand / accent color (hex) */
  brandColor: string;
}

/** Database connection metadata for an entity. */
export interface DatabaseConfig {
  /** Database file or schema name (e.g., "filamenthub.db") */
  name: string;
  /** Relative or absolute path to the database (e.g., "./data/filamenthub.db") */
  path: string;
}

// ---------------------------------------------------------------------------
// EntityConfig<T> — the generic base
// ---------------------------------------------------------------------------

/**
 * Universal entity configuration.
 *
 * @typeParam T - Domain-specific attributes (e.g., ProductAttributes, DeviceAttributes).
 *               Use `Record<string, never>` for entities with no extra attributes.
 */
export interface EntityConfig<T = Record<string, never>> {
  // ── Identity ────────────────────────────────────────────────────────────
  /** Unique key (kebab-case, e.g., "filament", "odyn-original") */
  key: string;
  /** Human-readable display name (e.g., "Filament", "ODYN Original") */
  name: string;
  /** URL-safe slug (e.g., "filaments", "odyn-original") */
  slug: string;
  /** Short description of this entity */
  description?: string;

  // ── Server ──────────────────────────────────────────────────────────────
  /** Dev server port */
  port: number;

  // ── Database ────────────────────────────────────────────────────────────
  /** Database configuration */
  database: DatabaseConfig;

  // ── Routes ──────────────────────────────────────────────────────────────
  /**
   * Route patterns keyed by purpose.
   * Common keys: "list", "detail", "compare", "api".
   * Values are path patterns (e.g., "/machines/[slug]").
   */
  routes: Record<string, string>;

  // ── Email / Branding ────────────────────────────────────────────────────
  /** Email and branding configuration */
  email: EmailConfig;

  // ── Navigation ──────────────────────────────────────────────────────────
  /** Navigation dropdown items (used by shared header components) */
  navItems: NavItem[];

  // ── Domain Attributes ───────────────────────────────────────────────────
  /**
   * Domain-specific attributes that vary per ecosystem.
   * - Finder: ProductAttributes (labels, feature flags, SEO paths, etc.)
   * - ODYN:   DeviceAttributes  (capabilities, hardware specs, firmware, etc.)
   */
  attributes: T;
}
