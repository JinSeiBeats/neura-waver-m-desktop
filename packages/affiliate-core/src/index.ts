/**
 * @mw/affiliate-core
 *
 * Shared affiliate/partnership database schema, queries, types, and validators
 * extracted from the finder ecosystem and generalized for any Master Weaver repo.
 *
 * Key design decisions:
 * - All query functions accept `db: DrizzleDB` as first param (DI pattern)
 * - `siteKey` is a generic string — consumers define their own valid keys
 * - No `@/` imports, no Next.js dependency — pure Node/Drizzle package
 * - Table/column names match the original finder schema for migration compat
 */

// ── Schema (tables + enums) ────────────────────────────────────
export * from "./schema/index.js";
export * from "./schema/relations.js";

// ── Queries ────────────────────────────────────────────────────
export * from "./queries/partnerships.js";
export * from "./queries/partner-sites.js";
export * from "./queries/affiliate-networks.js";
export * from "./queries/affiliate-products.js";
export * from "./queries/campaigns.js";
export * from "./queries/sales.js";
export * from "./queries/impact.js";
export * from "./queries/promotions.js";
export * from "./queries/campaign-templates.js";
export * from "./queries/performance-alerts.js";

// ── Types ──────────────────────────────────────────────────────
export * from "./types.js";

// ── Validators ─────────────────────────────────────────────────
export * from "./validators.js";
