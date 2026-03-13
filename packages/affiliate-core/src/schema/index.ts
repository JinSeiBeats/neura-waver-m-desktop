/**
 * @mw/affiliate-core — Drizzle table definitions
 *
 * All tables use `sqliteTable` to match the source finder schema.
 * Column names are kept identical so existing migrations stay compatible.
 *
 * IMPORTANT: `siteKey` is a generic text column — consumers define their
 * own valid site keys. There is no hardcoded "filament"/"resin"/"machine".
 */

import {
  sqliteTable,
  text,
  integer,
  real,
  index,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

import {
  partnerTypes,
  partnerStatuses,
  dataAccessMethods,
  emailTemplateTypes,
  templateLocales,
  outreachSendMethods,
  outreachResponseStatuses,
  activityTypes,
  approvalStatuses,
  campaignPlatforms,
  campaignStatuses,
  adGroupStatuses,
  metricDataSources,
  promotionTypes,
  promotionStatuses,
  campaignTemplateCategories,
  alertTypes,
  alertSeverities,
  alertStatuses,
} from "./enums.js";

// Re-export enums so consumers can do `import { partnerTypes } from '@mw/affiliate-core/schema'`
export * from "./enums.js";

// ─── AFFILIATE PARTNERS ─────────────────────────────────────────

export const affiliatePartners = sqliteTable("affiliate_partners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  company: text("company"),
  email: text("email").notNull(),
  phone: text("phone"),
  websiteUrl: text("website_url"),
  type: text("type", { enum: partnerTypes }).notNull(),
  status: text("status", { enum: partnerStatuses }).default("lead").notNull(),
  shopSourceId: integer("shop_source_id"),
  apis: text("apis", { mode: "json" })
    .$type<{ type: string; label: string; url: string }[]>()
    .default([]),
  notes: text("notes"),
  tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
  dataAccessMethod: text("data_access_method", { enum: dataAccessMethods }).default("none"),
  dataAccessNotes: text("data_access_notes"),
  globalEnabled: integer("global_enabled", { mode: "boolean" }).default(true).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("affiliate_partners_email_idx").on(table.email),
  index("affiliate_partners_type_idx").on(table.type),
  index("affiliate_partners_status_idx").on(table.status),
  index("affiliate_partners_shop_source_idx").on(table.shopSourceId),
]);

// ─── PARTNER EMAIL TEMPLATES ────────────────────────────────────

export const partnerEmailTemplates = sqliteTable("partner_email_templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: emailTemplateTypes }).notNull(),
  subject: text("subject").notNull(),
  bodyHtml: text("body_html").notNull(),
  bodyText: text("body_text"),
  locale: text("locale", { enum: templateLocales }).default("de").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("partner_email_templates_type_idx").on(table.type),
  index("partner_email_templates_locale_idx").on(table.locale),
]);

// ─── PARTNER OUTREACH ───────────────────────────────────────────

