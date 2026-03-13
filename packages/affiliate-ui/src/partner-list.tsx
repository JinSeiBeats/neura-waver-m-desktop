"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Search,
  Filter,
  Users,
  X,
  Database,
  Eye,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import type { Partner, FilterOption } from "./types";
import {
  cn,
  formatRelativeTime,
  STATUS_BADGE_COLORS,
  TYPE_BADGE_COLORS,
} from "./utils";
import { PipelineView } from "./pipeline";
import { BulkActions } from "./bulk-actions";

// ============================================================
// PartnerListClient
// Full partner list with search, filters, pipeline, table, and
// bulk actions. All data and callbacks provided via props.
// ============================================================

export interface PartnerListClientProps {
  /** All partners (client-side filtering). */
  partners: Partner[];
  /** Type filter options. */
  typeOptions?: FilterOption[];
  /** Status filter options. */
  statusOptions?: FilterOption[];
  /** Data access method filter options. */
  dataAccessOptions?: FilterOption[];
  /** Type label map (value -> display label). */
  typeLabels?: Record<string, string>;
  /** Status label map (value -> display label). */
  statusLabels?: Record<string, string>;
  /** Called when a partner row "view" is clicked. */
  onViewPartner?: (partner: Partner) => void;
  /** Called when a partner row "edit" is clicked. */
  onEditPartner?: (partner: Partner) => void;
  /** Called when a partner row "delete" is clicked. Returns a promise. */
  onDeletePartner?: (partner: Partner) => Promise<void>;
  /** Bulk status update callback. */
  onBulkUpdateStatus?: (ids: number[], status: string) => Promise<{ success: boolean; updatedCount?: number; error?: string }>;
  /** Bulk CSV export callback. */
  onBulkExport?: (ids: number[]) => Promise<{ success: boolean; csv?: string; error?: string }>;
  /** Pipeline stages override. */
  pipelineStages?: FilterOption[];
  /** Placeholder text for search input. */
  searchPlaceholder?: string;
}

// Default options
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

const DEFAULT_TYPE_LABELS: Record<string, string> = {
  shop: "Shop",
  influencer: "Influencer",
  blogger: "Blogger",
  review_site: "Review Site",
  affiliate: "Affiliate",
  other: "Other",
};

const DEFAULT_STATUS_LABELS: Record<string, string> = {
  lead: "Lead",
  contacted: "Contacted",
  negotiating: "Negotiating",
  signed_up: "Signed Up",
  active: "Active",
  api_connected: "API Connected",
  inactive: "Inactive",
};

// ============================================================
// PartnerRow (internal)
// ============================================================

interface PartnerRowProps {
  partner: Partner;
  typeLabels: Record<string, string>;
  statusLabels: Record<string, string>;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
  onView?: (partner: Partner) => void;
  onEdit?: (partner: Partner) => void;
  onDelete?: (partner: Partner) => Promise<void>;
}

