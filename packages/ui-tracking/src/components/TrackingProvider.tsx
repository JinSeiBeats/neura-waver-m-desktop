"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useConsentStoreContext } from "@mw/ui-consent";
import type { TrackingClient } from "../types";

export interface TrackingProviderProps {
  children: ReactNode;
  /**
   * A tracking client instance created via `createTrackingClient`.
   * The provider will call `initTracking` / `destroyTracking` based
   * on consent state, and `trackPageview` on SPA navigation.
   */
  tracker: TrackingClient;
}

/**
 * Client component that manages the tracking lifecycle.
 *
 * - Initialises tracking when analytics consent is granted.
 * - Tears down tracking when consent is revoked.
 * - Tracks SPA page views on pathname changes.
 * - Flushes events on unmount.
 *
 * Requires a `<ConsentStoreProvider>` ancestor (from `@mw/ui-consent`).
 */
export function TrackingProvider({ children, tracker }: TrackingProviderProps) {
  const pathname = usePathname();
  const useStore = useConsentStoreContext();
  const { preferences, hasConsented } = useStore();
  const prevPathname = useRef<string | null>(null);
  const trackingActive = useRef(false);

  const analyticsEnabled = hasConsented && preferences.analytics;

  // Initialize or tear down tracking based on consent state
  useEffect(() => {
    if (analyticsEnabled) {
      tracker.initTracking();
      trackingActive.current = true;
    } else if (trackingActive.current) {
      tracker.destroyTracking();
      trackingActive.current = false;
    }
  }, [analyticsEnabled, tracker]);

  // Track SPA navigation (pathname changes)
  useEffect(() => {
    if (!analyticsEnabled) return;
    if (!trackingActive.current) return;

    // Skip the initial mount (initTracking already tracks it)
    if (prevPathname.current === null) {
      prevPathname.current = pathname;
      return;
    }

    // Only track if pathname actually changed
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      tracker.trackPageview();
    }
  }, [pathname, analyticsEnabled, tracker]);

  // Flush events on unmount
  useEffect(() => {
    return () => {
      tracker.flushEvents();
    };
  }, [tracker]);

  return <>{children}</>;
}
