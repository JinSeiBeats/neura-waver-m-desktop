"use client";

import { cn } from "./utils";

// ============================================================
// Types
// ============================================================

export interface TemplateConfig {
  defaultBudgetCents?: number;
  defaultDurationDays?: number;
  suggestedUtmSource?: string;
  suggestedUtmMedium?: string;
  targetRoas?: number;
  adGroupPresets?: Array<{ name: string; utmContent?: string }>;
  seasonalDates?: Array<{ name: string; month: number; day: number }>;
}

export interface CampaignTemplateItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  platform: string | null;
  config: TemplateConfig;
  usageCount: number;
  isActive: boolean;
}

export interface CampaignTemplateListProps {
  templates: CampaignTemplateItem[];
  onUseTemplate?: (template: CampaignTemplateItem) => void;
  labels: {
    title: string;
    description: string;
    useTemplate: string;
    noTemplates: string;
    usedTimes: string;
    duration: string;
    days: string;
    targetRoas: string;
    adGroups: string;
    seasonalDates: string;
  };
}

// ============================================================
// Colors
// ============================================================

const CATEGORY_COLORS: Record<string, string> = {
  seasonal: "bg-orange-100 text-orange-800",
  evergreen: "bg-green-100 text-green-800",
  product_launch: "bg-blue-100 text-blue-800",
  clearance: "bg-red-100 text-red-800",
  holiday: "bg-purple-100 text-purple-800",
  network_specific: "bg-yellow-100 text-yellow-800",
};

// ============================================================
// Component
// ============================================================

export function CampaignTemplateList({
  templates,
  onUseTemplate,
  labels,
}: CampaignTemplateListProps) {
  if (templates.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-500">{labels.noTemplates}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => (
        <div
          key={template.id}
          className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-sm"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-sm font-semibold text-gray-900">
                {template.name}
              </h4>
              <span
                className={cn(
                  "mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium",
                  CATEGORY_COLORS[template.category] ?? "bg-gray-100 text-gray-800",
                )}
              >
                {template.category.replace("_", " ")}
              </span>
            </div>
            <span className="ml-2 text-[10px] text-gray-400">
              {template.usageCount}x {labels.usedTimes}
            </span>
          </div>

          {/* Description */}
          {template.description && (
            <p className="mt-2 line-clamp-2 text-xs text-gray-600">
              {template.description}
            </p>
          )}

          {/* Config details */}
          <div className="mt-3 space-y-1">
            {template.config.defaultDurationDays && (
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span>{labels.duration}</span>
                <span className="font-medium text-gray-700">
                  {template.config.defaultDurationDays} {labels.days}
                </span>
              </div>
            )}
            {template.config.targetRoas && (
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span>{labels.targetRoas}</span>
                <span className="font-medium text-gray-700">
                  {template.config.targetRoas}x
                </span>
              </div>
            )}
            {template.config.adGroupPresets &&
              template.config.adGroupPresets.length > 0 && (
                <div className="flex items-center justify-between text-[10px] text-gray-500">
                  <span>{labels.adGroups}</span>
                  <span className="font-medium text-gray-700">
                    {template.config.adGroupPresets.length}
                  </span>
                </div>
              )}
            {template.config.seasonalDates &&
              template.config.seasonalDates.length > 0 && (
                <div className="text-[10px] text-gray-500">
                  <span>{labels.seasonalDates}: </span>
                  <span className="font-medium text-gray-700">
                    {template.config.seasonalDates.map((d) => d.name).join(", ")}
                  </span>
                </div>
              )}
          </div>

          {/* Action */}
          <div className="mt-auto pt-3">
            <button
              onClick={() => onUseTemplate?.(template)}
              className="w-full rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              {labels.useTemplate}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