export const partnerOutreach = sqliteTable("partner_outreach", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  partnerId: integer("partner_id")
    .notNull()
    .references(() => affiliatePartners.id, { onDelete: "cascade" }),
  templateId: integer("template_id")
    .references(() => partnerEmailTemplates.id, { onDelete: "set null" }),
  subject: text("subject").notNull(),
  bodyHtml: text("body_html").notNull(),
  sendMethod: text("send_method", { enum: outreachSendMethods }).notNull(),
  responseStatus: text("response_status", { enum: outreachResponseStatuses })
    .default("sent")
    .notNull(),
  sentById: text("sent_by_id"),
  sentAt: integer("sent_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  respondedAt: integer("responded_at", { mode: "timestamp" }),
  responseNotes: text("response_notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("partner_outreach_partner_idx").on(table.partnerId),
  index("partner_outreach_template_idx").on(table.templateId),
  index("partner_outreach_status_idx").on(table.responseStatus),
  index("partner_outreach_sent_at_idx").on(table.sentAt),
]);

// ─── PARTNER ACTIVITY LOG ───────────────────────────────────────

export const partnerActivityLog = sqliteTable("partner_activity_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  partnerId: integer("partner_id")
    .notNull()
    .references(() => affiliatePartners.id, { onDelete: "cascade" }),
  activityType: text("activity_type", { enum: activityTypes }).notNull(),
  description: text("description").notNull(),
  metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
  performedById: text("performed_by_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("partner_activity_log_partner_idx").on(table.partnerId),
  index("partner_activity_log_type_idx").on(table.activityType),
  index("partner_activity_log_created_idx").on(table.createdAt),
]);

// ─── PARTNER SITE ASSIGNMENTS ───────────────────────────────────

export const partnerSiteAssignments = sqliteTable("partner_site_assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  partnerId: integer("partner_id")
    .notNull()
    .references(() => affiliatePartners.id, { onDelete: "cascade" }),
  siteKey: text("site_key").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  commissionRate: text("commission_rate"),
  customAffiliateTag: text("custom_affiliate_tag"),
  minOrderValue: integer("min_order_value"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("partner_site_partner_idx").on(table.partnerId),
  index("partner_site_site_idx").on(table.siteKey),
  uniqueIndex("partner_site_unique").on(table.partnerId, table.siteKey),
]);

// ─── AFFILIATE NETWORKS ────────────────────────────────────────

export const affiliateNetworks = sqliteTable("affiliate_networks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  apiKey: text("api_key").notNull(),
  apiSecret: text("api_secret"),
  publisherId: text("publisher_id"),
  accountId: text("account_id"),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
  syncFailedAt: integer("sync_failed_at", { mode: "timestamp" }),
  lastError: text("last_error"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("affiliate_networks_slug_idx").on(table.slug),
  index("affiliate_networks_active_idx").on(table.isActive),
]);

// ─── AFFILIATE PRODUCTS ────────────────────────────────────────

export const affiliateProducts = sqliteTable("affiliate_products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  networkId: integer("network_id")
    .notNull()
    .references(() => affiliateNetworks.id),
  partnerId: integer("partner_id")
    .references(() => affiliatePartners.id, { onDelete: "set null" }),
  externalProductId: text("external_product_id").notNull(),
  productName: text("product_name").notNull(),
  productUrl: text("product_url").notNull(),
  affiliateUrl: text("affiliate_url").notNull(),
  imageUrl: text("image_url"),
  price: integer("price_cents"),
  currency: text("currency").default("USD"),
  category: text("category"),
  brand: text("brand"),
  availability: text("availability"),
  siteKey: text("site_key"),
  approvalStatus: text("approval_status", { enum: approvalStatuses })
    .default("pending")
    .notNull(),
  syncedAt: integer("synced_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  autoSyncEnabled: integer("auto_sync_enabled", { mode: "boolean" }).default(false).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("affiliate_products_network_idx").on(table.networkId),
  index("affiliate_products_partner_idx").on(table.partnerId),
  index("affiliate_products_site_idx").on(table.siteKey),
  index("affiliate_products_external_idx").on(table.externalProductId),
  index("affiliate_products_approval_idx").on(table.approvalStatus),
  uniqueIndex("affiliate_products_unique").on(table.networkId, table.externalProductId, table.siteKey),
]);

// ─── IMPACT.COM DEALS ──────────────────────────────────────────

export const impactDeals = sqliteTable("impact_deals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  impactDealId: text("impact_deal_id").notNull(),
  campaignId: text("campaign_id").notNull(),
  campaignName: text("campaign_name"),
  name: text("name").notNull(),
  description: text("description"),
  dealType: text("deal_type"),
  discountType: text("discount_type"),
  discountAmount: text("discount_amount"),
  discountPercent: text("discount_percent"),
  minimumPurchase: text("minimum_purchase"),
  dealScope: text("deal_scope"),
  trackingLink: text("tracking_link"),
  startDate: integer("start_date", { mode: "timestamp" }),
  endDate: integer("end_date", { mode: "timestamp" }),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("impact_deals_deal_id_idx").on(table.impactDealId),
  index("impact_deals_campaign_idx").on(table.campaignId),
  index("impact_deals_active_idx").on(table.isActive),
]);

