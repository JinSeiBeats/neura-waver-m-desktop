// ---------------------------------------------------------------------------
// @mw/affiliate-actions
//
// Reusable affiliate partnership action factories for the Master Weaver
// ecosystem. All factories accept an ActionConfig with a DbAdapter and
// optional lifecycle hooks. No "use server", no Next.js imports, no @/ paths.
// ---------------------------------------------------------------------------

// Re-export all types
export type {
  ActionResult,
  ActionConfig,
  DbAdapter,
  PartnerQueries,
  ActivityLogQueries,
  OutreachQueries,
  TemplateQueries,
  SiteQueries,
  ProductQueries,
  NetworkQueries,
  CreatePartnerInput,
  ListPartnersOptions,
  ExportFilters,
  AffiliatePartner,
  ActivityLogEntry,
  OutreachRecord,
  EmailTemplate,
  SiteAssignment,
  AffiliateProduct,
  AffiliateNetwork,
  NetworkWithStats,
  NetworkClient,
  PartnerType,
  PartnerStatus,
  DataAccessMethod,
  OutreachResponseStatus,
  TemplateType,
  ProductApprovalStatus,
  PartnerApi,
} from './types.js';

export {
  PARTNER_TYPES,
  PARTNER_STATUSES,
  DATA_ACCESS_METHODS,
  OUTREACH_RESPONSE_STATUSES,
  TEMPLATE_TYPES,
  PRODUCT_APPROVAL_STATUSES,
  extractValidationError,
} from './types.js';

// Re-export all factories
export { createPartnershipActions } from './partnership-actions.js';
export type { PartnershipActions } from './partnership-actions.js';

export { createBulkActions } from './bulk-actions.js';
export type { BulkActions } from './bulk-actions.js';

export { createSiteAssignmentActions } from './site-actions.js';
export type { SiteAssignmentActions } from './site-actions.js';

export { createOutreachActions } from './outreach-actions.js';
export type { OutreachActions } from './outreach-actions.js';

export { createAffiliateProductActions } from './product-actions.js';
export type { AffiliateProductActions } from './product-actions.js';

export { createNetworkActions } from './network-actions.js';
export type { NetworkActions } from './network-actions.js';

export { createPublicActions } from './public-actions.js';
export type { PublicActions, PartnerApplicationData } from './public-actions.js';
