// ============================================================
// @mw/affiliate-ui — barrel exports
// ============================================================

// Types
export type {
  Partner,
  PartnerWithShopSource,
  ApiEntry,
  DashboardStats,
  DashboardAction,
  PartnershipTab,
  FilterOption,
  SiteAssignment,
  OutreachEntry,
  ActivityLogEntry,
  EmailTemplate,
  AffiliateProgram,
  DirectoryFilters,
  Paginated,
  SiteDefinition,
  PartnerFormTranslations,
  OutreachTranslations,
  PartnerDetailTranslations,
} from "./types";

// Utilities
export {
  cn,
  formatRelativeTime,
  formatDateTime,
  formatDate,
  formatCurrency,
  sanitizeHtmlPreview,
  STATUS_BADGE_COLORS,
  TYPE_BADGE_COLORS,
  RESPONSE_BADGE_COLORS,
  PIPELINE_STAGE_COLORS,
  PIPELINE_DETAIL_COLORS,
} from "./utils";

// Components
export { PartnershipsDashboard } from "./dashboard";
export type { PartnershipsDashboardProps } from "./dashboard";

export { PipelineView } from "./pipeline";
export type { PipelineViewProps } from "./pipeline";

export { PartnerListClient } from "./partner-list";
export type { PartnerListClientProps } from "./partner-list";

export { PartnerForm } from "./partner-form";
export type { PartnerFormProps, PartnerFormData } from "./partner-form";

export { PartnerDetail } from "./partner-detail";
export type { PartnerDetailProps } from "./partner-detail";

export { OutreachComposer } from "./outreach";
export type { OutreachComposerProps, OutreachSendData } from "./outreach";

export { BulkActions } from "./bulk-actions";
export type { BulkActionsProps } from "./bulk-actions";

export { DirectoryList } from "./directory";
export type { DirectoryListProps, DirectoryLabels } from "./directory";

export { PromotionCalendar } from "./promotion-calendar";
export type { PromotionCalendarProps, CalendarPromotion } from "./promotion-calendar";

export { CampaignTemplateList } from "./campaign-templates";
export type { CampaignTemplateListProps, CampaignTemplateItem, TemplateConfig } from "./campaign-templates";

export { AlertList } from "./alert-list";
export type { AlertListProps, AlertItem } from "./alert-list";
