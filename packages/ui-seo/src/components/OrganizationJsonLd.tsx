import { JsonLd } from "./JsonLd";

export interface OrganizationJsonLdProps {
  /** Organization name */
  name: string;
  /** Organization website URL */
  url: string;
  /** URL to the organization's logo image */
  logo?: string;
  /** Social media profile URLs */
  sameAs?: string[];
  /** Contact point(s) for the organization */
  contactPoint?: {
    telephone?: string;
    contactType: string;
    email?: string;
    areaServed?: string | string[];
    availableLanguage?: string | string[];
  }[];
  /** Brief description of the organization */
  description?: string;
}

/**
 * Renders Organization JSON-LD structured data.
 *
 * @example
 * ```tsx
 * <OrganizationJsonLd
 *   name="Acme Corp"
 *   url="https://acme.com"
 *   logo="https://acme.com/logo.png"
 *   sameAs={["https://twitter.com/acme", "https://github.com/acme"]}
 * />
 * ```
 */
export function OrganizationJsonLd({
  name,
  url,
  logo,
  sameAs,
  contactPoint,
  description,
}: OrganizationJsonLdProps) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    ...(logo && { logo }),
    ...(description && { description }),
    ...(sameAs && sameAs.length > 0 && { sameAs }),
    ...(contactPoint &&
      contactPoint.length > 0 && {
        contactPoint: contactPoint.map((cp) => ({
          "@type": "ContactPoint",
          ...cp,
        })),
      }),
  };

  return <JsonLd data={data} />;
}
