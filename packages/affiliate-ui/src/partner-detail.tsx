"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  Globe,
  Building,
  FileText,
  Clock,
  User,
  Send,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plug,
  Plus,
  Trash2,
  Globe2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Save,
  Loader2,
} from "lucide-react";
import type {
  PartnerWithShopSource,
  ApiEntry,
  EmailTemplate,
  SiteAssignment,
  SiteDefinition,
  OutreachEntry,
  ActivityLogEntry,
  Paginated,
  PartnerDetailTranslations,
} from "./types";
import {
  formatRelativeTime,
  formatDateTime,
  STATUS_BADGE_COLORS,
  RESPONSE_BADGE_COLORS,
  PIPELINE_DETAIL_COLORS,
} from "./utils";
import { OutreachComposer } from "./outreach";
import type { OutreachSendData } from "./outreach";

// ============================================================
// PartnerDetail
// Full partner detail page with: contact card, status pipeline,
// notes, APIs, site assignments, outreach composer, outreach
// history, and activity timeline.
//
// ALL mutations are callback props — no server actions.
// ============================================================

const ALL_STATUSES = [
  "lead",
  "contacted",
  "negotiating",
  "signed_up",
  "active",
  "api_connected",
  "inactive",
];

const RESPONSE_STATUSES = [
  "sent",
  "opened",
  "replied",
  "converted",
  "bounced",
  "no_response",
];

const API_TYPES = ["product_database", "link_generation", "link_checking", "custom"];

// ---- Helpers ----

function getActivityIcon(activityType: string) {
  switch (activityType) {
    case "status_change":
      return <Clock className="w-4 h-4" />;
    case "email_sent":
      return <Send className="w-4 h-4" />;
    case "email_copied":
      return <Mail className="w-4 h-4" />;
    case "note_added":
      return <MessageSquare className="w-4 h-4" />;
    case "response_received":
      return <FileText className="w-4 h-4" />;
    case "partner_created":
    case "partner_updated":
      return <User className="w-4 h-4" />;
    default:
      return <Clock className="w-4 h-4" />;
  }
}

function getActivityIconColor(activityType: string): string {
  switch (activityType) {
    case "status_change":
      return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400";
    case "email_sent":
      return "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400";
    case "email_copied":
      return "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400";
    case "note_added":
      return "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400";
    case "response_received":
      return "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400";
    default:
      return "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400";
  }
}

export interface PartnerDetailProps {
  /** The partner record. */
  partner: PartnerWithShopSource;
  /** Activity log (paginated). */
  activityLog: Paginated<ActivityLogEntry>;
  /** Outreach history (paginated). */
  outreachHistory: { outreach: OutreachEntry[]; total: number; page: number; limit: number; totalPages: number };
  /** Email templates for the outreach composer. */
  templates: EmailTemplate[];
  /** Current site assignments. */
  siteAssignments: SiteAssignment[];
  /** Site definitions (consumers provide keys, labels, colors). */
  sites: SiteDefinition[];
  /** Localized strings. */
  translations: PartnerDetailTranslations;
  /** Override pipeline statuses (default: 7 standard statuses). */
  statuses?: string[];

  // ---- Mutation callbacks ----
  /** Called when status is changed via pipeline. */
  onUpdateStatus?: (id: number, status: string) => Promise<{ success: boolean; error?: string }>;
  /** Called when a note is added. */
  onAddNote?: (partnerId: number, note: string) => Promise<{ success: boolean; error?: string }>;
  /** Called when an outreach response status changes. */
  onUpdateOutreachResponse?: (outreachId: number, responseStatus: string) => Promise<void>;
  /** Called when APIs are saved. */
  onSaveApis?: (id: number, apis: ApiEntry[]) => Promise<{ success: boolean; error?: string }>;
  /** Called to toggle a site assignment on/off. */
  onToggleSite?: (partnerId: number, siteKey: string) => Promise<{ success: boolean; data?: SiteAssignment }>;
  /** Called to assign partner to all sites at once. */
  onAssignAllSites?: (partnerId: number) => Promise<{ success: boolean; data?: SiteAssignment[] }>;
  /** Called to save per-site settings (commission rate, tag, etc). */
  onSaveSiteSettings?: (assignmentId: number, settings: { commissionRate?: string; customAffiliateTag?: string; minOrderValue?: number; notes?: string }) => Promise<{ success: boolean }>;
  /** Outreach send callback. */
  onSendOutreach?: (data: OutreachSendData) => Promise<{ success: boolean; error?: string }>;
  /** Outreach copy callback. */
  onCopyOutreach?: (data: OutreachSendData) => Promise<{ success: boolean; error?: string }>;
  /** Extra variable overrides for outreach composer. */
  outreachVariableOverrides?: Record<string, string>;
}

