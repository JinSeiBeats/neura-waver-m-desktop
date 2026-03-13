/**
 * Shared i18n configuration for all finder ecosystem repos.
 * Single source of truth for locale definitions.
 */

export const locales = [
  "de",
  "en",
  "fr",
  "es",
  "it",
  "nl",
  "pl",
  "pt",
  "cs",
  "sv",
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "de";

export const localeNames: Record<Locale, string> = {
  de: "Deutsch",
  en: "English",
  fr: "Français",
  es: "Español",
  it: "Italiano",
  nl: "Nederlands",
  pl: "Polski",
  pt: "Português",
  cs: "Čeština",
  sv: "Svenska",
};

export const localeFlags: Record<Locale, string> = {
  de: "DE",
  en: "EN",
  fr: "FR",
  es: "ES",
  it: "IT",
  nl: "NL",
  pl: "PL",
  pt: "PT",
  cs: "CZ",
  sv: "SE",
};

/**
 * Checks if a string is a valid locale.
 */
export function isValidLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
