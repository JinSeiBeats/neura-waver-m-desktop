import { JsonLd } from "./JsonLd";

export interface WebSiteJsonLdProps {
  /** Website name */
  name: string;
  /** Website base URL */
  url: string;
  /**
   * URL template for site search, with `{search_term_string}` placeholder.
   * @example "https://example.com/search?q={search_term_string}"
   */
  searchUrlTemplate?: string;
  /** Brief description of the website */
  description?: string;
  /** Language(s) the website is available in (BCP 47 codes) */
  inLanguage?: string | string[];
}

/**
 * Renders WebSite JSON-LD structured data, optionally with a SearchAction.
 *
 * @example
 * ```tsx
 * <WebSiteJsonLd
 *   name="My Site"
 *   url="https://example.com"
 *   searchUrlTemplate="https://example.com/search?q={search_term_string}"
 * />
 * ```
 */
export function WebSiteJsonLd({
  name,
  url,
  searchUrlTemplate,
  description,
  inLanguage,
}: WebSiteJsonLdProps) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url,
    ...(description && { description }),
    ...(inLanguage && { inLanguage }),
  };

  if (searchUrlTemplate) {
    data.potentialAction = {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: searchUrlTemplate,
      },
      "query-input": "required name=search_term_string",
    };
  }

  return <JsonLd data={data} />;
}
