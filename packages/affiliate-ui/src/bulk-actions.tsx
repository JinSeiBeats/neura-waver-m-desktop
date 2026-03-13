"use client";

import { useState, useRef, useEffect } from "react";
import {
  Download,
  RefreshCw,
  X,
  CheckSquare,
  ChevronDown,
} from "lucide-react";
import type { FilterOption } from "./types";

// ============================================================
// BulkActions
// Fixed toolbar at the bottom of the screen when items are selected.
// Consumers provide callback props for each action.
// ============================================================

export interface BulkActionsProps {
  /** Number of selected items. */
  selectedCount: number;
  /** Currently selected IDs (for callbacks). */
  selectedIds: Set<number>;
  /** Clear all selections. */
  onClearSelection: () => void;
  /** Bulk status update. */
  onBulkUpdateStatus?: (ids: number[], status: string) => Promise<{ success: boolean; updatedCount?: number; error?: string }>;
  /** Bulk CSV export. */
  onBulkExport?: (ids: number[]) => Promise<{ success: boolean; csv?: string; error?: string }>;
  /** Status options for the dropdown. */
  statusOptions?: FilterOption[];
}

const DEFAULT_STATUS_OPTIONS: FilterOption[] = [
  { value: "lead", label: "Lead" },
  { value: "contacted", label: "Contacted" },
  { value: "negotiating", label: "Negotiating" },
  { value: "signed_up", label: "Signed Up" },
  { value: "active", label: "Active" },
  { value: "api_connected", label: "API Connected" },
  { value: "inactive", label: "Inactive" },
];

export function BulkActions({
  selectedCount,
  selectedIds,
  onClearSelection,
  onBulkUpdateStatus,
  onBulkExport,
  statusOptions = DEFAULT_STATUS_OPTIONS,
}: BulkActionsProps) {
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowStatusDropdown(false);
      }
    }
    if (showStatusDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showStatusDropdown]);

  // Clear feedback after delay
  useEffect(() => {
    if (feedbackMessage) {
      const timer = setTimeout(() => setFeedbackMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [feedbackMessage]);

  const handleStatusUpdate = async (status: string) => {
    if (!onBulkUpdateStatus) return;
    setShowStatusDropdown(false);
    setIsUpdating(true);
    setFeedbackMessage(null);

    try {
      const result = await onBulkUpdateStatus(
        Array.from(selectedIds),
        status
      );
      if (result.success) {
        setFeedbackMessage(
          `Updated ${result.updatedCount ?? selectedCount} partner(s) to "${status}"`
        );
        onClearSelection();
      } else {
        setFeedbackMessage(result.error || "Failed to update statuses");
      }
    } catch {
      setFeedbackMessage("An unexpected error occurred");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleExportCsv = async () => {
    if (!onBulkExport) return;
    setIsExporting(true);
    setFeedbackMessage(null);

    try {
      const result = await onBulkExport(Array.from(selectedIds));

      if (result.success && result.csv) {
        // Trigger CSV download
        const blob = new Blob([result.csv], {
          type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `partners-export-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setFeedbackMessage(`Exported ${selectedCount} partner(s) to CSV`);
      } else {
        setFeedbackMessage(result.error || "Failed to export CSV");
      }
    } catch {
      setFeedbackMessage("An unexpected error occurred");
    } finally {
      setIsExporting(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 transform transition-transform duration-300 ease-out"
      role="toolbar"
      aria-label="Bulk actions toolbar"
    >
      <div className="bg-white dark:bg-primary-800 border-t border-gray-200 dark:border-primary-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Selection count */}
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              <CheckSquare className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              <span>
                {selectedCount} partner{selectedCount !== 1 ? "s" : ""} selected
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Feedback message */}
              {feedbackMessage && (
                <span className="text-xs text-gray-500 dark:text-gray-400 mr-2 hidden sm:inline">
                  {feedbackMessage}
                </span>
              )}

              {/* Update Status */}
              {onBulkUpdateStatus && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() =>
                      setShowStatusDropdown(!showStatusDropdown)
                    }
                    disabled={isUpdating}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-primary-700 transition-colors disabled:opacity-50"
                    aria-haspopup="listbox"
                    aria-expanded={showStatusDropdown}
                    aria-label="Update status of selected partners"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${isUpdating ? "animate-spin" : ""}`}
                    />
                    <span className="hidden sm:inline">Update Status</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {showStatusDropdown && (
                    <div
                      className="absolute bottom-full mb-1 right-0 w-48 bg-white dark:bg-primary-800 rounded-lg shadow-lg border border-gray-200 dark:border-primary-700 py-1 z-60"
                      role="listbox"
                      aria-label="Select new status"
                    >
                      {statusOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleStatusUpdate(opt.value)}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
                          role="option"
                          aria-selected={false}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Export CSV */}
              {onBulkExport && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={isExporting}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-primary-600 bg-white dark:bg-primary-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-primary-700 transition-colors disabled:opacity-50"
                  aria-label="Export selected partners as CSV"
                >
                  {isExporting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
              )}

              {/* Clear Selection */}
              <button
                type="button"
                onClick={onClearSelection}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
                aria-label="Clear selection"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
