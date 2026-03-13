/**
 * @mw/affiliate-core — Zod validators for create/update operations.
 *
 * These schemas validate user input before it reaches the database.
 * They mirror the Drizzle table columns but enforce stricter rules
 * (e.g. trimmed strings, valid emails, URL format).
 */

import { z } from "zod";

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
} from "./schema/enums.js";

// ─── Helpers ────────────────────────────────────────────────────

const nonEmptyString = z.string().trim().min(1);
const optionalString = z.string().trim().optional();
const optionalUrl = z.string().url().optional().or(z.literal(""));

// ─── Affiliate Partner ──────────────────────────────────────────

export const createPartnerSchema = z.object({
  name: nonEmptyString,
  company: optionalString,
  email: z.string().email(),
  phone: optionalString,
  websiteUrl: optionalUrl,
  type: z.enum(partnerTypes),
  status: z.enum(partnerStatuses).default("lead"),
  shopSourceId: z.number().int().positive().optional(),
  apis: z
    .array(z.object({ type: z.string(), label: z.string(), url: z.string() }))
    .default([]),
  notes: optionalString,
  tags: z.array(z.string()).default([]),
  dataAccessMethod: z.enum(dataAccessMethods).default("none"),
  dataAccessNotes: optionalString,
  globalEnabled: z.boolean().default(true),
});

export const updatePartnerSchema = createPartnerSchema.partial().omit({});

// ─── Email Template ─────────────────────────────────────────────

export const createEmailTemplateSchema = z.object({
  name: nonEmptyString,
  slug: nonEmptyString,
  type: z.enum(emailTemplateTypes),
  subject: nonEmptyString,
  bodyHtml: nonEmptyString,
  bodyText: optionalString,
  locale: z.enum(templateLocales).default("de"),
  isActive: z.boolean().default(true),
});

export const updateEmailTemplateSchema = createEmailTemplateSchema.partial();

// ─── Outreach ───────────────────────────────────────────────────

export const createOutreachSchema = z.object({
  partnerId: z.number().int().positive(),
  templateId: z.number().int().positive().optional(),
  subject: nonEmptyString,
  bodyHtml: nonEmptyString,
  sendMethod: z.enum(outreachSendMethods),
  responseStatus: z.enum(outreachResponseStatuses).default("sent"),
  sentById: z.string().optional(),
});

export const updateOutreachResponseSchema = z.object({
  responseStatus: z.enum(outreachResponseStatuses),
  responseNotes: optionalString,
});

// ─── Activity Log ───────────────────────────────────────────────

export const createActivityLogSchema = z.object({
  partnerId: z.number().int().positive(),
  activityType: z.enum(activityTypes),
  description: nonEmptyString,
  metadata: z.record(z.string(), z.unknown()).optional(),
  performedById: z.string().optional(),
});

// ─── Site Assignment ────────────────────────────────────────────

export const createSiteAssignmentSchema = z.object({
  partnerId: z.number().int().positive(),
  siteKey: nonEmptyString,
  isActive: z.boolean().default(true),
  commissionRate: optionalString,
  customAffiliateTag: optionalString,
  minOrderValue: z.number().int().nonnegative().optional(),
  notes: optionalString,
});

export const updateSiteAssignmentSchema = createSiteAssignmentSchema
  .partial()
  .omit({ partnerId: true, siteKey: true });

// ─── Affiliate Network ─────────────────────────────────────────

export const createAffiliateNetworkSchema = z.object({
  name: nonEmptyString,
  slug: nonEmptyString,
  apiKey: nonEmptyString,
  apiSecret: optionalString,
  publisherId: optionalString,
  accountId: optionalString,
  isActive: z.boolean().default(true),
});

export const updateAffiliateNetworkSchema = createAffiliateNetworkSchema.partial();

// ─── Affiliate Product ─────────────────────────────────────────

