/**
 * Base JSON-LD component that renders structured data as a <script> tag.
 * All specific JSON-LD components (Product, Organization, etc.) build on this.
 */

export interface JsonLdProps {
  /** The structured data object to serialize. Must include @context and @type. */
  data: Record<string, unknown>;
}

/**
 * Renders a JSON-LD structured data script tag.
 *
 * @example
 * ```tsx
 * <JsonLd data={{
 *   "@context": "https://schema.org",
 *   "@type": "Product",
 *   name: "My Product",
 * }} />
 * ```
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/<\//g, "<\\/"),
      }}
    />
  );
}
