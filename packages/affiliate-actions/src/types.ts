import type { z } from 'zod';

// ---------------------------------------------------------------------------
// Generic result type returned by every action
// ---------------------------------------------------------------------------

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ---------------------------------------------------------------------------
// Database adapter — thin abstraction over drizzle-orm
// ---------------------------------------------------------------------------

/**
 * Consumers provide a `DbAdapter` that maps to their concrete drizzle tables.
 * Every query function receives only the data it needs, so the adapter is the
 * single integration seam between this package and the host app's database.
 */
export interface DbAdapter {
  partners: PartnerQueries;
  activityLog: ActivityLogQueries;
  outreach: OutreachQueries;
  templates: TemplateQueries;
  sites: SiteQueries;
  products: ProductQueries;
  networks: NetworkQueries;
}

// ---------------------------------------------------------------------------
// Partner domain types
// ---------------------------------------------------------------------------

export const PARTNER_TYPES = [
  'shop',
  'influencer',
  'blogger',
  'review_site',
  'affiliate',
  'other',
] as const;
export type PartnerType = (typeof PARTNER_TYPES)[number];

export const PARTNER_STATUSES = [
  'lead',
  'contacted',
  'negotiating',
  'signed_up',
  'active',
  'api_connected',
  'inactive',
] as const;
export type PartnerStatus = (typeof PARTNER_STATUSES)[number];

export const DATA_ACCESS_METHODS = [
  'api_rest',
  'api_graphql',
  'csv_feed',
  'xml_feed',
  'html_scrape',
  'manual',
  'none',
] as const;
export type DataAccessMethod = (typeof DATA_ACCESS_METHODS)[number];

export const OUTREACH_RESPONSE_STATUSES = [
  'sent',
  'opened',
  'replied',
  'converted',
  'bounced',
  'no_response',
] as const;
export type OutreachResponseStatus = (typeof OUTREACH_RESPONSE_STATUSES)[number];

export const TEMPLATE_TYPES = [
  'initial_outreach',
  'follow_up',
  'welcome',
  'partnership_terms',
  're_engagement',
  'api_request',
  'api_proposal',
  'custom',
] as const;
export type TemplateType = (typeof TEMPLATE_TYPES)[number];

export const PRODUCT_APPROVAL_STATUSES = [
  'pending',
  'approved',
  'rejected',
] as const;
export type ProductApprovalStatus = (typeof PRODUCT_APPROVAL_STATUSES)[number];

export interface PartnerApi {
  type: string;
  label: string;
  url: string;
}

