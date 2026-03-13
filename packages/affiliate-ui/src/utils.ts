// ============================================================
// @mw/affiliate-ui — Self-contained utility functions
// No external deps except clsx.
// ============================================================

import { clsx, type ClassValue } from "clsx";

/** Merge Tailwind class names (clsx-based, no tailwind-merge). */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Format a Date (or date string) as relative time (e.g. "3d ago"). */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = now.getTime() - d.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 5) return `${diffWeeks}w ago`;
  return `${diffMonths}mo ago`;
}

/** Format a Date (or date string) as locale date-time string. */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString();
}

/** Format a Date (or date string) as locale date string. */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString();
}

/** Simple currency formatter. */
export function formatCurrency(
  amount: number,
  currency = "EUR",
  locale = "de-DE"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

// ============================================================
// Badge color maps — exported so consumers can override if needed
// ============================================================

/** Status badge colors (Tailwind classes). Keyed by status string. */
export const STATUS_BADGE_COLORS: Record<string, string> = {
  lead: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300",
  contacted:
    "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300",
  negotiating:
    "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300",
  signed_up:
    "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300",
  active:
    "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300",
  api_connected:
    "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300",
  inactive:
    "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300",
};

/** Type badge colors (Tailwind classes). Keyed by partner type string. */
export const TYPE_BADGE_COLORS: Record<string, string> = {
  shop: "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300",
  influencer:
    "bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300",
  blogger:
    "bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300",
  review_site:
    "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300",
  affiliate:
    "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300",
  other: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300",
};

/** Outreach response status badge colors. */
export const RESPONSE_BADGE_COLORS: Record<string, string> = {
  sent: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300",
  opened:
    "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300",
  replied:
    "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300",
  converted:
    "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300",
  bounced:
    "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300",
  no_response:
    "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300",
};

/** Pipeline stage colors for the horizontal funnel view. */
export const PIPELINE_STAGE_COLORS: Record<
  string,
  {
    bgColor: string;
    textColor: string;
    borderColor: string;
    activeBg: string;
  }
> = {
  lead: {
    bgColor: "bg-gray-100 dark:bg-gray-800",
    textColor: "text-gray-700 dark:text-gray-300",
    borderColor: "border-gray-300 dark:border-gray-600",
    activeBg:
      "bg-gray-200 dark:bg-gray-700 ring-2 ring-gray-400 dark:ring-gray-500",
  },
  contacted: {
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    textColor: "text-blue-700 dark:text-blue-300",
    borderColor: "border-blue-300 dark:border-blue-700",
    activeBg:
      "bg-blue-100 dark:bg-blue-900/40 ring-2 ring-blue-400 dark:ring-blue-500",
  },
  negotiating: {
    bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
    textColor: "text-yellow-700 dark:text-yellow-300",
    borderColor: "border-yellow-300 dark:border-yellow-700",
    activeBg:
      "bg-yellow-100 dark:bg-yellow-900/40 ring-2 ring-yellow-400 dark:ring-yellow-500",
  },
  signed_up: {
    bgColor: "bg-purple-50 dark:bg-purple-900/20",
    textColor: "text-purple-700 dark:text-purple-300",
    borderColor: "border-purple-300 dark:border-purple-700",
    activeBg:
      "bg-purple-100 dark:bg-purple-900/40 ring-2 ring-purple-400 dark:ring-purple-500",
  },
  active: {
    bgColor: "bg-green-50 dark:bg-green-900/20",
    textColor: "text-green-700 dark:text-green-300",
    borderColor: "border-green-300 dark:border-green-700",
    activeBg:
      "bg-green-100 dark:bg-green-900/40 ring-2 ring-green-400 dark:ring-green-500",
  },
  api_connected: {
    bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
    textColor: "text-emerald-700 dark:text-emerald-300",
    borderColor: "border-emerald-300 dark:border-emerald-700",
    activeBg:
      "bg-emerald-100 dark:bg-emerald-900/40 ring-2 ring-emerald-400 dark:ring-emerald-500",
  },
  inactive: {
    bgColor: "bg-red-50 dark:bg-red-900/20",
    textColor: "text-red-700 dark:text-red-300",
    borderColor: "border-red-300 dark:border-red-700",
    activeBg:
      "bg-red-100 dark:bg-red-900/40 ring-2 ring-red-400 dark:ring-red-500",
  },
};

/** Pipeline status colors for the detail page step indicator. */
export const PIPELINE_DETAIL_COLORS: Record<
  string,
  { active: string; inactive: string; connector: string }
> = {
  lead: {
    active: "bg-gray-600 text-white border-gray-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-gray-400",
  },
  contacted: {
    active: "bg-blue-600 text-white border-blue-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-blue-400",
  },
  negotiating: {
    active: "bg-yellow-500 text-white border-yellow-500",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-yellow-400",
  },
  signed_up: {
    active: "bg-purple-600 text-white border-purple-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-purple-400",
  },
  active: {
    active: "bg-green-600 text-white border-green-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-green-400",
  },
  api_connected: {
    active: "bg-emerald-600 text-white border-emerald-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-emerald-400",
  },
  inactive: {
    active: "bg-red-600 text-white border-red-600",
    inactive:
      "bg-gray-50 dark:bg-primary-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-primary-600",
    connector: "bg-red-400",
  },
};

/** Simple HTML sanitizer: strips script tags. For preview only. */
export function sanitizeHtmlPreview(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "");
}
