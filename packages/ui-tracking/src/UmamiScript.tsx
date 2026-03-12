"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { useConsentStore } from "@mw/shared-lib/stores/consent";

export function UmamiScript() {
  const { preferences, hasConsented } = useConsentStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !hasConsented || !preferences.analytics) return null;

  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

  if (!umamiUrl || !websiteId) return null;

  return (
    <Script
      defer
      src={`${umamiUrl}/script.js`}
      data-website-id={websiteId}
      strategy="afterInteractive"
    />
  );
}
