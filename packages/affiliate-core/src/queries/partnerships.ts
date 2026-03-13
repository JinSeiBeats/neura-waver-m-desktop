/**
 * Partnership / affiliate-partner query functions.
 *
 * Every function takes `db` as its first argument (DI pattern).
 */

import { eq, and, desc, sql, count, or, like, inArray, gte } from "drizzle-orm";

import {
  affiliatePartners,
  partnerEmailTemplates,
  partnerOutreach,
  partnerActivityLog,
} from "../schema/index.js";

import type {
  DrizzleDB,
  AffiliatePartner,
  NewAffiliatePartner,
  PartnerEmailTemplate,
  NewPartnerEmailTemplate,
  PartnerOutreach,
  NewPartnerOutreach,
  PartnerActivityLog,
  NewPartnerActivityLog,
  PartnerType,
  PartnerStatus,
  PartnerOutreachResponseStatus,
} from "../types.js";

// ==================== PARTNER QUERIES ====================

export interface GetPartnersOptions {
  page?: number;
  limit?: number;
  search?: string;
  type?: PartnerType;
  status?: PartnerStatus;
}

export async function getPartners(db: DrizzleDB, options: GetPartnersOptions = {}) {
  const { page = 1, limit = 20, search, type, status } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        like(affiliatePartners.name, pattern),
        like(affiliatePartners.company, pattern),
        like(affiliatePartners.email, pattern)
      )
    );
  }

  if (type) {
    conditions.push(eq(affiliatePartners.type, type));
  }

  if (status) {
    conditions.push(eq(affiliatePartners.status, status));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(affiliatePartners)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const partnerList = await db
    .select()
    .from(affiliatePartners)
    .where(whereClause)
    .orderBy(desc(affiliatePartners.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    partners: partnerList,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getPartnerById(db: DrizzleDB, id: number) {
  return db.query.affiliatePartners.findFirst({
    where: eq(affiliatePartners.id, id),
  });
}

export async function getPartnerByEmail(
  db: DrizzleDB,
  email: string
): Promise<AffiliatePartner | undefined> {
  const result = await db
    .select()
    .from(affiliatePartners)
    .where(eq(affiliatePartners.email, email))
    .limit(1);
  return result[0];
}

export async function createPartner(
  db: DrizzleDB,
  data: NewAffiliatePartner
): Promise<AffiliatePartner> {
  const result = await db.insert(affiliatePartners).values(data).returning();
  return result[0];
}

export async function updatePartner(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewAffiliatePartner, "id" | "createdAt">>
): Promise<AffiliatePartner | null> {
  const result = await db
    .update(affiliatePartners)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(affiliatePartners.id, id))
    .returning();

  return result[0] || null;
}

export async function deletePartner(db: DrizzleDB, id: number): Promise<boolean> {
  await db.delete(affiliatePartners).where(eq(affiliatePartners.id, id));
  return true;
}

export async function getPartnersByStatus(
  db: DrizzleDB
): Promise<{ status: string; count: number }[]> {
  const result = await db
    .select({
      status: affiliatePartners.status,
      count: count(),
    })
    .from(affiliatePartners)
    .groupBy(affiliatePartners.status);

  return result.map((row) => ({
    status: row.status,
    count: Number(row.count),
  }));
}

// ==================== TEMPLATE QUERIES ====================

export interface GetEmailTemplatesOptions {
  page?: number;
  limit?: number;
  type?: PartnerEmailTemplate["type"];
  locale?: PartnerEmailTemplate["locale"];
}

export async function getEmailTemplates(
  db: DrizzleDB,
  options: GetEmailTemplatesOptions = {}
) {
  const { page = 1, limit = 20, type, locale } = options;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (type) {
    conditions.push(eq(partnerEmailTemplates.type, type));
  }

  if (locale) {
    conditions.push(eq(partnerEmailTemplates.locale, locale));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countResult = await db
    .select({ count: count() })
    .from(partnerEmailTemplates)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const templateList = await db
    .select()
    .from(partnerEmailTemplates)
    .where(whereClause)
    .orderBy(desc(partnerEmailTemplates.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    templates: templateList,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getEmailTemplateById(
  db: DrizzleDB,
  id: number
): Promise<PartnerEmailTemplate | undefined> {
  return db.query.partnerEmailTemplates.findFirst({
    where: eq(partnerEmailTemplates.id, id),
  });
}

export async function getActiveTemplates(
  db: DrizzleDB,
  locale?: PartnerEmailTemplate["locale"]
): Promise<PartnerEmailTemplate[]> {
  const conditions = [eq(partnerEmailTemplates.isActive, true)];

  if (locale) {
    conditions.push(eq(partnerEmailTemplates.locale, locale));
  }

  return db.query.partnerEmailTemplates.findMany({
    where: and(...conditions),
    orderBy: [desc(partnerEmailTemplates.createdAt)],
  });
}

export async function createEmailTemplate(
  db: DrizzleDB,
  data: NewPartnerEmailTemplate
): Promise<PartnerEmailTemplate> {
  const result = await db.insert(partnerEmailTemplates).values(data).returning();
  return result[0];
}

export async function updateEmailTemplate(
  db: DrizzleDB,
  id: number,
  data: Partial<Omit<NewPartnerEmailTemplate, "id" | "createdAt">>
): Promise<PartnerEmailTemplate | null> {
  const result = await db
    .update(partnerEmailTemplates)
    .set({
      ...data,
      updatedAt: sql`(unixepoch())`,
    })
    .where(eq(partnerEmailTemplates.id, id))
    .returning();

  return result[0] || null;
}

export async function deleteEmailTemplate(db: DrizzleDB, id: number): Promise<boolean> {
  await db.delete(partnerEmailTemplates).where(eq(partnerEmailTemplates.id, id));
  return true;
}

export async function toggleEmailTemplateActive(
  db: DrizzleDB,
  id: number
): Promise<PartnerEmailTemplate | null> {
  const template = await getEmailTemplateById(db, id);
  if (!template) return null;

  return updateEmailTemplate(db, id, { isActive: !template.isActive });
}

// ==================== OUTREACH QUERIES ====================

export interface GetOutreachOptions {
  page?: number;
  limit?: number;
}

export async function getOutreachByPartner(
  db: DrizzleDB,
  partnerId: number,
  options: GetOutreachOptions = {}
) {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const whereClause = eq(partnerOutreach.partnerId, partnerId);

  const countResult = await db
    .select({ count: count() })
    .from(partnerOutreach)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const outreachList = await db
    .select({
      outreach: partnerOutreach,
      templateName: partnerEmailTemplates.name,
    })
    .from(partnerOutreach)
    .leftJoin(
      partnerEmailTemplates,
      eq(partnerOutreach.templateId, partnerEmailTemplates.id)
    )
    .where(whereClause)
    .orderBy(desc(partnerOutreach.sentAt))
    .limit(limit)
    .offset(offset);

  return {
    outreach: outreachList,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createOutreach(
  db: DrizzleDB,
  data: NewPartnerOutreach
): Promise<PartnerOutreach> {
  const result = await db.insert(partnerOutreach).values(data).returning();
  return result[0];
}

export async function updateOutreachResponse(
  db: DrizzleDB,
  id: number,
  responseStatus: PartnerOutreachResponseStatus,
  responseNotes?: string
): Promise<PartnerOutreach | null> {
  const result = await db
    .update(partnerOutreach)
    .set({
      responseStatus,
      responseNotes: responseNotes ?? null,
      respondedAt: sql`(unixepoch())`,
    })
    .where(eq(partnerOutreach.id, id))
    .returning();

  return result[0] || null;
}

// ==================== ACTIVITY LOG QUERIES ====================

export interface GetActivityLogOptions {
  page?: number;
  limit?: number;
}

export async function getPartnerActivityLog(
  db: DrizzleDB,
  partnerId: number,
  options: GetActivityLogOptions = {}
) {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const whereClause = eq(partnerActivityLog.partnerId, partnerId);

  const countResult = await db
    .select({ count: count() })
    .from(partnerActivityLog)
    .where(whereClause);
  const total = Number(countResult[0]?.count ?? 0);

  const logEntries = await db
    .select({
      log: partnerActivityLog,
    })
    .from(partnerActivityLog)
    .where(whereClause)
    .orderBy(desc(partnerActivityLog.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    entries: logEntries,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createActivityLogEntry(
  db: DrizzleDB,
  data: NewPartnerActivityLog
): Promise<PartnerActivityLog> {
  const result = await db.insert(partnerActivityLog).values(data).returning();
  return result[0];
}

// ==================== RECENT APPLICATIONS ====================

export async function getRecentPartnerApplications(
  db: DrizzleDB,
  limit = 5
) {
  return db
    .select()
    .from(affiliatePartners)
    .where(
      and(
        eq(affiliatePartners.status, "lead"),
        sql`${affiliatePartners.tags} LIKE '%"public_application"%'`
      )
    )
    .orderBy(desc(affiliatePartners.createdAt))
    .limit(limit);
}

// ==================== DASHBOARD STATS ====================

export async function getPartnershipDashboardStats(db: DrizzleDB): Promise<{
  totalPartners: number;
  activePartners: number;
  pendingOutreach: number;
  emailsSentThisMonth: number;
  partnersByType: { type: string; count: number }[];
  partnersByStatus: { status: string; count: number }[];
}> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalResult,
    activeResult,
    pendingResult,
    emailsThisMonthResult,
    byTypeResult,
    byStatusResult,
  ] = await Promise.all([
    db.select({ count: count() }).from(affiliatePartners),
    db
      .select({ count: count() })
      .from(affiliatePartners)
      .where(eq(affiliatePartners.status, "active")),
    db
      .select({ count: count() })
      .from(affiliatePartners)
      .where(inArray(affiliatePartners.status, ["lead", "contacted"])),
    db
      .select({ count: count() })
      .from(partnerOutreach)
      .where(gte(partnerOutreach.sentAt, monthStart)),
    db
      .select({
        type: affiliatePartners.type,
        count: count(),
      })
      .from(affiliatePartners)
      .groupBy(affiliatePartners.type),
    db
      .select({
        status: affiliatePartners.status,
        count: count(),
      })
      .from(affiliatePartners)
      .groupBy(affiliatePartners.status),
  ]);

  return {
    totalPartners: Number(totalResult[0]?.count ?? 0),
    activePartners: Number(activeResult[0]?.count ?? 0),
    pendingOutreach: Number(pendingResult[0]?.count ?? 0),
    emailsSentThisMonth: Number(emailsThisMonthResult[0]?.count ?? 0),
    partnersByType: byTypeResult.map((row) => ({
      type: row.type,
      count: Number(row.count),
    })),
    partnersByStatus: byStatusResult.map((row) => ({
      status: row.status,
      count: Number(row.count),
    })),
  };
}
