/**
 * Drizzle relations for the affiliate-core schema.
 *
 * NOTE: The original finder schema links `partnerOutreach.sentById` and
 * `partnerActivityLog.performedById` to a `users` table. Since `users`
 * is app-specific, those FK references are omitted here and the columns
 * are kept as plain `text`. Consumers can define their own relations to
 * connect these columns to their user table.
 *
 * Similarly, `affiliatePartners.shopSourceId` referenced `shopSources`
 * in the original schema — that FK is left as a plain integer here.
 */

import { relations } from "drizzle-orm";

import {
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
} from "./index.js";

// ─── Partner relations ──────────────────────────────────────────

export const affiliatePartnersRelations = relations(affiliatePartners, ({ many }) => ({
  outreach: many(partnerOutreach),
  activityLog: many(partnerActivityLog),
  siteAssignments: many(partnerSiteAssignments),
  affiliateProducts: many(affiliateProducts),
}));

export const partnerEmailTemplatesRelations = relations(partnerEmailTemplates, ({ many }) => ({
  outreach: many(partnerOutreach),
}));

export const partnerOutreachRelations = relations(partnerOutreach, ({ one }) => ({
  partner: one(affiliatePartners, {
    fields: [partnerOutreach.partnerId],
    references: [affiliatePartners.id],
  }),
  template: one(partnerEmailTemplates, {
    fields: [partnerOutreach.templateId],
    references: [partnerEmailTemplates.id],
  }),
}));

export const partnerActivityLogRelations = relations(partnerActivityLog, ({ one }) => ({
  partner: one(affiliatePartners, {
    fields: [partnerActivityLog.partnerId],
    references: [affiliatePartners.id],
  }),
}));

export const partnerSiteAssignmentsRelations = relations(partnerSiteAssignments, ({ one }) => ({
  partner: one(affiliatePartners, {
    fields: [partnerSiteAssignments.partnerId],
    references: [affiliatePartners.id],
  }),
}));

// ─── Network / Product relations ────────────────────────────────

export const affiliateNetworksRelations = relations(affiliateNetworks, ({ many }) => ({
  products: many(affiliateProducts),
}));

export const affiliateProductsRelations = relations(affiliateProducts, ({ one }) => ({
  network: one(affiliateNetworks, {
    fields: [affiliateProducts.networkId],
    references: [affiliateNetworks.id],
  }),
  partner: one(affiliatePartners, {
    fields: [affiliateProducts.partnerId],
    references: [affiliatePartners.id],
  }),
}));

// ─── Impact relations (standalone — no FK to other tables) ─────

export const impactDealsRelations = relations(impactDeals, () => ({}));
export const impactPromoCodesRelations = relations(impactPromoCodes, () => ({}));
export const impactAdsRelations = relations(impactAds, () => ({}));

// ─── Campaign relations ─────────────────────────────────────────

export const campaignsRelations = relations(campaigns, ({ many }) => ({
  adGroups: many(campaignAdGroups),
  metrics: many(campaignMetrics),
  promotions: many(promotions),
  clicks: many(clickTracking),
  alerts: many(performanceAlerts),
}));

export const campaignAdGroupsRelations = relations(campaignAdGroups, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [campaignAdGroups.campaignId],
    references: [campaigns.id],
  }),
  metrics: many(campaignMetrics),
}));

export const campaignMetricsRelations = relations(campaignMetrics, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [campaignMetrics.campaignId],
    references: [campaigns.id],
  }),
  adGroup: one(campaignAdGroups, {
    fields: [campaignMetrics.adGroupId],
    references: [campaignAdGroups.id],
  }),
}));
