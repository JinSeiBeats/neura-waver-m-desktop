"use client";

import { useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import type { Partner, FilterOption, PartnerFormTranslations } from "./types";

// ============================================================
// PartnerForm
// Create/edit form for a partner. All submission handled via
// onSubmit callback. No server actions, no useRouter.
// ============================================================

export interface PartnerFormProps {
  /** Existing partner for edit mode. Omit for create mode. */
  partner?: Partner;
  /** Available shop sources for the dropdown. */
  shopSources?: { id: number; name: string }[];
  /** Type options for the dropdown. */
  typeOptions?: FilterOption[];
  /** Status options for the dropdown. */
  statusOptions?: FilterOption[];
  /** Data access method options. */
  dataAccessOptions?: FilterOption[];
  /** Called when form is submitted. Return error string on failure. */
  onSubmit: (data: PartnerFormData) => Promise<{ success: boolean; error?: string }>;
  /** Called when cancel is clicked. */
  onCancel: () => void;
  /** Whether submission is in progress (external loading state). */
  isLoading?: boolean;
  /** Translation strings. */
  translations: PartnerFormTranslations;
}

export interface PartnerFormData {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  websiteUrl?: string;
  type: string;
  status: string;
  shopSourceId?: number;
  notes?: string;
  dataAccessMethod?: string;
  dataAccessNotes?: string;
}

const DEFAULT_TYPE_OPTIONS: FilterOption[] = [
  { value: "shop", label: "Shop" },
  { value: "influencer", label: "Influencer" },
  { value: "blogger", label: "Blogger" },
  { value: "review_site", label: "Review Site" },
  { value: "affiliate", label: "Affiliate" },
  { value: "other", label: "Other" },
];

const DEFAULT_STATUS_OPTIONS: FilterOption[] = [
  { value: "lead", label: "Lead" },
  { value: "contacted", label: "Contacted" },
  { value: "negotiating", label: "Negotiating" },
  { value: "signed_up", label: "Signed Up" },
  { value: "active", label: "Active" },
  { value: "api_connected", label: "API Connected" },
  { value: "inactive", label: "Inactive" },
];

const DEFAULT_DATA_ACCESS_OPTIONS: FilterOption[] = [
  { value: "none", label: "None" },
  { value: "api_rest", label: "REST API" },
  { value: "api_graphql", label: "GraphQL API" },
  { value: "csv_feed", label: "CSV Feed" },
  { value: "xml_feed", label: "XML Feed" },
  { value: "html_scrape", label: "HTML Scraping" },
  { value: "manual", label: "Manual" },
];

export function PartnerForm({
  partner,
  shopSources = [],
  typeOptions = DEFAULT_TYPE_OPTIONS,
  statusOptions = DEFAULT_STATUS_OPTIONS,
  dataAccessOptions = DEFAULT_DATA_ACCESS_OPTIONS,
  onSubmit,
  onCancel,
  isLoading: externalLoading,
  translations: t,
}: PartnerFormProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState(
    partner?.type || "shop"
  );

  const isEditing = !!partner;
  const loading = externalLoading || isPending;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);

    const data: PartnerFormData = {
      name: formData.get("name") as string,
      company: (formData.get("company") as string) || undefined,
      email: formData.get("email") as string,
      phone: (formData.get("phone") as string) || undefined,
      websiteUrl: (formData.get("websiteUrl") as string) || "",
      type: formData.get("type") as string,
      status: formData.get("status") as string,
      shopSourceId: formData.get("shopSourceId")
        ? parseInt(formData.get("shopSourceId") as string, 10)
        : undefined,
      notes: (formData.get("notes") as string) || undefined,
      dataAccessMethod:
        (formData.get("dataAccessMethod") as string) || "none",
      dataAccessNotes:
        (formData.get("dataAccessNotes") as string) || undefined,
    };

    setIsPending(true);
    try {
      const result = await onSubmit(data);
      if (!result.success) {
        setError(result.error || t.error);
      }
    } catch {
      setError(t.error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-primary-800 rounded-xl shadow-sm border border-gray-100 dark:border-primary-700 p-6 space-y-6">
        {/* Name + Company */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.name} *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              defaultValue={partner?.name}
              placeholder={t.namePlaceholder}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="company"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.company}
            </label>
            <input
              type="text"
              id="company"
              name="company"
              defaultValue={partner?.company || ""}
              placeholder={t.companyPlaceholder}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>

        {/* Email + Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.email} *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              defaultValue={partner?.email}
              placeholder={t.emailPlaceholder}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.phone}
            </label>
            <input
              type="text"
              id="phone"
              name="phone"
              defaultValue={partner?.phone || ""}
              placeholder={t.phonePlaceholder}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>

        {/* Website URL */}
        <div>
          <label
            htmlFor="websiteUrl"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            {t.websiteUrl}
          </label>
          <input
            type="url"
            id="websiteUrl"
            name="websiteUrl"
            defaultValue={partner?.websiteUrl || ""}
            placeholder={t.websiteUrlPlaceholder}
            className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        {/* Type + Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.type} *
            </label>
            <select
              id="type"
              name="type"
              required
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              {typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t.types[opt.value] || opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.status} *
            </label>
            <select
              id="status"
              name="status"
              required
              defaultValue={partner?.status || "lead"}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t.statuses[opt.value] || opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Shop Source (only when type is "shop") */}
        {selectedType === "shop" && shopSources.length > 0 && (
          <div>
            <label
              htmlFor="shopSourceId"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.shopSource}
            </label>
            <select
              id="shopSourceId"
              name="shopSourceId"
              defaultValue={partner?.shopSourceId?.toString() || ""}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="">{t.shopSourceNone}</option>
              {shopSources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Data Access Method */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="dataAccessMethod"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.dataAccessMethod}
            </label>
            <select
              id="dataAccessMethod"
              name="dataAccessMethod"
              defaultValue={partner?.dataAccessMethod || "none"}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              {dataAccessOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="dataAccessNotes"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t.dataAccessNotes}
            </label>
            <input
              type="text"
              id="dataAccessNotes"
              name="dataAccessNotes"
              defaultValue={partner?.dataAccessNotes || ""}
              placeholder={t.dataAccessNotesPlaceholder}
              className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label
            htmlFor="notes"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            {t.notes}
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            defaultValue={partner?.notes || ""}
            placeholder={t.notesPlaceholder}
            className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-primary-700 rounded-lg hover:bg-gray-200 dark:hover:bg-primary-600 transition-colors flex items-center gap-2"
        >
          <X className="w-4 h-4" />
          {t.cancel}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isEditing ? t.update : t.create}
        </button>
      </div>
    </form>
  );
}
