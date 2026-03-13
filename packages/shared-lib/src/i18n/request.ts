import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import type { RequestConfigOptions } from "./types";

/**
 * Creates a next-intl request config using the shared routing.
 * Consuming repos call this once in their src/i18n/request.ts.
 *
 * @example
 * // src/i18n/request.ts in a consuming repo:
 * import { createSharedRequestConfig } from "@mw/shared-lib/i18n";
 * export default createSharedRequestConfig({
 *   getMessages: (locale) => import(`../../messages/${locale}.json`),
 * });
 */
export function createSharedRequestConfig(options: RequestConfigOptions) {
  return getRequestConfig(async ({ requestLocale }) => {
    let locale = await requestLocale;

    // Ensure that a valid locale is used
    if (
      !locale ||
      !routing.locales.includes(locale as (typeof routing.locales)[number])
    ) {
      locale = routing.defaultLocale;
    }

    // Fall back to default locale if message file doesn't exist
    const messages = await options
      .getMessages(locale)
      .catch(() => options.getMessages(routing.defaultLocale));

    return {
      locale,
      messages: messages.default,
    };
  });
}
