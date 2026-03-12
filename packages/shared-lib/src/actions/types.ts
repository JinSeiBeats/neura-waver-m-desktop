/**
 * Shared types for extracted server actions.
 *
 * Actions in @mw/shared-lib use dependency injection so they stay decoupled
 * from any single app's `@/db` or `@/lib/admin-auth`.  Each app provides
 * thin wrappers that call these functions with the correct deps.
 */

// ---------------------------------------------------------------------------
// Generic action result
// ---------------------------------------------------------------------------

export type ActionResult<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
};

// ---------------------------------------------------------------------------
// Auth / permission checkers (injected by each app)
// ---------------------------------------------------------------------------

/**
 * Returns `{ error?: string; user?: { id: string } }`.
 * If `error` is truthy the caller lacks the required role.
 */
export type AdminChecker = () => Promise<{
  error?: string;
  user?: { id: string };
}>;

/**
 * Same as AdminChecker but guaranteed to throw on failure (no error field).
 * Returns the authenticated user.
 */
export type AdminCheckerOrThrow = () => Promise<{ id: string }>;

/**
 * Permission-gated checker.  The key is app-specific (e.g. "marketing.design").
 */
export type PermissionChecker = (
  permissionKey: string,
) => Promise<{ error?: string; user?: { id: string } }>;

// ---------------------------------------------------------------------------
// Path revalidator (wraps next/cache revalidatePath)
// ---------------------------------------------------------------------------

export type Revalidator = (path: string, type?: "page" | "layout") => void;

// ---------------------------------------------------------------------------
// Query-function signatures consumed by shared actions
// ---------------------------------------------------------------------------

