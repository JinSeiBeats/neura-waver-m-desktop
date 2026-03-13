"use client";

import {
  Users,
  CheckCircle,
  Package,
  Globe,
  Plus,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import type { DashboardStats, DashboardAction } from "./types";

// ============================================================
// PartnershipsDashboard
// Displays KPI cards and quick-action buttons.
// All data and navigation are provided via props.
// ============================================================

export interface PartnershipsDashboardProps {
  /** Aggregated stats for the KPI cards. */
  stats: DashboardStats;
  /** Quick-action buttons rendered below KPIs. */
  actions?: DashboardAction[];
  /** Navigation callback (replaces next/link). */
  onNavigate?: (path: string) => void;
}

const ICON_MAP = {
  plus: Plus,
  globe: Globe,
  book: BookOpen,
} as const;

export function PartnershipsDashboard({
  stats,
  actions,
  onNavigate,
}: PartnershipsDashboardProps) {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Partners */}
        <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Total Partners
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.totalPartners}
              </p>
            </div>
            <div className="bg-blue-500 p-3 rounded-lg">
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Active Partners */}
        <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Active Partners
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.activePartners}
              </p>
            </div>
            <div className="bg-green-500 p-3 rounded-lg">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Pending Products */}
        <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Pending Products
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.pendingProducts}
              </p>
            </div>
            <div className="bg-orange-500 p-3 rounded-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Active Networks */}
        <div className="bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Active Networks
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.activeNetworks}
              </p>
            </div>
            <div className="bg-purple-500 p-3 rounded-lg">
              <Globe className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {actions && actions.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {actions.map((action, i) => {
            const Icon = action.icon ? ICON_MAP[action.icon] : Plus;
            const isPrimary = action.variant === "primary";

            return (
              <button
                key={i}
                type="button"
                onClick={action.onClick}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm ${
                  isPrimary
                    ? "bg-primary-600 text-white hover:bg-primary-700"
                    : "bg-gray-100 dark:bg-primary-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-primary-600"
                }`}
              >
                <Icon className="w-4 h-4" />
                {action.label}
                {!isPrimary && <ArrowRight className="w-3 h-3" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