function PartnerRow({
  partner,
  typeLabels,
  statusLabels,
  isSelected,
  onToggleSelect,
  onView,
  onEdit,
  onDelete,
}: PartnerRowProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!confirm("Are you sure you want to delete this partner?")) return;

    setIsDeleting(true);
    try {
      await onDelete(partner);
    } catch (error) {
      console.error("Failed to delete partner:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <tr
      className={cn(
        isDeleting && "opacity-50",
        isSelected && "bg-primary-50/50 dark:bg-primary-900/30"
      )}
    >
      {/* Selection checkbox */}
      <td className="w-10 px-3 py-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(partner.id)}
          className="w-4 h-4 rounded border-gray-300 dark:border-primary-600 text-primary-600 focus:ring-primary-500 focus:ring-offset-0 cursor-pointer"
          aria-label={`Select ${partner.name}`}
        />
      </td>

      {/* Partner Name + Company */}
      <td className="px-4 py-4">
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {partner.name}
          </p>
          {partner.company && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {partner.company}
            </p>
          )}
        </div>
      </td>

      {/* Type Badge */}
      <td className="px-4 py-4 hidden sm:table-cell">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            TYPE_BADGE_COLORS[partner.type] || TYPE_BADGE_COLORS.other
          }`}
        >
          {typeLabels[partner.type] || partner.type}
        </span>
      </td>

      {/* Status Badge */}
      <td className="px-4 py-4 hidden md:table-cell">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            STATUS_BADGE_COLORS[partner.status] || STATUS_BADGE_COLORS.lead
          }`}
        >
          {statusLabels[partner.status] || partner.status}
        </span>
      </td>

      {/* Email */}
      <td className="px-4 py-4 hidden lg:table-cell">
        <a
          href={`mailto:${partner.email}`}
          className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          {partner.email}
        </a>
      </td>

      {/* Last Activity */}
      <td className="px-4 py-4 hidden lg:table-cell">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {formatRelativeTime(partner.updatedAt)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          {onView && (
            <button
              type="button"
              onClick={() => onView(partner)}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-primary-700 rounded-lg transition-colors"
              title="View details"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(partner)}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-primary-700 rounded-lg transition-colors"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Delete"
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ============================================================
// PartnerListClient (main export)
// ============================================================

export function PartnerListClient({
  partners,
  typeOptions = DEFAULT_TYPE_OPTIONS,
  statusOptions = DEFAULT_STATUS_OPTIONS,
  dataAccessOptions = DEFAULT_DATA_ACCESS_OPTIONS,
  typeLabels = DEFAULT_TYPE_LABELS,
  statusLabels = DEFAULT_STATUS_LABELS,
  onViewPartner,
  onEditPartner,
  onDeletePartner,
  onBulkUpdateStatus,
  onBulkExport,
  pipelineStages,
  searchPlaceholder = "Search by name, company, or email...",
}: PartnerListClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dataAccessFilter, setDataAccessFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Compute status counts from the full partner list (before any filters)
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const partner of partners) {
      counts[partner.status] = (counts[partner.status] || 0) + 1;
    }
    return counts;
  }, [partners]);

  // Handle pipeline stage clicks
  const handlePipelineStatusClick = useCallback(
    (status: string | null) => {
      setStatusFilter(status ?? "");
    },
    []
  );

  // Filter partners client-side
  const filteredPartners = useMemo(() => {
    let result = partners;

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter((p) => {
        const name = p.name?.toLowerCase() || "";
        const company = p.company?.toLowerCase() || "";
        const email = p.email?.toLowerCase() || "";
        return (
          name.includes(query) ||
          company.includes(query) ||
          email.includes(query)
        );
      });
    }

    if (statusFilter) {
      result = result.filter((p) => p.status === statusFilter);
    }

    if (typeFilter) {
      result = result.filter((p) => p.type === typeFilter);
    }

    if (dataAccessFilter) {
      result = result.filter(
        (p) => p.dataAccessMethod === dataAccessFilter
      );
    }

    return result;
  }, [partners, searchQuery, statusFilter, typeFilter, dataAccessFilter]);

  const hasActiveFilters =
    searchQuery || statusFilter || typeFilter || dataAccessFilter;

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setTypeFilter("");
    setDataAccessFilter("");
  };

  // Selection handlers
  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      const filteredIds = filteredPartners.map((p) => p.id);
      const allSelected = filteredIds.every((id) => prev.has(id));
      if (allSelected) {
        const next = new Set(prev);
        for (const id of filteredIds) next.delete(id);
        return next;
      } else {
        const next = new Set(prev);
        for (const id of filteredIds) next.add(id);
        return next;
      }
    });
  }, [filteredPartners]);

  const toggleSelectOne = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const filteredIds = useMemo(
    () => filteredPartners.map((p) => p.id),
    [filteredPartners]
  );
  const allFilteredSelected =
    filteredIds.length > 0 &&
    filteredIds.every((id) => selectedIds.has(id));
  const someFilteredSelected =
    filteredIds.some((id) => selectedIds.has(id)) && !allFilteredSelected;

  return (
    <div className="space-y-4">
      {/* Pipeline View */}
      <PipelineView
        statusCounts={statusCounts}
        activeStatus={statusFilter || null}
        onStatusClick={handlePipelineStatusClick}
        stages={pipelineStages}
      />

      {/* Search + Filter Controls */}
      <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
        {/* Search row */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 placeholder:text-gray-400 dark:placeholder:text-gray-500"
              aria-label="Search partners"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
              showFilters || hasActiveFilters
                ? "bg-primary-50 dark:bg-primary-900 border-primary-300 dark:border-primary-600 text-primary-700 dark:text-primary-300"
                : "bg-white dark:bg-primary-900 border-gray-200 dark:border-primary-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-primary-800"
            )}
            aria-expanded={showFilters}
            aria-label="Toggle filter options"
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {[statusFilter, typeFilter, dataAccessFilter].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Expanded filter dropdowns */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-primary-700">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="status-filter"
                  className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1"
                >
                  Status
                </label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  aria-label="Filter by status"
                >
                  <option value="">All statuses</option>
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="type-filter"
                  className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1"
                >
                  Type
                </label>
                <select
                  id="type-filter"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  aria-label="Filter by type"
                >
                  <option value="">All types</option>
                  {typeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="data-access-filter"
                  className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1"
                >
                  Data Access
                </label>
                <select
                  id="data-access-filter"
                  value={dataAccessFilter}
                  onChange={(e) => setDataAccessFilter(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  aria-label="Filter by data access method"
                >
                  <option value="">All methods</option>
                  {dataAccessOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Users className="w-4 h-4" />
          <span>
            {filteredPartners.length === partners.length
              ? `${partners.length} partners`
              : `${filteredPartners.length} of ${partners.length} partners`}
          </span>
          {hasActiveFilters && (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              (filtered)
            </span>
          )}
        </div>
        {dataAccessFilter && (
          <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
            <Database className="w-3 h-3" />
            {dataAccessOptions.find((o) => o.value === dataAccessFilter)
              ?.label}
          </div>
        )}
      </div>

      {/* Partner table */}
      <div
        className={cn(
          "bg-white dark:bg-primary-800 rounded-xl shadow-sm border border-gray-100 dark:border-primary-700 overflow-hidden",
          selectedIds.size > 0 && "mb-16"
        )}
      >
        {filteredPartners.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Users className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {partners.length === 0
                ? "No partners yet. Add your first partner to get started."
                : "No partners match the current filters."}
            </p>
            {hasActiveFilters && partners.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 text-sm text-primary-600 dark:text-primary-400 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-primary-900/50 border-b border-gray-100 dark:border-primary-700">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someFilteredSelected;
                      }}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 dark:border-primary-600 text-primary-600 focus:ring-primary-500 focus:ring-offset-0 cursor-pointer"
                      aria-label={
                        allFilteredSelected
                          ? "Deselect all partners"
                          : "Select all partners"
                      }
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Partner
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">
                    Updated
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-primary-700">
                {filteredPartners.map((partner) => (
                  <PartnerRow
                    key={partner.id}
                    partner={partner}
                    typeLabels={typeLabels}
                    statusLabels={statusLabels}
                    isSelected={selectedIds.has(partner.id)}
                    onToggleSelect={toggleSelectOne}
                    onView={onViewPartner}
                    onEdit={onEditPartner}
                    onDelete={onDeletePartner}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulk actions toolbar */}
      <BulkActions
        selectedCount={selectedIds.size}
        selectedIds={selectedIds}
        onClearSelection={clearSelection}
        onBulkUpdateStatus={onBulkUpdateStatus}
        onBulkExport={onBulkExport}
        statusOptions={statusOptions}
      />
    </div>
  );
}
