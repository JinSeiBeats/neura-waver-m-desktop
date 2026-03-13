"use client";

import type { FilterOption } from "./types";
import { PIPELINE_STAGE_COLORS } from "./utils";

// ============================================================
// PipelineView
// Horizontal funnel showing partner counts per status stage.
// Clicking a stage toggles the status filter.
// ============================================================

/** Default pipeline stages (active progression). */
const DEFAULT_PIPELINE_STAGES: FilterOption[] = [
  { value: "lead", label: "Lead" },
  { value: "contacted", label: "Contacted" },
  { value: "negotiating", label: "Negotiating" },
  { value: "signed_up", label: "Signed Up" },
  { value: "active", label: "Active" },
  { value: "api_connected", label: "API Connected" },
];

/** Default inactive stage (shown separately below the pipeline). */
const DEFAULT_INACTIVE_STAGE: FilterOption = {
  value: "inactive",
  label: "Inactive",
};

export interface PipelineViewProps {
  /** Map of status value -> count. */
  statusCounts: Record<string, number>;
  /** Currently selected status filter (null = none). */
  activeStatus: string | null;
  /** Called when a stage is clicked. Pass null to clear. */
  onStatusClick: (status: string | null) => void;
  /** Override the pipeline stages (excluding inactive). */
  stages?: FilterOption[];
  /** Override the inactive stage definition. Set to null to hide. */
  inactiveStage?: FilterOption | null;
}

export function PipelineView({
  statusCounts,
  activeStatus,
  onStatusClick,
  stages = DEFAULT_PIPELINE_STAGES,
  inactiveStage = DEFAULT_INACTIVE_STAGE,
}: PipelineViewProps) {
  const totalInPipeline = stages.reduce(
    (sum, stage) => sum + (statusCounts[stage.value] || 0),
    0
  );
  const inactiveCount = inactiveStage
    ? statusCounts[inactiveStage.value] || 0
    : 0;

  return (
    <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          Partner Pipeline
        </h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {totalInPipeline} in pipeline
        </span>
      </div>

      {/* Pipeline stages - horizontal funnel */}
      <div className="flex items-stretch gap-1 overflow-x-auto pb-1">
        {stages.map((stage, index) => {
          const count = statusCounts[stage.value] || 0;
          const isActive = activeStatus === stage.value;
          const colors = PIPELINE_STAGE_COLORS[stage.value] || {
            bgColor: "bg-gray-100 dark:bg-gray-800",
            textColor: "text-gray-700 dark:text-gray-300",
            borderColor: "border-gray-300 dark:border-gray-600",
            activeBg:
              "bg-gray-200 dark:bg-gray-700 ring-2 ring-gray-400 dark:ring-gray-500",
          };

          return (
            <button
              key={stage.value}
              type="button"
              onClick={() =>
                onStatusClick(isActive ? null : stage.value)
              }
              className={`
                relative flex-1 min-w-[90px] flex flex-col items-center justify-center
                px-3 py-3 border transition-all cursor-pointer
                ${isActive ? colors.activeBg : colors.bgColor}
                ${colors.borderColor}
                ${index === 0 ? "rounded-l-lg" : ""}
                ${index === stages.length - 1 ? "rounded-r-lg" : ""}
                hover:opacity-80
              `}
              aria-pressed={isActive}
              aria-label={`${stage.label}: ${count} partners. Click to filter.`}
            >
              <span className={`text-lg font-bold ${colors.textColor}`}>
                {count}
              </span>
              <span
                className={`text-[10px] font-medium leading-tight mt-0.5 ${colors.textColor} opacity-80`}
              >
                {stage.label}
              </span>
              {/* Arrow connector */}
              {index < stages.length - 1 && (
                <span
                  className="absolute -right-1.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-primary-600 z-10 text-xs"
                  aria-hidden="true"
                >
                  &#x203A;
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Inactive - separate, below the pipeline */}
      {inactiveStage && inactiveCount > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onStatusClick(
                activeStatus === inactiveStage.value
                  ? null
                  : inactiveStage.value
              )
            }
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium
              transition-all cursor-pointer hover:opacity-80
              ${
                activeStatus === inactiveStage.value
                  ? (PIPELINE_STAGE_COLORS[inactiveStage.value]?.activeBg ||
                      "bg-red-100 dark:bg-red-900/40 ring-2 ring-red-400 dark:ring-red-500")
                  : (PIPELINE_STAGE_COLORS[inactiveStage.value]?.bgColor ||
                      "bg-red-50 dark:bg-red-900/20")
              }
              ${
                PIPELINE_STAGE_COLORS[inactiveStage.value]?.borderColor ||
                "border-red-300 dark:border-red-700"
              }
              ${
                PIPELINE_STAGE_COLORS[inactiveStage.value]?.textColor ||
                "text-red-700 dark:text-red-300"
              }
            `}
            aria-pressed={activeStatus === inactiveStage.value}
            aria-label={`${inactiveStage.label}: ${inactiveCount} partners. Click to filter.`}
          >
            <span className="font-bold">{inactiveCount}</span>
            {inactiveStage.label}
          </button>
          {activeStatus && (
            <button
              type="button"
              onClick={() => onStatusClick(null)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline"
            >
              Clear filter
            </button>
          )}
        </div>
      )}

      {/* Clear filter when no inactive but filter is active */}
      {(!inactiveStage || inactiveCount === 0) && activeStatus && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => onStatusClick(null)}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline"
          >
            Clear filter
          </button>
        </div>
      )}
    </div>
  );
}
