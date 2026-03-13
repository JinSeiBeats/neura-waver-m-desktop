// @mw/shared-lib/actions — Product-agnostic server actions for the finder ecosystem
//
// These actions use dependency injection (DI) so they can be consumed by any
// finder app without coupling to a specific `@/db` or `@/lib/admin-auth`.
//
// Usage in a consuming repo:
//
//   // src/actions/consent-actions.ts
//   "use server";
//   import { createScriptAction as _create } from "@mw/shared-lib/actions/consent";
//   import { requireAdmin } from "@/lib/admin-auth";
//   import { insertScript, updateScript, deleteScript } from "@/db/queries/consent";
//   import { revalidatePath } from "next/cache";
//
//   const deps = { requireAdmin, queries: { insertScript, updateScript, deleteScript }, revalidatePath };
//   export const createScriptAction = (data) => _create(data, deps);

// -- Type exports --
export type {
  ActionResult,
  AdminChecker,
  AdminCheckerOrThrow,
  PermissionChecker,
  Revalidator,
  AuthGetter,
  SessionUser,
} from "./types";

// -- Consent --
export {
  createScriptAction,
  updateScriptAction,
  deleteScriptAction,
  scriptSchema,
} from "./consent-actions";

// -- Campaign --
export {
  createCampaignAction,
  updateCampaignAction,
  deleteCampaignAction,
  createAdGroupAction,
  importMetricsCsvAction,
  addMetricsManuallyAction,
  deleteMetricAction,
  campaignSchema,
  adGroupSchema,
} from "./campaign-actions";

// -- Cohort --
export {
  createCohortAction,
  updateCohortAction,
  deleteCohortAction,
  addUserToCohortAction,
  removeUserFromCohortAction,
  recomputeCohortAction,
  cohortSchema,
} from "./cohort-actions";

// -- Segment --
export {
  createSegmentAction,
  updateSegmentAction,
  deleteSegmentAction,
  recomputeSegmentAction,
  segmentSchema,
  segmentRuleSchema,
} from "./segment-actions";

// -- Lead scoring --
export {
  createRuleAction,
  updateRuleAction,
  deleteRuleAction,
  recomputeScoresAction,
  leadScoreRuleSchema,
} from "./lead-score-actions";

// -- Workflow --
export {
  createWorkflowAction,
  updateWorkflowAction,
  deleteWorkflowAction,
  toggleWorkflowAction,
  testWorkflowAction,
  workflowSchema,
} from "./workflow-actions";

// -- Ranking (SEO keywords + competitors) --
export {
  createKeywordAction,
  bulkCreateKeywordsAction,
  updateKeywordAction,
  deleteKeywordAction,
  createCompetitorAction,
  updateCompetitorAction,
  deleteCompetitorAction,
  keywordSchema,
  competitorSchema,
} from "./ranking-actions";

// -- User notes --
export {
  addUserNoteAction,
  deleteUserNoteAction,
  addNoteSchema,
  deleteNoteSchema,
} from "./user-notes-actions";

// -- User edit (profile, role, class assignment) --
export {
  updateUserProfileAction,
  updateUserRoleAction,
  assignUserClassAction,
  removeUserClassAction,
  updateProfileSchema,
  updateRoleSchema,
  classAssignmentSchema,
} from "./user-edit-actions";

// -- User class management --
export {
  getClassesAction,
  getClassWithPermissionsAction,
  createUserClassAction,
  updateUserClassAction,
  deleteUserClassAction,
  createClassSchema,
  updateClassSchema as userClassUpdateSchema,
  deleteClassSchema,
} from "./user-class-actions";