// -- Consent scripts --
export interface ConsentScriptData {
  name: string;
  slug: string;
  description: string | null;
  category: string;
  scriptSrc: string | null;
  scriptInline: string | null;
  scriptAttributes: Record<string, string> | null;
  loadStrategy: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ConsentQueries {
  insertScript: (data: ConsentScriptData) => Promise<unknown>;
  updateScript: (id: number, data: ConsentScriptData) => Promise<unknown>;
  deleteScript: (id: number) => Promise<void>;
}

// -- Campaign --
export interface CampaignData {
  name: string;
  slug: string;
  platform: string;
  status: string;
  budgetCents?: number;
  dailyBudgetCents?: number;
  currency: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  externalCampaignId?: string;
  externalAccountId?: string;
  startDate?: Date;
  endDate?: Date;
  notes?: string;
  createdBy: string;
}

export interface CampaignMetricRow {
  campaignId: number;
  date: string;
  impressions: number;
  clicks: number;
  spendCents: number;
  conversions: number;
  conversionValueCents: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
  dataSource: string;
}

export interface CampaignQueries {
  createCampaign: (data: CampaignData) => Promise<{ id: number }>;
  updateCampaign: (id: number, data: Partial<CampaignData>) => Promise<unknown>;
  deleteCampaign: (id: number) => Promise<void>;
  createAdGroup: (campaignId: number, data: Record<string, unknown>) => Promise<{ id: number }>;
  insertCampaignMetrics: (metrics: CampaignMetricRow[]) => Promise<number>;
  deleteCampaignMetric: (id: number) => Promise<void>;
}

// -- Cohort --
export interface CohortData {
  name: string;
  slug: string;
  description?: string;
  cohortType: string;
  criteria?: Record<string, unknown>;
  isActive?: boolean;
}

export interface CohortQueries {
  createCohort: (data: CohortData) => Promise<{ id: number }>;
  updateCohort: (id: number, data: Partial<CohortData>) => Promise<unknown>;
  deleteCohort: (id: number) => Promise<void>;
  addUserToCohort: (userId: string, cohortId: number) => Promise<void>;
  removeUserFromCohort: (userId: string, cohortId: number) => Promise<void>;
  recomputeCohortMembership: (id: number) => Promise<number>;
}

// -- Funnel --
export interface FunnelStep {
  name: string;
  matchType: string;
  matchValue: string;
  matchOperator?: string;
}

export interface FunnelData {
  name: string;
  slug: string;
  description?: string;
  createdBy: string;
  steps: FunnelStep[];
  isActive?: boolean;
}

export interface FunnelQueries {
  createFunnel: (data: FunnelData) => { id: number };
  updateFunnel: (id: number, data: Partial<FunnelData>) => unknown;
  deleteFunnel: (id: number) => Promise<void>;
}

// -- Segment --
export interface SegmentRule {
  field: string;
  operator: string;
  value: unknown;
}

export interface SegmentData {
  name: string;
  slug: string;
  description: string | null;
  criteria: { rules: SegmentRule[]; operator: "and" | "or" };
  isActive: boolean;
}

export interface SegmentQueries {
  createSegment: (data: SegmentData) => Promise<unknown>;
  updateSegment: (id: number, data: SegmentData) => Promise<unknown>;
  deleteSegment: (id: number) => Promise<void>;
  recomputeSegmentCount: (id: number) => Promise<number>;
}

// -- Lead-score rules --
export interface LeadScoreRuleData {
  name: string;
  description: string | null;
  triggerType: string;
  triggerValue: string | null;
  triggerOperator: string;
  pointsValue: number;
  maxPerUser: number | null;
  maxPerDay: number | null;
  isActive: boolean;
}

export interface LeadScoreQueries {
  createRule: (data: LeadScoreRuleData) => Promise<unknown>;
  updateRule: (id: number, data: LeadScoreRuleData) => Promise<unknown>;
  deleteRule: (id: number) => Promise<void>;
  recomputeAllScores: () => Promise<void>;
}

// -- Workflow --
export interface WorkflowData {
  name: string;
  slug: string;
  description: string | null;
  triggerType: string;
  triggerConfig: Record<string, unknown> | null;
  actionType: string;
  actionConfig: Record<string, unknown> | null;
  isActive: boolean;
  createdBy: string;
}

export interface WorkflowQueries {
  createWorkflow: (data: WorkflowData) => Promise<unknown>;
  updateWorkflow: (id: number, data: Partial<WorkflowData>) => Promise<unknown>;
  deleteWorkflow: (id: number) => Promise<void>;
  toggleWorkflowActive: (id: number) => Promise<unknown>;
  testWorkflow: (id: number, testUserId: string) => Promise<unknown>;
}

// -- Ranking (SEO keywords + competitors) --
export interface KeywordData {
  keyword: string;
  locale: string;
  targetUrl?: string;
  searchEngine: string;
  isActive: boolean;
  tags: string[];
  notes?: string;
}

export interface CompetitorData {
  domain: string;
  name?: string;
  notes?: string;
  isActive: boolean;
}

export interface RankingQueries {
  createKeyword: (data: KeywordData) => Promise<{ id: number }>;
  updateKeyword: (id: number, data: KeywordData) => Promise<unknown>;
  deleteKeyword: (id: number) => Promise<void>;
  bulkCreateKeywords: (data: KeywordData[]) => Promise<{ length: number }>;
  createCompetitor: (data: CompetitorData) => Promise<{ id: number }>;
  updateCompetitor: (id: number, data: CompetitorData) => Promise<unknown>;
  deleteCompetitor: (id: number) => Promise<void>;
}

// -- Notifications --
export interface NotificationQueries {
  markNotificationAsRead: (id: number, userId: string) => Promise<void>;
  markAllNotificationsAsRead: (userId: string) => Promise<void>;
}

// -- User notes --
export interface UserNoteQueries {
  addNote: (userId: string, authorId: string, content: string) => Promise<void>;
  deleteNote: (noteId: number) => Promise<void>;
  logAudit: (actorId: string, targetId: string | null, action: string, meta: Record<string, unknown>) => Promise<void>;
}

// -- User edit (profile, role, class) --
export interface UserEditQueries {
  updateUserProfile: (userId: string, data: Record<string, unknown>) => Promise<void>;
  updateUserRole: (userId: string, role: string) => Promise<void>;
  assignClass: (userId: string, classId: number, assignedBy: string) => Promise<unknown>;
  removeClass: (userId: string, classId: number) => Promise<void>;
  logAudit: (actorId: string, targetId: string | null, action: string, meta: Record<string, unknown>) => Promise<void>;
}

// -- User class management --
export interface UserClassData {
  name: string;
  slug: string;
  description?: string;
  color?: string;
}

export interface UserClassQueries {
  getAllClasses: () => Promise<unknown[]>;
  getClassById: (id: number) => Promise<{ id: number; name: string; isSystem?: boolean } | null>;
  createClass: (data: UserClassData) => Promise<{ id: number } | null>;
  updateClass: (id: number, data: Partial<UserClassData>) => Promise<void>;
  deleteClass: (id: number) => Promise<void>;
  getClassPermissions: (classId: number) => Promise<unknown>;
  setClassPermissions: (classId: number, permissions: string[]) => Promise<void>;
  logAudit: (actorId: string, targetId: string | null, action: string, meta: Record<string, unknown>) => Promise<void>;
}

// -- Auth session --
export interface SessionUser {
  id: string;
  role?: string;
  hasAdminAccess?: boolean;
}

export type AuthGetter = () => Promise<{ user?: SessionUser | null } | null>;
