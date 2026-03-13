// ============================================================
// @mw/affiliate-ui — Shared type definitions
// All data shapes that components expect via props.
// No server imports, no DB schema refs — pure TypeScript types.
// ============================================================

/** Core partner record passed to most components. */
export interface Partner {
  id: number;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  websiteUrl: string | null;
  type: string;
  status: string;
  globalEnabled: boolean;
  notes: string | null;
  tags: string[];
  shopSourceId: number | null;
  dataAccessMethod: string | null;
  dataAccessNotes: string | null;
  apis: ApiEntry[] | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** Partner with optional joined shop source. */
export interface PartnerWithShopSource extends Partner {
  shopSource?: { id: number; name: string } | null;
}

/** API endpoint configured on a partner. */
export interface ApiEntry {
  type: string;
  label: string;
  url: string;
}

/** Stats shown in the dashboard KPI cards. */
export interface DashboardStats {
  totalPartners: number;
  activePartners: number;
  pendingProducts: number;
  activeNetworks: number;
}

/** A quick-action button in the dashboard. */
export interface DashboardAction {
  label: string;
  icon?: "plus" | "globe" | "book";
  variant?: "primary" | "secondary";
  onClick: () => void;
}

/** A tab definition for the partnership sub-navigation. */
export interface PartnershipTab {
  label: string;
  href: string;
  isActive: boolean;
}

/** Filter option used in dropdowns (type, status, data access, etc.). */
export interface FilterOption<T extends string = string> {
  value: T;
  label: string;
}

/** Site assignment record (e.g. filament, resin, machine). */
export interface SiteAssignment {
  id: number;
  partnerId: number;
  siteKey: string;
  isActive: boolean;
  commissionRate: string | null;
  customAffiliateTag: string | null;
  minOrderValue: number | null;
  notes: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** A single outreach entry (email sent to a partner). */
export interface OutreachEntry {
  outreach: {
    id: number;
    partnerId: number;
    templateId: number | null;
    subject: string;
    bodyHtml: string;
    sendMethod: string;
    responseStatus: string;
    sentById: string | null;
    sentAt: Date | string;
    respondedAt: Date | string | null;
    responseNotes: string | null;
    createdAt: Date | string;
  };
  templateName: string | null;
  sentByName: string | null;
}

/** An activity log entry. */
export interface ActivityLogEntry {
  log: {
    id: number;
    partnerId: number;
    activityType: string;
    description: string;
    metadata: Record<string, unknown> | null;
    performedById: string | null;
    createdAt: Date | string;
  };
  performedByName: string | null;
}

/** Email template used by OutreachComposer. */
export interface EmailTemplate {
  id: number;
  name: string;
  type: string;
  subject: string;
  bodyHtml: string;
}

/** Affiliate program entry from a directory data source. */
export interface AffiliateProgram {
  name: string;
  company?: string | null;
  websiteUrl: string;
  affiliateSignupUrl?: string | null;
  network?: string | null;
  commission: string;
  cookieDuration?: string | null;
  region: string;
  tier: string;
  qualificationNotes?: string | null;
  notes?: string | null;
  contactEmail?: string | null;
  minimumPayout?: string | null;
}

/** Filter state for the directory listing. */
export interface DirectoryFilters {
  tier?: string;
  region?: string;
  network?: string;
  search?: string;
}

/** Paginated result wrapper. */
export interface Paginated<T> {
  entries: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Site definition used in PartnerDetail (consumer provides these). */
export interface SiteDefinition {
  key: string;
  label: string;
  color: string;
}

// ============================================================
// Translations interfaces — consumers pass localized strings
// ============================================================

export interface PartnerFormTranslations {
  create: string;
  update: string;
  cancel: string;
  name: string;
  namePlaceholder: string;
  company: string;
  companyPlaceholder: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  websiteUrl: string;
  websiteUrlPlaceholder: string;
  type: string;
  status: string;
  shopSource: string;
  shopSourceNone: string;
  notes: string;
  notesPlaceholder: string;
  dataAccessMethod: string;
  dataAccessNotes: string;
  dataAccessNotesPlaceholder: string;
  success: string;
  error: string;
  types: Record<string, string>;
  statuses: Record<string, string>;
}

export interface OutreachTranslations {
  title: string;
  selectTemplate: string;
  noTemplate: string;
  subject: string;
  subjectPlaceholder: string;
  body: string;
  bodyPlaceholder: string;
  preview: string;
  sendSmtp: string;
  copyClipboard: string;
  sending: string;
  sent: string;
  copied: string;
  sendError: string;
  variables: string;
  variablesHint: string;
}

export interface PartnerDetailTranslations {
  contactInfo: string;
  partnerInfo: string;
  linkedShop: string;
  notes: string;
  noNotes: string;
  sendEmail: string;
  edit: string;
  back: string;
  formEmail: string;
  formPhone: string;
  formWebsite: string;
  formType: string;
  formStatus: string;
  formNotes: string;
  formNotesPlaceholder: string;
  types: Record<string, string>;
  pipeline: Record<string, string>;
  outreach: OutreachTranslations;
  outreachHistory: {
    title: string;
    noOutreach: string;
    sentVia: string;
    smtp: string;
    manual: string;
    response: string;
    updateResponse: string;
    responseStatuses: Record<string, string>;
  };
  activity: {
    title: string;
    noActivity: string;
    types: Record<string, string>;
    addNote: string;
    notePlaceholder: string;
    save: string;
  };
  apis: {
    title: string;
    noApis: string;
    addApi: string;
    label: string;
    labelPlaceholder: string;
    url: string;
    urlPlaceholder: string;
    type: string;
    save: string;
    remove: string;
    types: Record<string, string>;
  };
  siteAssignments: {
    title: string;
    description: string;
    assignToAll: string;
    active: string;
    inactive: string;
    save: string;
    saved: string;
    commissionRate: string;
    affiliateTag: string;
    minOrderValue: string;
    notes: string;
  };
}