// ─── IMPACT.COM PROMO CODES ────────────────────────────────────

export const impactPromoCodes = sqliteTable("impact_promo_codes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  impactPromoId: text("impact_promo_id").notNull(),
  campaignId: text("campaign_id").notNull(),
  campaignName: text("campaign_name"),
  code: text("code").notNull(),
  description: text("description"),
  discountType: text("discount_type"),
  discountAmount: text("discount_amount"),
  discountPercent: text("discount_percent"),
  minimumPurchase: text("minimum_purchase"),
  startDate: integer("start_date", { mode: "timestamp" }),
  endDate: integer("end_date", { mode: "timestamp" }),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("impact_promos_promo_id_idx").on(table.impactPromoId),
  index("impact_promos_campaign_idx").on(table.campaignId),
  index("impact_promos_active_idx").on(table.isActive),
]);

// ─── IMPACT.COM ADS ────────────────────────────────────────────

export const impactAds = sqliteTable("impact_ads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  impactAdId: text("impact_ad_id").notNull(),
  campaignId: text("campaign_id").notNull(),
  campaignName: text("campaign_name"),
  name: text("name"),
  adType: text("ad_type"),
  width: integer("width"),
  height: integer("height"),
  imageUrl: text("image_url"),
  trackingLink: text("tracking_link"),
  embedCode: text("embed_code"),
  language: text("language"),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  uniqueIndex("impact_ads_ad_id_idx").on(table.impactAdId),
  index("impact_ads_campaign_idx").on(table.campaignId),
  index("impact_ads_active_idx").on(table.isActive),
]);

// ─── CAMPAIGNS ─────────────────────────────────────────────────

export const campaigns = sqliteTable("campaigns", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  platform: text("platform", { enum: campaignPlatforms }).notNull(),
  status: text("status", { enum: campaignStatuses }).default("draft").notNull(),
  budgetCents: integer("budget_cents"),
  dailyBudgetCents: integer("daily_budget_cents"),
  currency: text("currency").default("EUR").notNull(),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  externalCampaignId: text("external_campaign_id"),
  externalAccountId: text("external_account_id"),
  startDate: integer("start_date", { mode: "timestamp" }),
  endDate: integer("end_date", { mode: "timestamp" }),
  notes: text("notes"),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("campaigns_slug_idx").on(table.slug),
  index("campaigns_platform_idx").on(table.platform),
  index("campaigns_status_idx").on(table.status),
  index("campaigns_utm_idx").on(table.utmSource, table.utmMedium, table.utmCampaign),
]);

// ─── CAMPAIGN AD GROUPS ────────────────────────────────────────

export const campaignAdGroups = sqliteTable("campaign_ad_groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  externalAdGroupId: text("external_ad_group_id"),
  utmContent: text("utm_content"),
  utmTerm: text("utm_term"),
  status: text("status", { enum: adGroupStatuses }).default("active").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("cag_campaign_idx").on(table.campaignId),
  index("cag_external_idx").on(table.externalAdGroupId),
]);

// ─── CAMPAIGN METRICS ──────────────────────────────────────────

export const campaignMetrics = sqliteTable("campaign_metrics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  adGroupId: integer("ad_group_id")
    .references(() => campaignAdGroups.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  impressions: integer("impressions").default(0).notNull(),
  clicks: integer("clicks").default(0).notNull(),
  spendCents: integer("spend_cents").default(0).notNull(),
  conversions: integer("conversions").default(0).notNull(),
  conversionValueCents: integer("conversion_value_cents").default(0),
  ctr: real("ctr"),
  cpc: real("cpc"),
  cpa: real("cpa"),
  roas: real("roas"),
  dataSource: text("data_source", { enum: metricDataSources }).default("manual").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("cm_campaign_idx").on(table.campaignId),
  index("cm_date_idx").on(table.date),
  index("cm_campaign_date_idx").on(table.campaignId, table.date),
  index("cm_ad_group_idx").on(table.adGroupId),
]);

// ─── CLICK TRACKING ─────────────────────────────────────────

