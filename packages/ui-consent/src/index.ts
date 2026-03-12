// Components
export { CookieConsent } from "./components/CookieConsent";
export type { CookieConsentProps } from "./components/CookieConsent";

export { CookieSettings } from "./components/CookieSettings";
export type { CookieSettingsProps } from "./components/CookieSettings";

export { ScriptManager } from "./components/ScriptManager";
export type { ScriptManagerProps } from "./components/ScriptManager";

// Provider
export { ConsentStoreProvider, useConsentStoreContext } from "./ConsentStoreProvider";

// Types
export type {
  ConsentPreferences,
  ConsentStore,
  UseConsentStore,
  ThirdPartyScript,
} from "./types";
