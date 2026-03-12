import { JsonLd } from "./JsonLd";

export interface BreadcrumbItem {
  /** Display name for this breadcrumb level */
  name: string;
  /** Full URL for this breadcrumb level */
  url: string;
}

export interface BreadcrumbJsonLdProps {
  /** Ordered list of breadcrumb items (root first) */
  items: BreadcrumbItem[];
}

/**
 * Renders BreadcrumbList JSON-LD structured data.
 *
 * @example
 * ```tsx
 * <BreadcrumbJsonLd items={[
 *   { name: "Home", url: "https://example.com" },
 *   { name: "Products", url: "https://example.com/products" },
 *   { name: "Widget", url: "https://example.com/products/widget" },
 * ]} />
 * ```
 */
export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <JsonLd data={data} />;
}