export function PartnerDetail({
  partner,
  activityLog,
  outreachHistory,
  templates,
  siteAssignments: initialSiteAssignments,
  sites,
  translations,
  statuses = ALL_STATUSES,
  onUpdateStatus,
  onAddNote,
  onUpdateOutreachResponse,
  onSaveApis,
  onToggleSite,
  onAssignAllSites,
  onSaveSiteSettings,
  onSendOutreach,
  onCopyOutreach,
  outreachVariableOverrides,
}: PartnerDetailProps) {
  const [isPending, setIsPending] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSuccess, setNoteSuccess] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [expandedActivities, setExpandedActivities] = useState<Set<number>>(new Set());
  const [apis, setApis] = useState<ApiEntry[]>(
    (partner.apis as ApiEntry[]) || []
  );
  const [apisError, setApisError] = useState<string | null>(null);
  const [apisSuccess, setApisSuccess] = useState(false);
  const [siteAssignments, setSiteAssignments] = useState<SiteAssignment[]>(initialSiteAssignments);
  const [siteActionType, setSiteActionType] = useState<string | null>(null);
  const [expandedSite, setExpandedSite] = useState<string | null>(null);
  const [siteSettings, setSiteSettings] = useState<Record<string, { commissionRate: string; customAffiliateTag: string; minOrderValue: string; notes: string }>>({});
  const [siteSaving, setSiteSaving] = useState<string | null>(null);
  const [siteSaveSuccess, setSiteSaveSuccess] = useState<string | null>(null);

  // ---- Status Update ----
  async function handleStatusChange(newStatus: string) {
    if (newStatus === partner.status || !onUpdateStatus) return;
    setStatusError(null);
    setIsPending(true);
    try {
      const result = await onUpdateStatus(partner.id, newStatus);
      if (!result.success) {
        setStatusError(result.error || "Failed to update status");
      }
    } catch {
      setStatusError("Failed to update status");
    } finally {
      setIsPending(false);
    }
  }

  // ---- Note Submission ----
  async function handleAddNote() {
    if (!noteText.trim() || !onAddNote) return;
    setNoteError(null);
    setNoteSuccess(false);
    setIsPending(true);
    try {
      const result = await onAddNote(partner.id, noteText.trim());
      if (result.success) {
        setNoteText("");
        setNoteSuccess(true);
        setTimeout(() => setNoteSuccess(false), 3000);
      } else {
        setNoteError(result.error || "Failed to add note");
      }
    } catch {
      setNoteError("Failed to add note");
    } finally {
      setIsPending(false);
    }
  }

  // ---- Outreach Response Update ----
  function handleResponseUpdate(outreachId: number, newStatus: string) {
    if (!onUpdateOutreachResponse) return;
    setIsPending(true);
    onUpdateOutreachResponse(outreachId, newStatus).finally(() => setIsPending(false));
  }

  // ---- Activity Expand Toggle ----
  function toggleActivityExpand(activityId: number) {
    setExpandedActivities((prev) => {
      const next = new Set(prev);
      if (next.has(activityId)) next.delete(activityId);
      else next.add(activityId);
      return next;
    });
  }

  // ---- API Management ----
  function handleAddApi() {
    setApis((prev) => [...prev, { type: "product_database", label: "", url: "" }]);
  }
  function handleRemoveApi(index: number) {
    setApis((prev) => prev.filter((_, i) => i !== index));
  }
  function handleApiChange(index: number, field: keyof ApiEntry, value: string) {
    setApis((prev) => prev.map((api, i) => (i === index ? { ...api, [field]: value } : api)));
  }
  async function handleSaveApis() {
    if (!onSaveApis) return;
    setApisError(null);
    setApisSuccess(false);
    setIsPending(true);
    try {
      const result = await onSaveApis(
        partner.id,
        apis.filter((a) => a.label.trim() || a.url.trim())
      );
      if (result.success) {
        setApisSuccess(true);
        setTimeout(() => setApisSuccess(false), 3000);
      } else {
        setApisError(result.error || "Failed to update APIs");
      }
    } catch {
      setApisError("Failed to update APIs");
    } finally {
      setIsPending(false);
    }
  }

  // ---- Site Assignment Handlers ----
  async function handleToggleSite(siteKey: string) {
    if (!onToggleSite) return;
    setSiteActionType(siteKey);
    setIsPending(true);
    try {
      const result = await onToggleSite(partner.id, siteKey);
      if (result.success && result.data) {
        setSiteAssignments((prev) => {
          const existing = prev.find((a) => a.siteKey === siteKey);
          if (existing) return prev.map((a) => (a.siteKey === siteKey ? result.data! : a));
          return [...prev, result.data!];
        });
      }
    } finally {
      setSiteActionType(null);
      setIsPending(false);
    }
  }

  async function handleAssignToAllSites() {
    if (!onAssignAllSites) return;
    setSiteActionType("all");
    setIsPending(true);
    try {
      const result = await onAssignAllSites(partner.id);
      if (result.success && result.data) setSiteAssignments(result.data);
    } finally {
      setSiteActionType(null);
      setIsPending(false);
    }
  }

  function getSiteSettings(siteKey: string) {
    if (siteSettings[siteKey]) return siteSettings[siteKey];
    const assignment = siteAssignments.find((a) => a.siteKey === siteKey);
    return {
      commissionRate: assignment?.commissionRate || "",
      customAffiliateTag: assignment?.customAffiliateTag || "",
      minOrderValue: assignment?.minOrderValue ? String(assignment.minOrderValue) : "",
      notes: assignment?.notes || "",
    };
  }

  function updateSiteSettingsField(siteKey: string, field: string, value: string) {
    setSiteSettings((prev) => ({
      ...prev,
      [siteKey]: { ...getSiteSettings(siteKey), [field]: value },
    }));
  }

  async function handleSaveSiteSettings(siteKey: string) {
    if (!onSaveSiteSettings) return;
    const settings = getSiteSettings(siteKey);
    const assignment = siteAssignments.find((a) => a.siteKey === siteKey);
    if (!assignment) return;
    setSiteSaving(siteKey);
    setIsPending(true);
    try {
      const result = await onSaveSiteSettings(assignment.id, {
        commissionRate: settings.commissionRate || undefined,
        customAffiliateTag: settings.customAffiliateTag || undefined,
        minOrderValue: settings.minOrderValue ? parseInt(settings.minOrderValue, 10) : undefined,
        notes: settings.notes || undefined,
      });
      if (result.success) {
        setSiteSaveSuccess(siteKey);
        setTimeout(() => setSiteSaveSuccess(null), 3000);
      }
    } finally {
      setSiteSaving(null);
      setIsPending(false);
    }
  }

  // ================================================================
  // RENDER
  // ================================================================
  return (
    <div className="space-y-6">
      {/* Row 1: Contact Info + Partner Status Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Information Card */}
        <div className="lg:col-span-1 bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {translations.contactInfo}
          </h2>
          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{translations.formEmail}</p>
                <a href={`mailto:${partner.email}`} className="text-sm text-primary-600 dark:text-primary-400 hover:underline break-all">
                  {partner.email}
                </a>
              </div>
            </div>

            {/* Phone */}
            {partner.phone && (
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <Phone className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{translations.formPhone}</p>
                  <p className="text-sm text-gray-900 dark:text-white">{partner.phone}</p>
                </div>
              </div>
            )}

            {/* Website */}
            {partner.websiteUrl && (
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <Globe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{translations.formWebsite}</p>
                  <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline break-all">
                    {partner.websiteUrl}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>
            )}

            {/* Type */}
            <div className="flex items-start gap-3">
              <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <Building className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{translations.formType}</p>
                <span className="inline-flex items-center px-2 py-0.5 mt-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-primary-700 text-gray-700 dark:text-gray-300">
                  {translations.types[partner.type] || partner.type}
                </span>
              </div>
            </div>

            {/* Linked Shop Source */}
            {partner.shopSource && (
              <div className="flex items-start gap-3">
                <div className="p-2 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                  <Building className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{translations.linkedShop}</p>
                  <p className="text-sm text-gray-900 dark:text-white">{partner.shopSource.name}</p>
                </div>
              </div>
            )}

            {/* Data Access Method */}
            {partner.dataAccessMethod && partner.dataAccessMethod !== "none" && (
              <div className="flex items-start gap-3">
                <div className="p-2 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
                  <Plug className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Data Access</p>
                  <span className="inline-flex items-center px-2 py-0.5 mt-0.5 rounded-full text-xs font-medium bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300">
                    {partner.dataAccessMethod}
                  </span>
                  {partner.dataAccessNotes && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{partner.dataAccessNotes}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Partner Status Pipeline + Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Pipeline */}
          <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{translations.formStatus}</h2>

            {statusError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-4" role="alert">
                {statusError}
              </div>
            )}

            <div className="flex items-center gap-0 overflow-x-auto pb-2">
              {statuses.map((status, index) => {
                const isCurrent = partner.status === status;
                const currentIndex = statuses.indexOf(partner.status);
                const isPast = index < currentIndex;
                const colors = PIPELINE_DETAIL_COLORS[status] || PIPELINE_DETAIL_COLORS.lead;

                return (
                  <div key={status} className="flex items-center shrink-0">
                    {index > 0 && (
                      <div className={`w-6 h-0.5 ${isPast || isCurrent ? colors.connector : "bg-gray-200 dark:bg-primary-600"}`} />
                    )}
                    <button
                      type="button"
                      onClick={() => handleStatusChange(status)}
                      disabled={isPending || !onUpdateStatus}
                      className={`
                        px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap
                        ${isCurrent ? colors.active : colors.inactive}
                        ${!isCurrent && !isPending && onUpdateStatus ? "hover:opacity-80 cursor-pointer" : ""}
                        ${isPending ? "opacity-60 cursor-wait" : ""}
                      `}
                      aria-label={`Set status to ${translations.pipeline[status] || status}`}
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      {translations.pipeline[status] || status}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes Section */}
          <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{translations.notes}</h2>

            {partner.notes ? (
              <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-4 p-3 bg-gray-50 dark:bg-primary-900 rounded-lg">
                {partner.notes}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{translations.noNotes}</p>
            )}

            {/* Add Note Form */}
            {onAddNote && (
              <div className="space-y-3">
                <label htmlFor="partner-note" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {translations.activity.addNote}
                </label>
                <textarea
                  id="partner-note"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={translations.activity.notePlaceholder}
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />

                {noteError && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg" role="alert">{noteError}</div>
                )}
                {noteSuccess && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg" role="status">
                    {translations.activity.save} - OK
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddNote}
                  disabled={isPending || !noteText.trim()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {translations.activity.save}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* APIs Section */}
      <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Plug className="w-5 h-5" />
            {translations.apis.title}
          </h2>
          <button type="button" onClick={handleAddApi} className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm">
            <Plus className="w-4 h-4" />
            {translations.apis.addApi}
          </button>
        </div>

        {apis.length === 0 ? (
          <div className="text-center py-8">
            <Plug className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">{translations.apis.noApis}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {apis.map((api, index) => (
              <div key={index} className="border border-gray-100 dark:border-primary-700 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.apis.type}</label>
                    <select value={api.type} onChange={(e) => handleApiChange(index, "type", e.target.value)} className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20">
                      {API_TYPES.map((t) => (
                        <option key={t} value={t}>{translations.apis.types[t] || t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.apis.label}</label>
                    <input type="text" value={api.label} onChange={(e) => handleApiChange(index, "label", e.target.value)} placeholder={translations.apis.labelPlaceholder} className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20" />
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.apis.url}</label>
                    <input type="url" value={api.url} onChange={(e) => handleApiChange(index, "url", e.target.value)} placeholder={translations.apis.urlPlaceholder} className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20" />
                  </div>
                  <div className="md:col-span-1 flex items-end justify-center">
                    <button type="button" onClick={() => handleRemoveApi(index)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title={translations.apis.remove}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {apisError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mt-4" role="alert">{apisError}</div>
        )}
        {apisSuccess && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg mt-4" role="status">{translations.apis.save} - OK</div>
        )}

        {apis.length > 0 && onSaveApis && (
          <div className="mt-4">
            <button type="button" onClick={handleSaveApis} disabled={isPending} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm">
              {translations.apis.save}
            </button>
          </div>
        )}
      </div>

      {/* Site Assignments */}
      {sites.length > 0 && (
        <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Globe2 className="w-5 h-5" />
                {translations.siteAssignments.title}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{translations.siteAssignments.description}</p>
            </div>
            {onAssignAllSites && (
              <button type="button" onClick={handleAssignToAllSites} disabled={isPending || siteActionType === "all"} className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm disabled:opacity-50">
                {siteActionType === "all" ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe2 className="w-4 h-4" />}
                {translations.siteAssignments.assignToAll}
              </button>
            )}
          </div>
          <div className="space-y-3">
            {sites.map(({ key, label, color }) => {
              const assignment = siteAssignments.find((a) => a.siteKey === key);
              const isActive = assignment?.isActive ?? false;
              const isLoading = siteActionType === key;
              const isExpanded = expandedSite === key;
              const settings = getSiteSettings(key);

              return (
                <div key={key} className="border border-gray-100 dark:border-primary-700 rounded-lg overflow-hidden">
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                        <Globe2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{isActive ? translations.siteAssignments.active : translations.siteAssignments.inactive}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <button type="button" onClick={() => setExpandedSite(isExpanded ? null : key)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg" aria-label={isExpanded ? "Collapse" : "Expand"}>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      )}
                      {onToggleSite && (
                        <button type="button" onClick={() => handleToggleSite(key)} disabled={isPending || isLoading} className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${isActive ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" : "text-gray-400 hover:bg-gray-50 dark:hover:bg-primary-700"}`}>
                          {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : isActive ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        </button>
                      )}
                    </div>
                  </div>
                  {isActive && isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-gray-100 dark:border-primary-700 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.siteAssignments.commissionRate}</label>
                          <input type="text" value={settings.commissionRate} onChange={(e) => updateSiteSettingsField(key, "commissionRate", e.target.value)} placeholder="e.g. 5%" className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-sm text-gray-900 dark:text-white" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.siteAssignments.affiliateTag}</label>
                          <input type="text" value={settings.customAffiliateTag} onChange={(e) => updateSiteSettingsField(key, "customAffiliateTag", e.target.value)} placeholder="e.g. partner-xyz" className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-sm text-gray-900 dark:text-white" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.siteAssignments.minOrderValue}</label>
                        <input type="number" value={settings.minOrderValue} onChange={(e) => updateSiteSettingsField(key, "minOrderValue", e.target.value)} placeholder="0" className="w-full sm:w-1/2 px-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-sm text-gray-900 dark:text-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{translations.siteAssignments.notes}</label>
                        <textarea value={settings.notes} onChange={(e) => updateSiteSettingsField(key, "notes", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-sm text-gray-900 dark:text-white resize-none" />
                      </div>
                      {onSaveSiteSettings && (
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => handleSaveSiteSettings(key)} disabled={isPending || siteSaving === key} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm disabled:opacity-50">
                            {siteSaving === key ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                            {translations.siteAssignments.save}
                          </button>
                          {siteSaveSuccess === key && (
                            <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> {translations.siteAssignments.saved}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Outreach Composer */}
      {templates.length > 0 && (
        <OutreachComposer
          partner={partner}
          templates={templates}
          translations={translations.outreach}
          variableOverrides={outreachVariableOverrides}
          onSend={onSendOutreach}
          onCopyAndLog={onCopyOutreach}
        />
      )}

      {/* Outreach History */}
      <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{translations.outreachHistory.title}</h2>

        {outreachHistory.outreach.length === 0 ? (
          <div className="text-center py-8">
            <Mail className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">{translations.outreachHistory.noOutreach}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {outreachHistory.outreach.map(({ outreach, templateName, sentByName }) => (
              <div key={outreach.id} className="border border-gray-100 dark:border-primary-700 rounded-lg p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">{outreach.subject}</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {translations.outreachHistory.sentVia}{" "}
                        {outreach.sendMethod === "smtp" ? translations.outreachHistory.smtp : translations.outreachHistory.manual}
                      </span>
                      {templateName && <span className="text-xs text-gray-400 dark:text-gray-500">&middot; {templateName}</span>}
                      {sentByName && <span className="text-xs text-gray-400 dark:text-gray-500">&middot; {sentByName}</span>}
                      <span className="text-xs text-gray-400 dark:text-gray-500">&middot; {formatDateTime(outreach.sentAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${RESPONSE_BADGE_COLORS[outreach.responseStatus] || RESPONSE_BADGE_COLORS.sent}`}>
                      {translations.outreachHistory.responseStatuses[outreach.responseStatus] || outreach.responseStatus}
                    </span>

                    {onUpdateOutreachResponse && (
                      <select
                        value={outreach.responseStatus}
                        onChange={(e) => handleResponseUpdate(outreach.id, e.target.value)}
                        disabled={isPending}
                        className="rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-2 py-1 text-xs focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        aria-label={translations.outreachHistory.updateResponse}
                      >
                        {RESPONSE_STATUSES.map((rs) => (
                          <option key={rs} value={rs}>{translations.outreachHistory.responseStatuses[rs] || rs}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {outreach.responseNotes && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 italic">{outreach.responseNotes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Timeline */}
      <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{translations.activity.title}</h2>

        {activityLog.entries.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">{translations.activity.noActivity}</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200 dark:bg-primary-600" />

            <div className="space-y-4">
              {activityLog.entries.map(({ log, performedByName }) => {
                const isExpanded = expandedActivities.has(log.id);
                const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0 && ["email_sent", "email_copied", "status_change", "response_received"].includes(log.activityType);

                return (
                  <div key={log.id} className="relative flex items-start gap-4 pl-2">
                    {/* Icon */}
                    <div className={`relative z-10 flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${getActivityIconColor(log.activityType)}`}>
                      {getActivityIcon(log.activityType)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {log.description}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {performedByName && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">{performedByName}</span>
                            )}
                            <span className="text-xs text-gray-400 dark:text-gray-500">{formatRelativeTime(log.createdAt)}</span>
                          </div>
                        </div>

                        {hasMetadata && (
                          <button type="button" onClick={() => toggleActivityExpand(log.id)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded" aria-label={isExpanded ? "Collapse" : "Expand"}>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        )}
                      </div>

                      {isExpanded && log.metadata && (
                        <div className="mt-2 p-3 bg-gray-50 dark:bg-primary-900 rounded-lg text-xs text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap break-all">
                          {JSON.stringify(log.metadata, null, 2)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