export interface AffiliatePartner {
  id: number;
  name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  websiteUrl?: string | null;
  type: PartnerType;
  status: PartnerStatus;
  shopSourceId?: number | null;
  apis?: PartnerApi[] | null;
  notes?: string | null;
  dataAccessMethod?: DataAccessMethod | null;
  dataAccessNotes?: string | null;
  tags?: string[] | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface ActivityLogEntry {
  id: number;
  partnerId: number;
  activityType: string;
  description: string;
  metadata?: Record<string, unknown> | null;
  performedById?: string | null;
  createdAt?: Date | string | null;
}

export interface OutreachRecord {
  id: number;
  partnerId: number;
  templateId?: number | null;
  subject: string;
  bodyHtml: string;
  sendMethod: 'smtp' | 'manual_copy';
  sentById?: string | null;
  responseStatus?: OutreachResponseStatus | null;
  responseNotes?: string | null;
  createdAt?: Date | string | null;
}

export interface EmailTemplate {
  id: number;
  name: string;
  slug: string;
  type: TemplateType;
  subject: string;
  bodyHtml: string;
  bodyText?: string | null;
  locale: string;
  isActive: boolean;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface SiteAssignment {
  id: number;
  partnerId: number;
  siteKey: string;
  isActive: boolean;
  commissionRate?: string | null;
  customAffiliateTag?: string | null;
  minOrderValue?: number | null;
  notes?: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface AffiliateProduct {
  id: number;
  networkId?: number | null;
  partnerId?: number | null;
  externalProductId?: string | null;
  productName: string;
  productUrl: string;
  affiliateUrl: string;
  imageUrl?: string | null;
  price?: number | null;
  currency?: string | null;
  category?: string | null;
  brand?: string | null;
  availability?: string | null;
  siteKey?: string | null;
  isActive: boolean;
  autoSyncEnabled: boolean;
  approvalStatus: ProductApprovalStatus;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface AffiliateNetwork {
  id: number;
  name: string;
  slug: string;
  apiKey: string;
  apiSecret?: string | null;
  publisherId?: string | null;
  accountId?: string | null;
  isActive: boolean;
  lastSyncedAt?: Date | string | null;
  syncFailedAt?: Date | string | null;
  lastError?: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface NetworkWithStats extends AffiliateNetwork {
  productCount: number;
  activeProductCount: number;
}

// ---------------------------------------------------------------------------
// Query interfaces — implemented by consumers against their concrete tables
// ---------------------------------------------------------------------------

export interface PartnerQueries {
  create(data: Omit<CreatePartnerInput, 'id'>): Promise<AffiliatePartner>;
  update(id: number, data: Partial<AffiliatePartner>): Promise<AffiliatePartner | undefined>;
  delete(id: number): Promise<void>;
  getById(id: number): Promise<AffiliatePartner | undefined>;
  getByEmail(email: string): Promise<AffiliatePartner | undefined>;
  list(options?: ListPartnersOptions): Promise<{ partners: AffiliatePartner[]; total: number }>;
  bulkUpdateStatus(ids: number[], status: PartnerStatus): Promise<{ id: number; status: PartnerStatus }[]>;
  bulkSelect(ids: number[]): Promise<Pick<AffiliatePartner, 'id' | 'status'>[]>;
  selectAll(options?: ExportFilters): Promise<AffiliatePartner[]>;
}

export interface CreatePartnerInput {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  websiteUrl?: string;
  type: PartnerType;
  status?: PartnerStatus;
  shopSourceId?: number;
  apis?: PartnerApi[];
  notes?: string;
  dataAccessMethod?: DataAccessMethod;
  dataAccessNotes?: string;
  tags?: string[];
}

export interface ListPartnersOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: PartnerStatus;
  type?: PartnerType;
}

export interface ExportFilters {
  partnerIds?: number[];
  status?: string;
  type?: string;
  dataAccessMethod?: string;
}

export interface ActivityLogQueries {
  create(entry: {
    partnerId: number;
    activityType: string;
    description: string;
    metadata?: Record<string, unknown>;
    performedById?: string | null;
  }): Promise<ActivityLogEntry>;
}

export interface OutreachQueries {
  create(data: {
    partnerId: number;
    templateId?: number;
    subject: string;
    bodyHtml: string;
    sendMethod: 'smtp' | 'manual_copy';
    sentById?: string;
  }): Promise<OutreachRecord>;
  updateResponse(
    outreachId: number,
    responseStatus: OutreachResponseStatus,
    responseNotes?: string,
  ): Promise<OutreachRecord | undefined>;
}

export interface TemplateQueries {
  create(data: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<EmailTemplate>;
  update(id: number, data: Partial<EmailTemplate>): Promise<EmailTemplate | undefined>;
  delete(id: number): Promise<void>;
  toggleActive(id: number): Promise<EmailTemplate | undefined>;
}

export interface SiteQueries {
  create(data: {
    partnerId: number;
    siteKey: string;
    isActive?: boolean;
    commissionRate?: string;
    customAffiliateTag?: string;
    minOrderValue?: number;
    notes?: string;
  }): Promise<SiteAssignment>;
  update(id: number, data: Partial<SiteAssignment>): Promise<SiteAssignment | undefined>;
  delete(id: number): Promise<void>;
  toggleActive(partnerId: number, siteKey: string): Promise<SiteAssignment | undefined>;
  assignAll(partnerId: number, defaults?: { commissionRate?: string; customAffiliateTag?: string }): Promise<SiteAssignment[]>;
  getAssignment(partnerId: number, siteKey: string): Promise<SiteAssignment | undefined>;
  getForPartner(partnerId: number): Promise<SiteAssignment[]>;
  getActivePartnersForSite(siteKey: string): Promise<AffiliatePartner[]>;
}

export interface ProductQueries {
  getById(id: number): Promise<AffiliateProduct | undefined>;
  update(id: number, data: Partial<AffiliateProduct>): Promise<AffiliateProduct | undefined>;
  delete(id: number): Promise<void>;
  bulkApprove(ids: number[]): Promise<{ count: number }>;
  bulkReject(ids: number[]): Promise<{ count: number }>;
  bulkInsert(products: Omit<AffiliateProduct, 'id' | 'createdAt' | 'updatedAt' | 'approvalStatus' | 'isActive'>[]): Promise<{ count: number }>;
  toggleAutoSync(id: number): Promise<AffiliateProduct | undefined>;
  getPending(options?: { page?: number; limit?: number; siteKey?: string }): Promise<{ products: AffiliateProduct[]; total: number }>;
  getCountBySite(): Promise<Record<string, number>>;
}

export interface NetworkQueries {
  create(data: Omit<AffiliateNetwork, 'id' | 'createdAt' | 'updatedAt' | 'lastSyncedAt' | 'syncFailedAt' | 'lastError'>): Promise<AffiliateNetwork>;
  update(id: number, data: Partial<AffiliateNetwork>): Promise<AffiliateNetwork | undefined>;
  delete(id: number): Promise<void>;
  getById(id: number): Promise<AffiliateNetwork | undefined>;
  toggleActive(id: number): Promise<AffiliateNetwork | undefined>;
  updateSyncStatus(id: number, data: { lastSyncedAt?: Date; syncFailedAt?: Date | null; lastError?: string | null }): Promise<AffiliateNetwork | undefined>;
  listWithStats(): Promise<NetworkWithStats[]>;
}

// ---------------------------------------------------------------------------
// Factory configuration
// ---------------------------------------------------------------------------

export interface ActionConfig {
  /** Database adapter with query implementations */
  db: DbAdapter;

  /** Site keys available in this ecosystem (e.g. ['filament', 'resin', 'machine']) */
  siteKeys: string[];

  /** Supported locales for templates */
  locales?: string[];

  /** Optional mailer function — if not provided, SMTP sends will fail gracefully */
  mailer?: (options: { to: string; subject: string; html: string; text?: string }) => Promise<boolean>;

  /** Optional encryption functions for network API credentials */
  crypto?: {
    encrypt: (plaintext: string) => string;
    decrypt: (ciphertext: string) => string;
  };

  /** Optional network client factory for test/sync operations */
  networkClientFactory?: (config: {
    slug: string;
    apiKey: string;
    apiSecret?: string | null;
    publisherId?: string | null;
    accountId?: string | null;
  }) => NetworkClient | undefined;

  // --- Lifecycle hooks ---

  /** Called after a new partner is created */
  onPartnerCreated?: (partner: AffiliatePartner, userId?: string) => Promise<void>;

  /** Called after a partner's status changes */
  onPartnerStatusChanged?: (partner: AffiliatePartner, oldStatus: string, newStatus: string, userId?: string) => Promise<void>;

  /** Called after an outreach email is sent */
  onOutreachSent?: (outreach: OutreachRecord, partner: AffiliatePartner, userId?: string) => Promise<void>;

  /** Called after a positive outreach response is received */
  onPositiveResponse?: (outreachId: number, responseStatus: OutreachResponseStatus, userId?: string) => Promise<void>;

  /** Called after a public partner application is submitted */
  onApplicationSubmitted?: (partner: AffiliatePartner) => Promise<void>;
}

export interface NetworkClient {
  testConnection(): Promise<ActionResult>;
  syncProducts?(): Promise<{ imported: number; updated: number; errors: string[] }>;
}

// ---------------------------------------------------------------------------
// Helper — extract validation error from Zod result
// ---------------------------------------------------------------------------

export function extractValidationError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Validation error';
}
