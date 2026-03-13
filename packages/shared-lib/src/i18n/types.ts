/**
 * Shared i18n types for the finder ecosystem.
 */

import type { Locale } from "./config";

/**
 * A record keyed by locale, used for locale-indexed data (e.g. SEO metadata).
 */
export type LocaleRecord<T> = Record<Locale, T>;

/**
 * Translation messages object — nested string records.
 */
export type Messages = Record<string, string | Record<string, unknown>>;

/**
 * Options for creating a routing config.
 */
export interface RoutingOptions {
  /** Override the default locale (defaults to "de"). */
  defaultLocale?: Locale;
  /** Override the locale prefix strategy (defaults to "always"). */
  localePrefix?: "always" | "as-needed" | "never";
}

/**
 * Options for creating a request config.
 */
export interface RequestConfigOptions {
  /**
   * Function to dynamically import locale message files.
   * Example: (locale) => import(`../../messages/${locale}.json`)
   */
  getMessages: (locale: string) => Promise<{ default: Messages }>;
}