export const clickTracking = sqliteTable("click_tracking", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  partnerId: integer("partner_id")
    .references(() => affiliatePartners.id, { onDelete: "set null" }),
  campaignId: integer("campaign_id")
    .references(() => campaigns.id, { onDelete: "set null" }),
  url: text("url").notNull(),
  affiliateUrl: text("affiliate_url").notNull(),
  siteKey: text("site_key"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  ipHash: text("ip_hash"),
  convertedAt: integer("converted_at", { mode: "timestamp" }),
  conversionValueCents: integer("conversion_value_cents"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("click_tracking_partner_idx").on(table.partnerId),
  index("click_tracking_campaign_idx").on(table.campaignId),
  index("click_tracking_site_idx").on(table.siteKey),
  index("click_tracking_created_idx").on(table.createdAt),
]);

// ─── PROMOTION CALENDAR ─────────────────────────────────────

export const promotions = sqliteTable("promotions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id")
    .references(() => campaigns.id, { onDelete: "cascade" }),
  partnerId: integer("partner_id")
    .references(() => affiliatePartners.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", { enum: promotionTypes }).notNull(),
  status: text("status", { enum: promotionStatuses }).default("planned").notNull(),
  startDate: integer("start_date", { mode: "timestamp" }).notNull(),
  endDate: integer("end_date", { mode: "timestamp" }).notNull(),
  discountType: text("discount_type"),
  discountValue: text("discount_value"),
  promoCode: text("promo_code"),
  landingUrl: text("landing_url"),
  notes: text("notes"),
  seasonalTag: text("seasonal_tag"),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("promotions_campaign_idx").on(table.campaignId),
  index("promotions_partner_idx").on(table.partnerId),
  index("promotions_status_idx").on(table.status),
  index("promotions_dates_idx").on(table.startDate, table.endDate),
  index("promotions_seasonal_idx").on(table.seasonalTag),
]);

// ─── CAMPAIGN TEMPLATES ─────────────────────────────────────

export const campaignTemplates = sqliteTable("campaign_templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  category: text("category", { enum: campaignTemplateCategories }).notNull(),
  platform: text("platform", { enum: campaignPlatforms }),
  config: text("config", { mode: "json" }).$type<{
    defaultBudgetCents?: number;
    defaultDurationDays?: number;
    suggestedUtmSource?: string;
    suggestedUtmMedium?: string;
    targetRoas?: number;
    adGroupPresets?: Array<{ name: string; utmContent?: string }>;
    seasonalDates?: Array<{ name: string; month: number; day: number }>;
  }>().default({}),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
  usageCount: integer("usage_count").default(0).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("campaign_templates_category_idx").on(table.category),
  index("campaign_templates_platform_idx").on(table.platform),
  index("campaign_templates_active_idx").on(table.isActive),
]);

// ─── PERFORMANCE ALERTS ─────────────────────────────────────

export const performanceAlerts = sqliteTable("performance_alerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id")
    .references(() => campaigns.id, { onDelete: "cascade" }),
  partnerId: integer("partner_id")
    .references(() => affiliatePartners.id, { onDelete: "cascade" }),
  type: text("type", { enum: alertTypes }).notNull(),
  severity: text("severity", { enum: alertSeverities }).default("warning").notNull(),
  status: text("status", { enum: alertStatuses }).default("active").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  threshold: text("threshold"),
  currentValue: text("current_value"),
  metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
  acknowledgedBy: text("acknowledged_by"),
  acknowledgedAt: integer("acknowledged_at", { mode: "timestamp" }),
  resolvedAt: integer("resolved_at", { mode: "timestamp" }),
  snoozedUntil: integer("snoozed_until", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, (table) => [
  index("perf_alerts_campaign_idx").on(table.campaignId),
  index("perf_alerts_partner_idx").on(table.partnerId),
  index("perf_alerts_type_idx").on(table.type),
  index("perf_alerts_severity_idx").on(table.severity),
  index("perf_alerts_status_idx").on(table.status),
  index("perf_alerts_created_idx").on(table.createdAt),
]);
