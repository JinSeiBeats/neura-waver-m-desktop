"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { useConsentStoreContext } from "../ConsentStoreProvider";
import type { ThirdPartyScript } from "../types";

export interface ScriptManagerProps {
  /**
   * API endpoint that returns `{ scripts: ThirdPartyScript[] }`.
   * @default "/api/consent/scripts"
   */
  scriptsEndpoint?: string;
}

/**
 * Consent-aware third-party script loader.
 * Fetches script definitions from an API endpoint and conditionally
 * renders `<Script>` tags based on the user's consent preferences.
 *
 * Requires a `<ConsentStoreProvider>` ancestor.
 */
export function ScriptManager({
  scriptsEndpoint = "/api/consent/scripts",
}: ScriptManagerProps) {
  const useStore = useConsentStoreContext();
  const { preferences, hasConsented } = useStore();
  const [scripts, setScripts] = useState<ThirdPartyScript[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchScripts() {
      try {
        const res = await fetch(scriptsEndpoint);
        if (res.ok) {
          const data = await res.json();
          setScripts(data.scripts || []);
        }
      } catch (err) {
        console.error("Failed to fetch consent scripts:", err);
      }
    }

    fetchScripts();
  }, [scriptsEndpoint]);

  if (!mounted || !hasConsented) return null;

  // Filter scripts based on current consent preferences
  const allowedScripts = scripts.filter((script) => {
    if (script.category === "necessary") return true;
    if (script.category === "analytics") return preferences.analytics;
    if (script.category === "marketing") return preferences.marketing;
    return false;
  });

  return (
    <>
      {allowedScripts.map((script) => {
        const attrs: Record<string, string> = {};
        if (script.scriptAttributes) {
          for (const [key, value] of Object.entries(script.scriptAttributes)) {
            attrs[key] = value;
          }
        }

        if (script.scriptSrc) {
          return (
            <Script
              key={script.slug}
              src={script.scriptSrc}
              strategy={script.loadStrategy}
              {...attrs}
            />
          );
        }

        if (script.scriptInline) {
          return (
            <Script
              key={script.slug}
              id={`tps-${script.slug}`}
              strategy={script.loadStrategy}
              dangerouslySetInnerHTML={{ __html: script.scriptInline }}
              {...attrs}
            />
          );
        }

        return null;
      })}
    </>
  );
}
