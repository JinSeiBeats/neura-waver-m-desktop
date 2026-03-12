"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { useConsentStore } from "@mw/shared-lib/stores/consent";

interface ThirdPartyScript {
  id: number;
  name: string;
  slug: string;
  category: "necessary" | "analytics" | "marketing";
  scriptSrc: string | null;
  scriptInline: string | null;
  scriptAttributes: Record<string, string> | null;
  loadStrategy: "beforeInteractive" | "afterInteractive" | "lazyOnload";
  isActive: boolean;
  sortOrder: number;
}

export function ScriptManager() {
  const { preferences, hasConsented } = useConsentStore();
  const [scripts, setScripts] = useState<ThirdPartyScript[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchScripts() {
      try {
        const res = await fetch("/api/consent/scripts");
        if (res.ok) {
          const data = await res.json();
          setScripts(data.scripts || []);
        }
      } catch (err) {
        console.error("Failed to fetch consent scripts:", err);
      }
    }

    fetchScripts();
  }, []);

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
