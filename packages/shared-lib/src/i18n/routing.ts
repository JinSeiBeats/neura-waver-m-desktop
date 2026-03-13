import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";
import { locales, defaultLocale } from "./config";
import type { RoutingOptions } from "./types";

/**
 * Creates a next-intl routing config using the shared locale definitions.
 * Consuming repos call this once and re-export the navigation helpers.
 *
 * @example
 * // src/i18n/routing.ts in a consuming repo:
 * export const { routing, Link, redirect, usePathname, useRouter, getPathname } =
 *   createSharedRouting();
 */
export function createSharedRouting(options?: RoutingOptions) {
  const routing = defineRouting({
    locales: [...locales],
    defaultLocale: options?.defaultLocale ?? defaultLocale,
    localePrefix: options?.localePrefix ?? "always",
  });

  const { Link, redirect, usePathname, useRouter, getPathname } =
    createNavigation(routing);

  return { routing, Link, redirect, usePathname, useRouter, getPathname };
}

/**
 * Default routing instance for direct usage.
 */
export const {
  routing,
  Link,
  redirect,
  usePathname,
  useRouter,
  getPathname,
} = createSharedRouting();