export const createAffiliateProductSchema = z.object({
  networkId: z.number().int().positive(),
  partnerId: z.number().int().positive().optional(),
  externalProductId: nonEmptyString,
  productName: nonEmptyString,
  productUrl: z.string().url(),
  affiliateUrl: z.string().url(),
  imageUrl: optionalUrl,
  price: z.number().int().nonnegative().optional(),
  currency: z.string().default("USD"),
  category: optionalString,
  brand: optionalString,
  availability: optionalString,
  siteKey: optionalString,
  approvalStatus: z.enum(approvalStatuses).default("pending"),
  isActive: z.boolean().default(true),
  autoSyncEnabled: z.boolean().default(false),
});

export const updateAffiliateProductSchema = createAffiliateProductSchema
  .partial()
  .omit({ networkId: true, externalProductId: true, siteKey: true });

// ─── Campaign ───────────────────────────────────────────────────

export const createCampaignSchema = z.object({
  name: nonEmptyString,
  slug: nonEmptyString,
  platform: z.enum(campaignPlatforms),
  status: z.enum(campaignStatuses).default("draft"),
  budgetCents: z.number().int().nonnegative().optional(),
  dailyBudgetCents: z.number().int().nonnegative().optional(),
  currency: z.string().default("EUR"),
  utmSource: optionalString,
  utmMedium: optionalString,
  utmCampaign: optionalString,
  externalCampaignId: optionalString,
  externalAccountId: optionalString,
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  notes: optionalString,
  createdBy: z.string().optional(),
});

export const updateCampaignSchema = createCampaignSchema.partial();

// ─── Ad Group ───────────────────────────────────────────────────

export const createAdGroupSchema = z.object({
  name: nonEmptyString,
  externalAdGroupId: optionalString,
  utmContent: optionalString,
  utmTerm: optionalString,
  status: z.enum(adGroupStatuses).default("active"),
});

export const updateAdGroupSchema = createAdGroupSchema.partial();

// ─── Campaign Metrics ───────────────────────────────────────────

export const createCampaignMetricSchema = z.object({
  campaignId: z.number().int().positive(),
  adGroupId: z.number().int().positive().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  impressions: z.number().int().nonnegative().default(0),
  clicks: z.number().int().nonnegative().default(0),
  spendCents: z.number().int().nonnegative().default(0),
  conversions: z.number().int().nonnegative().default(0),
  conversionValueCents: z.number().int().nonnegative().default(0),
  ctr: z.number().optional(),
  cpc: z.number().optional(),
  cpa: z.number().optional(),
  roas: z.number().optional(),
  dataSource: z.enum(metricDataSources).default("manual"),
});

export const updateCampaignMetricSchema = createCampaignMetricSchema
  .partial()
  .omit({ campaignId: true });

// ─── Impact Sync Schemas ────────────────────────────────────────

export const syncDealSchema = z.object({
  impactDealId: nonEmptyString,
  campaignId: nonEmptyString,
  campaignName: optionalString,
  name: nonEmptyString,
  description: optionalString,
  dealType: optionalString,
  discountType: optionalString,
  discountAmount: optionalString,
  discountPercent: optionalString,
  minimumPurchase: optionalString,
  dealScope: optionalString,
  trackingLink: optionalString,
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export const syncPromoCodeSchema = z.object({
  impactPromoId: nonEmptyString,
  campaignId: nonEmptyString,
  campaignName: optionalString,
  code: nonEmptyString,
  description: optionalString,
  discountType: optionalString,
  discountAmount: optionalString,
  discountPercent: optionalString,
  minimumPurchase: optionalString,
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export const syncAdSchema = z.object({
  impactAdId: nonEmptyString,
  campaignId: nonEmptyString,
  campaignName: optionalString,
  name: optionalString,
  adType: optionalString,
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  imageUrl: optionalUrl,
  trackingLink: optionalString,
  embedCode: optionalString,
  language: optionalString,
});
