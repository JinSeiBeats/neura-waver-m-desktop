/**
 * Consent preference categories.
 *
 * `necessary` is always true and cannot be toggled by the user.
 */
export interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

/**
 * Shape of a Zustand consent store.
 *
 * Consuming repos create their own store instance (via a factory such as
 * `createConsentStore` from `@mw/ui-shared`) and provide it through
 * `<ConsentStoreProvider>`. All `@mw/ui-consent` components read from
 * this context so they are not coupled to a particular store singleton.
 */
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
    preferences: ConsentPreferences,
  ) => void;
}

/**
 * A Zustand `useBoundStore` hook that returns the ConsentStore.
 */
export type UseConsentStore = {
  (): ConsentStore;
  getState: () => ConsentStore;
};

/**
 * Third-party script descriptor, typically fetched from an API endpoint.
 */
export interface ThirdPartyScript {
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
