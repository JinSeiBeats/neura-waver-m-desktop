"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useConsentStore } from "@mw/shared-lib/stores/consent";
import {
  initTracking,
  trackPageview,
  flushEvents,
  destroyTracking,
} from "@mw/shared-lib/tracking-client";

interface TrackingProviderProps {
  children: ReactNode;
}

/**
 * Client component that initializes tracking on mount,
 * tracks SPA navigation via pathname changes, and
 * listens for consent changes to enable/disable tracking.
 *
 * Renders children as a pass-through — no extra DOM elements.
 */
export function TrackingProvider({ children }: TrackingProviderProps) {
  const pathname = usePathname();
  const { preferences, hasConsented } = useConsentStore();
  const prevPathname = useRef<string | null>(null);
  const trackingActive = useRef(false);

  const analyticsEnabled = hasConsented && preferences.analytics;

  // Initialize or tear down tracking based on consent state
  useEffect(() => {
    if (analyticsEnabled) {
      initTracking();
      trackingActive.current = true;
    } else if (trackingActive.current) {
      // Consent was revoked — tear down
      destroyTracking();
      trackingActive.current = false;
    }
  }, [analyticsEnabled]);

  // Track SPA navigation (pathname changes)
  useEffect(() => {
    if (!analyticsEnabled) return;
    if (!trackingActive.current) return;

    // Skip the initial mount (useTracking hook or initTracking already tracks it)
    if (prevPathname.current === null) {
      prevPathname.current = pathname;
      return;
    }

    // Only track if pathname actually changed
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      trackPageview();
    }
  }, [pathname, analyticsEnabled]);

  // Flush events on unmount
  useEffect(() => {
    return () => {
      flushEvents();
    };
  }, []);

  return <>{children}</>;
}
