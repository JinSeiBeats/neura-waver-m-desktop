/**
 * Campaign template query functions.
 */

import { eq, and, desc, sql, count } from "drizzle-orm";

import { campaignTemplates } from "../schema/index.js";

import type {
  DrizzleDB,
  CampaignTemplate,
  NewCampaignTemplate,
  CampaignTemplateCategory,
} from "../types.js";

// ==================== CAMPAIGN TEMPLATE QUERIES ====================

export async function getCampaignTemplates(
  db: DrizzleDB,
  opts: {
    category?: CampaignTemplateCategory;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  } = {},
) {
  const { category, isActive, limit = 50, offset = 0 } = opts;

  const conditions = [];
  if (category) conditions.push(eq(campaignTemplates.category, category));
  if (typeof isActive === "boolean") {
    conditions.push(eq(campaignTemplates.isActive, isActive));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(campaignTemplates)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const list = await db
    .select()
    .from(campaignTemplates)
    .where(whereClause)
    .orderBy(desc(campaignTemplates.usageCount))
    .limit(limit)
    .offset(offset);

  return { templates: list, total };
}

export async function getCampaignTemplateById(
  db: DrizzleDB,
  id: number,
): Promise<CampaignTemplate | undefined> {
  return db.query.campaignTemplates.findFirst({
    where: eq(campaignTemplates.id, id),
  });
}

export async function getCampaignTemplateBySlug(
  db: DrizzleDB,
  slug: string,
): Promise<CampaignTemplate | undefined> {
  return db.query.campaignTemplates.findFirst({
    where: eq(campaignTemplates.slug, slug),
  });
}

export async function createCampaignTemplate(
  db: DrizzleDB,
  data: NewCampaignTemplate,
): Promise<CampaignTemplate> {
  const result = await db.insert(campaignTemplates).values(data).returning();
  return result[0];
}

export async function updateCampaignTemplate(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewCampaignTemplate, "id" | "createdAt">>,
): Promise<CampaignTemplate | null> {
  const result = await db
    .update(campaignTemplates)
    .set({ ...data, updatedAt: sql`(unixepoch())` })
    .where(eq(campaignTemplates.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteCampaignTemplate(
  db: DrizzleDB,
  id: number,
): Promise<boolean> {
  await db.delete(campaignTemplates).where(eq(campaignTemplates.id, id));
  return true;
}

/**
 * Increment the usage count when a template is used to create a campaign.
 */
export async function incrementTemplateUsage(
  db: DrizzleDB,
  id: number,
): Promise<void> {
  await db
    .update(campaignTemplates)
    .set({
      usageCount: sql`${campaignTemplates.usageCount} + 1`,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(campaignTemplates.id, id));
}

/**
 * Seed default campaign templates (idempotent).
 */
export async function seedDefaultTemplates(db: DrizzleDB): Promise<number> {
  const defaults: Array<Omit<NewCampaignTemplate, "id">> = [
    {
      name: "Black Friday / Cyber Monday",
      slug: "black-friday-cyber-monday",
      description: "High-impact campaign for the biggest sales weekend. Runs from Black Friday through Cyber Monday.",
      category: "seasonal",
      config: {
        defaultDurationDays: 4,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "banner",
        targetRoas: 5.0,
        seasonalDates: [
          { name: "Black Friday", month: 11, day: 29 },
          { name: "Cyber Monday", month: 12, day: 2 },
        ],
      },
    },
    {
      name: "Prime Day",
      slug: "prime-day",
      description: "Counter-programming campaign to run alongside Amazon Prime Day.",
      category: "seasonal",
      config: {
        defaultDurationDays: 2,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "email",
        targetRoas: 3.0,
        seasonalDates: [{ name: "Prime Day", month: 7, day: 15 }],
      },
    },
    {
      name: "Holiday Gift Guide",
      slug: "holiday-gift-guide",
      description: "Gift-focused campaign targeting holiday shoppers through December.",
      category: "holiday",
      config: {
        defaultDurationDays: 30,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "content",
        targetRoas: 4.0,
        seasonalDates: [{ name: "Holiday Season Start", month: 11, day: 25 }],
      },
    },
    {
      name: "Spring Sale",
      slug: "spring-sale",
      description: "Seasonal clearance and new product promotion for spring.",
      category: "seasonal",
      config: {
        defaultDurationDays: 14,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "social",
        targetRoas: 3.5,
        seasonalDates: [{ name: "Spring Sale", month: 3, day: 20 }],
      },
    },
    {
      name: "New Product Launch",
      slug: "new-product-launch",
      description: "Template for launching a new product through affiliate channels.",
      category: "product_launch",
      config: {
        defaultDurationDays: 21,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "review",
        targetRoas: 2.0,
        adGroupPresets: [
          { name: "Review Sites", utmContent: "review" },
          { name: "Influencers", utmContent: "influencer" },
          { name: "Deal Sites", utmContent: "deal" },
        ],
      },
    },
    {
      name: "Evergreen Affiliate Program",
      slug: "evergreen-affiliate",
      description: "Always-on program for standard affiliate partnerships.",
      category: "evergreen",
      config: {
        defaultDurationDays: 365,
        suggestedUtmSource: "affiliate",
        suggestedUtmMedium: "link",
        targetRoas: 4.0,
      },
    },
  ];

  let seeded = 0;

  for (const template of defaults) {
    const existing = await getCampaignTemplateBySlug(db, template.slug!);
    if (!existing) {
      await createCampaignTemplate(db, template);
      seeded++;
    }
  }

  return seeded;
}
