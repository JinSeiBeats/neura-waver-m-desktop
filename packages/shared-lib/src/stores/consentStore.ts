import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

/** Current consent banner version -- bump when consent text/categories change. */
const CONSENT_VERSION = "1.0";

/** Get or create a persistent anonymous ID for consent tracking. */
function getAnonymousId(): string {
  const key = "finder-consent-anon-id";
  let id = typeof window !== "undefined" ? localStorage.getItem(key) : null;
  if (!id) {
    id = crypto.randomUUID();
    if (typeof window !== "undefined") {
      localStorage.setItem(key, id);
    }
  }
  return id;
}

interface ConsentStore {
  preferences: ConsentPreferences;
  hasConsented: boolean;
  consentDate: string | null;

  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (prefs: Partial<Omit<ConsentPreferences, "necessary">>) => void;
  resetConsent: () => void;
  recordConsent: (
    action: "accept_all" | "reject_all" | "custom" | "revoke",
    preferences: ConsentPreferences
  ) => void;
}

export const useConsentStore = create<ConsentStore>()(
  persist(
    (set) => ({
      preferences: {
        necessary: true,
        analytics: false,
        marketing: false,
      },
      hasConsented: false,
      consentDate: null,

      acceptAll: () =>
        set({
          preferences: { necessary: true, analytics: true, marketing: true },
          hasConsented: true,
          consentDate: new Date().toISOString(),
        }),

      rejectAll: () =>
        set({
          preferences: { necessary: true, analytics: false, marketing: false },
          hasConsented: true,
          consentDate: new Date().toISOString(),
        }),

      savePreferences: (prefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...prefs, necessary: true },
          hasConsented: true,
          consentDate: new Date().toISOString(),
        })),

      resetConsent: () =>
        set({
          preferences: { necessary: true, analytics: false, marketing: false },
          hasConsented: false,
          consentDate: null,
        }),

      recordConsent: (action, preferences) => {
        // Fire-and-forget POST to the consent audit endpoint
        fetch("/api/consent/record", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            preferences,
            consentVersion: CONSENT_VERSION,
            anonymousId: getAnonymousId(),
          }),
        }).catch((err) => {
          // Consent recording is best-effort; never block the user
          console.error("Failed to record consent:", err);
        });
      },
    }),
    {
      name: "finder-consent",
      partialize: (state) => ({
        preferences: state.preferences,
        hasConsented: state.hasConsented,
        consentDate: state.consentDate,
      }),
    }
  )
);
