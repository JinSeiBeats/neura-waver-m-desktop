/**
 * @mw/shared-lib/i18n — Shared i18n configuration for the finder ecosystem.
 *
 * Re-exports locale definitions, routing/request factories, and types.
 * Translation message files are available via `@mw/shared-lib/i18n/messages/en`
 * and `@mw/shared-lib/i18n/messages/de`.
 */

// Locale definitions
export {
  locales,
  defaultLocale,
  localeNames,
  localeFlags,
  isValidLocale,
  type Locale,
} from "./config";

// Types
export type {
  LocaleRecord,
  Messages,
  RoutingOptions,
  RequestConfigOptions,
} from "./types";

// Routing factory + default instance
export {
  createSharedRouting,
  routing,
  Link,
  redirect,
  usePathname,
  useRouter,
  getPathname,
} from "./routing";

// Request config factory
export { createSharedRequestConfig } from "./request";
