"use client";

import type { ReactNode } from "react";

type SectionVariant = "stats" | "favorites" | "recent" | "actions" | "activity" | "default";

const VARIANT_STYLES: Record<SectionVariant, { border: string; bg: string }> = {
  stats: { border: "border-l-blue-400", bg: "bg-blue-50/30 dark:bg-blue-900/10" },
  favorites: { border: "border-l-yellow-400", bg: "bg-yellow-50/30 dark:bg-yellow-900/10" },
  recent: { border: "border-l-gray-400 dark:border-l-gray-500", bg: "bg-gray-50/30 dark:bg-gray-800/20" },
  actions: { border: "border-l-orange-400", bg: "bg-orange-50/30 dark:bg-orange-900/10" },
  activity: { border: "border-l-green-400", bg: "bg-green-50/30 dark:bg-green-900/10" },
  default: { border: "border-l-gray-200 dark:border-l-gray-700", bg: "" },
};

interface DashboardSectionProps {
  variant?: SectionVariant;
  children: ReactNode;
  className?: string;
}

export function DashboardSection({
  variant = "default",
  children,
  className,
}: DashboardSectionProps) {
  const styles = VARIANT_STYLES[variant];
  return (
    <div
      className={`border-l-4 ${styles.border} ${styles.bg} rounded-r-xl pl-4 py-1 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
