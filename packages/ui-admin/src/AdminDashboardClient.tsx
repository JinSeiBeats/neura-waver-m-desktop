"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import { GuidedFlowContainer } from "./guided-flow/GuidedFlowContainer";
import type {
  FlowCategory,
  FlowQuickAction,
  GuidedFlowTranslations,
} from "@mw/shared-lib/types/admin-guided-flow";
import type { AdminNavItem } from "@mw/shared-lib/types/admin";

interface AdminDashboardClientProps {
  children: ReactNode;
  flowCategories: FlowCategory[];
  navItems: AdminNavItem[];
  locale: string;
  translations: GuidedFlowTranslations;
  userName?: string;
  quickActions?: FlowQuickAction[];
}

export function AdminDashboardClient({
  children,
  flowCategories,
  navItems,
  locale,
  translations,
  userName,
  quickActions,
}: AdminDashboardClientProps) {
  const { zenMode, _hydrated } = useAdminNavStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't flash wrong content — wait for hydration
  if (!mounted || !_hydrated) {
    return <>{children}</>;
  }

  // Zen mode = always guided flow, classic = always classic dashboard
  return (
    <div>
      {zenMode ? (
        <GuidedFlowContainer
          categories={flowCategories}
          navItems={navItems}
          locale={locale}
          translations={translations}
          userName={userName}
          quickActions={quickActions}
        />
      ) : (
        children
      )}
    </div>
  );
}
