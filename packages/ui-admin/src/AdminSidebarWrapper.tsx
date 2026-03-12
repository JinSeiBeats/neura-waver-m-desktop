"use client";

import { type ReactNode } from "react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";

interface AdminSidebarWrapperProps {
  children: ReactNode;
  className?: string;
}

export function AdminSidebarWrapper({
  children,
  className = "",
}: AdminSidebarWrapperProps) {
  const zenMode = useAdminNavStore((s) => s.zenMode);

  return (
    <aside
      data-zen-mode={zenMode}
      className={`${zenMode ? "w-0" : "w-64"} transition-all duration-300 ease-in-out overflow-hidden flex-shrink-0 ${className}`}
    >
      <div className="w-64 h-full">{children}</div>
    </aside>
  );
}
