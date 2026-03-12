import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StoreApi, UseBoundStore } from "zustand";

export interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface ConsentStore {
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

export interface CreateConsentStoreOptions {
  /**
   * localStorage key for persistence, e.g. "filament-consent".
   */
  storageKey: string;
  /**
   * localStorage key for the anonymous consent-tracking ID,
   * e.g. "filament-consent-anon-id".
   */
  anonymousIdKey: string;
  /**
   * Consent banner version string. Bump when consent text/categories change.
   * @default "1.0"
   */
  consentVersion?: string;
  /**
   * API endpoint for recording consent events.
   * @default "/api/consent/record"
   */
  recordEndpoint?: string;
}

/** Get or create a persistent anonymous ID for consent tracking. */
function getAnonymousId(key: string): string {
  let id = typeof window !== "undefined" ? localStorage.getItem(key) : null;
  if (!id) {
    id = crypto.randomUUID();
    if (typeof window !== "undefined") {
      localStorage.setItem(key, id);
    }
  }
  return id;
}

/**
 * Factory that creates a typed Zustand consent store.
 *
 * @example
 * ```ts
 * import { createConsentStore } from "@mw/ui-shared/stores/consentStore";
 *
 * export const useConsentStore = createConsentStore({
 *   storageKey: "filament-consent",
 *   anonymousIdKey: "filament-consent-anon-id",
 * });
 * ```
 */
export function createConsentStore(
  options: CreateConsentStoreOptions
): UseBoundStore<StoreApi<ConsentStore>> {
  const {
    storageKey,
    anonymousIdKey,
    consentVersion = "1.0",
    recordEndpoint = "/api/consent/record",
  } = options;

  return create<ConsentStore>()(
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
          fetch(recordEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action,
              preferences,
              consentVersion,
              anonymousId: getAnonymousId(anonymousIdKey),
            }),
          }).catch((err) => {
            // Consent recording is best-effort; never block the user
            console.error("Failed to record consent:", err);
          });
        },
      }),
      {
        name: storageKey,
        partialize: (state) => ({
          preferences: state.preferences,
          hasConsented: state.hasConsented,
          consentDate: state.consentDate,
        }),
      }
    )
  );
}
