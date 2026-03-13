"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UseConsentStore } from "./types";

const ConsentStoreContext = createContext<UseConsentStore | null>(null);

/**
 * Provides a consent store instance to all `@mw/ui-consent` components
 * in the subtree. Each consuming repo creates its own store via a
 * factory (e.g. `createConsentStore` from `@mw/ui-shared`) and passes
 * the resulting hook here.
 *
 * @example
 * ```tsx
 * import { ConsentStoreProvider } from "@mw/ui-consent/provider";
 * import { useConsentStore } from "@/stores/consentStore";
 *
 * export function Providers({ children }) {
 *   return (
 *     <ConsentStoreProvider store={useConsentStore}>
 *       {children}
 *     </ConsentStoreProvider>
 *   );
 * }
 * ```
 */
export function ConsentStoreProvider({
  store,
  children,
}: {
  store: UseConsentStore;
  children: ReactNode;
}) {
  return (
    <ConsentStoreContext.Provider value={store}>
      {children}
    </ConsentStoreContext.Provider>
  );
}

/**
 * Internal hook used by `@mw/ui-consent` components to read from the
 * consent store provided by the nearest `<ConsentStoreProvider>`.
 *
 * Throws if used outside a provider.
 */
export function useConsentStoreContext(): UseConsentStore {
  const store = useContext(ConsentStoreContext);
  if (!store) {
    throw new Error(
      "[@mw/ui-consent] useConsentStoreContext must be used within a <ConsentStoreProvider>. " +
        "Wrap your app with <ConsentStoreProvider store={useConsentStore}> to provide a consent store.",
    );
  }
  return store;
}
