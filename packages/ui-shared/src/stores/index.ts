// Compare store (factory — each repo creates its own typed instance)
export { createCompareStore } from "./compareStore";
export type { CompareItem, CompareStore, CreateCompareStoreOptions } from "./compareStore";

// Consent store (factory — each repo configures its own storage keys)
export { createConsentStore } from "./consentStore";
export type { ConsentPreferences, ConsentStore, CreateConsentStoreOptions } from "./consentStore";

// Design panel store (singleton — identical across all repos)
export { useDesignPanelStore } from "./designPanelStore";
export type { DesignPanelState } from "./designPanelStore";

// Email store (singleton — identical across all repos)
export { useEmailStore } from "./emailStore";
export type {
  EmailFolder,
  EmailState,
  SerializedThread,
  FolderCounts,
  ComposeState,
} from "./emailStore";

// Toast store (singleton — identical across all repos)
export { useToastStore, toast } from "./toastStore";
export type { Toast, ToastState } from "./toastStore";
