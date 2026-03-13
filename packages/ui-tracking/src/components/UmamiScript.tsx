"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { useConsentStoreContext } from "@mw/ui-consent";

export interface UmamiScriptProps {
  /**
   * Base URL of the Umami instance (e.g. "https://analytics.example.com").
   * Falls back to `process.env.NEXT_PUBLIC_UMAMI_URL` if not provided.
   */
  umamiUrl?: string;
  /**
   * Website ID registered in Umami.
   * Falls back to `process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID` if not provided.
   */
  websiteId?: string;
}

/**
 * Consent-aware Umami analytics script loader.
 *
 * Only renders the `<Script>` tag when the user has granted analytics
 * consent. Reads consent state from the nearest `<ConsentStoreProvider>`.
 */
export function UmamiScript({ umamiUrl, websiteId }: UmamiScriptProps) {
  const useStore = useConsentStoreContext();
  const { preferences, hasConsented } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !hasConsented || !preferences.analytics) return null;

  const resolvedUrl = umamiUrl || process.env.NEXT_PUBLIC_UMAMI_URL;
  const resolvedId = websiteId || process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

  if (!resolvedUrl || !resolvedId) return null;

  return (
    <Script
      defer
      src={`${resolvedUrl}/script.js`}
      data-website-id={resolvedId}
      strategy="afterInteractive"
    />
  );
}
