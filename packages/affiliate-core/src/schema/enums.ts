/**
 * Enum value arrays for affiliate/partnership tables.
 *
 * These are plain string-literal tuples consumed by Drizzle's
 * `text("col", { enum: [...] })` option on SQLite tables.
 * They are NOT pgEnum — the source schema uses SQLite (sqliteTable).
 */

// ── Partner enums ──────────────────────────────────────────────

export const partnerTypes = [
  "shop",
  "influencer",
  "blogger",
  "review_site",
  "affiliate",
  "other",
] as const;

export const partnerStatuses = [
  "lead",
  "contacted",
  "negotiating",
  "signed_up",
  "active",
  "api_connected",
  "inactive",
] as const;

export const dataAccessMethods = [
  "api_rest",
  "api_graphql",
  "csv_feed",
  "xml_feed",
  "html_scrape",
  "manual",
  "none",
] as const;

// ── Email template enums ───────────────────────────────────────

export const emailTemplateTypes = [
  "initial_outreach",
  "follow_up",
  "welcome",
  "partnership_terms",
  "re_engagement",
  "api_request",
  "api_proposal",
  "custom",
] as const;

export const templateLocales = [
  "cs",
  "de",
  "en",
  "es",
  "fr",
  "it",
  "nl",
  "pl",
  "pt",
  "sv",
] as const;

// ── Outreach enums ─────────────────────────────────────────────

export const outreachSendMethods = [
  "smtp",
  "manual_copy",
] as const;

export const outreachResponseStatuses = [
  "sent",
  "opened",
  "replied",
  "converted",
  "bounced",
  "no_response",
] as const;

// ── Activity log enums ─────────────────────────────────────────

export const activityTypes = [
  "status_change",
  "email_sent",
  "email_copied",
  "note_added",
  "response_received",
  "partner_created",
  "partner_updated",
] as const;

// ── Affiliate product enums ────────────────────────────────────

export const approvalStatuses = [
  "pending",
  "approved",
  "rejected",
  "auto_synced",
] as const;

// ── Campaign enums ─────────────────────────────────────────────

export const campaignPlatforms = [
  "google_ads",
  "bing_ads",
  "facebook",
  "instagram",
  "linkedin",
  "tiktok",
  "manual",
  "other",
] as const;

export const campaignStatuses = [
  "draft",
  "active",
  "paused",
  "completed",
  "archived",
] as const;

export const adGroupStatuses = [
  "active",
  "paused",
  "removed",
] as const;

export const metricDataSources = [
  "manual",
  "api",
  "csv_import",
] as const;

// ── Promotion calendar enums ──────────────────────────────────

export const promotionTypes = [
  "seasonal",
  "flash_sale",
  "coupon",
  "product_launch",
  "holiday",
  "custom",
] as const;

export const promotionStatuses = [
  "planned",
  "active",
  "completed",
  "cancelled",
] as const;

// ── Campaign template enums ───────────────────────────────────

export const campaignTemplateCategories = [
  "seasonal",
  "evergreen",
  "product_launch",
  "clearance",
  "holiday",
  "network_specific",
] as const;

// ── Performance alert enums ───────────────────────────────────

export const alertTypes = [
  "low_roas",
  "high_spend",
  "no_conversions",
  "partner_inactive",
  "budget_exceeded",
  "ctr_drop",
  "custom",
] as const;

export const alertSeverities = [
  "info",
  "warning",
  "critical",
] as const;

export const alertStatuses = [
  "active",
  "acknowledged",
  "resolved",
  "snoozed",
] as const;
