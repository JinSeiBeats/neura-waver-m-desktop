"use client";

import { useEffect } from "react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";

export function FocusModeController() {
  const zenMode = useAdminNavStore((s) => s.zenMode);
  const sidebarMode = useAdminNavStore((s) => s.sidebarMode);
  const cycleSidebarMode = useAdminNavStore((s) => s.cycleSidebarMode);

  // Sync data attributes to <html> for CSS targeting
  useEffect(() => {
    document.documentElement.setAttribute("data-zen-mode", String(zenMode));
    document.documentElement.setAttribute("data-sidebar-mode", sidebarMode);
  }, [zenMode, sidebarMode]);

  // Register Ctrl+Shift+F (sidebar mode cycle)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.shiftKey && e.key === "F") {
        e.preventDefault();
        cycleSidebarMode();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cycleSidebarMode]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      document.documentElement.removeAttribute("data-zen-mode");
      document.documentElement.removeAttribute("data-sidebar-mode");
    };
  }, []);

  return null;
}
