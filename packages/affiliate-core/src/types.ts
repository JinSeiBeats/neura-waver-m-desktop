/**
 * @mw/affiliate-core — TypeScript types
 *
 * Types are inferred from Drizzle table definitions so they stay in sync
 * with the schema automatically.  Additional convenience types and the
 * `DrizzleDB` type used by all query functions are also exported here.
 */

import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";

import type {
  affiliatePartners,
  partnerEmailTemplates,
  partnerOutreach,
  partnerActivityLog,
  partnerSiteAssignments,
  affiliateNetworks,
  affiliateProducts,
  impactDeals,
  impactPromoCodes,
  impactAds,
  campaigns,
  campaignAdGroups,
  campaignMetrics,
  clickTracking,
  promotions,
  campaignTemplates,
  performanceAlerts,
} from "./schema/index.js";

// ─── Drizzle DB type (DI) ──────────────────────────────────────
// Consumers pass their own `db` instance. We accept any SQLite-based
// Drizzle database so it works with better-sqlite3, libsql, etc.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DrizzleDB = BaseSQLiteDatabase<"sync" | "async", any> & { query: Record<string, any> };

// ─── Affiliate Partners ─────────────────────────────────────────

export type AffiliatePartner = typeof affiliatePartners.$inferSelect;
export type NewAffiliatePartner = typeof affiliatePartners.$inferInsert;

export type PartnerType =
  | "shop"
  | "influencer"
  | "blogger"
  | "review_site"
  | "affiliate"
  | "other";

export type PartnerStatus =
  | "lead"
  | "contacted"
  | "negotiating"
  | "signed_up"
  | "active"
  | "api_connected"
  | "inactive";

// ─── Email Templates ────────────────────────────────────────────

export type PartnerEmailTemplate = typeof partnerEmailTemplates.$inferSelect;
export type NewPartnerEmailTemplate = typeof partnerEmailTemplates.$inferInsert;

export type EmailTemplateType =
  | "initial_outreach"
  | "follow_up"
  | "welcome"
  | "partnership_terms"
  | "re_engagement"
  | "api_request"
  | "api_proposal"
  | "custom";

// ─── Outreach ───────────────────────────────────────────────────

export type PartnerOutreach = typeof partnerOutreach.$inferSelect;
export type NewPartnerOutreach = typeof partnerOutreach.$inferInsert;

export type PartnerOutreachResponseStatus =
  | "sent"
  | "opened"
  | "replied"
  | "converted"
  | "bounced"
  | "no_response";

// ─── Activity Log ───────────────────────────────────────────────

export type PartnerActivityLog = typeof partnerActivityLog.$inferSelect;
export type NewPartnerActivityLog = typeof partnerActivityLog.$inferInsert;

// ─── Site Assignments ───────────────────────────────────────────

export type PartnerSiteAssignment = typeof partnerSiteAssignments.$inferSelect;
export type NewPartnerSiteAssignment = typeof partnerSiteAssignments.$inferInsert;

// ─── Affiliate Networks ─────────────────────────────────────────

export type AffiliateNetwork = typeof affiliateNetworks.$inferSelect;
export type NewAffiliateNetwork = typeof affiliateNetworks.$inferInsert;

// ─── Affiliate Products ─────────────────────────────────────────

export type AffiliateProduct = typeof affiliateProducts.$inferSelect;
export type NewAffiliateProduct = typeof affiliateProducts.$inferInsert;

export type AffiliateProductApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "auto_synced";

// ─── Impact.com ─────────────────────────────────────────────────

export type ImpactDealRecord = typeof impactDeals.$inferSelect;
export type NewImpactDeal = typeof impactDeals.$inferInsert;
export type ImpactPromoCodeRecord = typeof impactPromoCodes.$inferSelect;
export type NewImpactPromoCode = typeof impactPromoCodes.$inferInsert;
export type ImpactAdRecord = typeof impactAds.$inferSelect;
export type NewImpactAd = typeof impactAds.$inferInsert;

// ─── Campaigns ──────────────────────────────────────────────────

export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type CampaignAdGroup = typeof campaignAdGroups.$inferSelect;
export type NewCampaignAdGroup = typeof campaignAdGroups.$inferInsert;
export type CampaignMetric = typeof campaignMetrics.$inferSelect;
export type NewCampaignMetric = typeof campaignMetrics.$inferInsert;

export type CampaignPlatform =
  | "google_ads"
  | "bing_ads"
  | "facebook"
  | "instagram"
  | "linkedin"
  | "tiktok"
  | "manual"
  | "other";

export type CampaignStatus =
  | "draft"
  | "active"
  | "paused"
  | "completed"
  | "archived";

// ─── Click Tracking ────────────────────────────────────────────

export type ClickTrack = typeof clickTracking.$inferSelect;
export type NewClickTrack = typeof clickTracking.$inferInsert;

// ─── Promotions ────────────────────────────────────────────────

export type Promotion = typeof promotions.$inferSelect;
export type NewPromotion = typeof promotions.$inferInsert;

export type PromotionType =
  | "seasonal"
  | "flash_sale"
  | "coupon"
  | "product_launch"
  | "holiday"
  | "custom";

export type PromotionStatus =
  | "planned"
  | "active"
  | "completed"
  | "cancelled";

// ─── Campaign Templates ───────────────────────────────────────

export type CampaignTemplate = typeof campaignTemplates.$inferSelect;
export type NewCampaignTemplate = typeof campaignTemplates.$inferInsert;

export type CampaignTemplateCategory =
  | "seasonal"
  | "evergreen"
  | "product_launch"
  | "clearance"
  | "holiday"
  | "network_specific";

// ─── Performance Alerts ───────────────────────────────────────

export type PerformanceAlert = typeof performanceAlerts.$inferSelect;
export type NewPerformanceAlert = typeof performanceAlerts.$inferInsert;

export type AlertType =
  | "low_roas"
  | "high_spend"
  | "no_conversions"
  | "partner_inactive"
  | "budget_exceeded"
  | "ctr_drop"
  | "custom";

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertStatus = "active" | "acknowledged" | "resolved" | "snoozed";

// ─── Pagination ─────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}
