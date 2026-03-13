import { JsonLd } from "./JsonLd";

export interface ArticleJsonLdProps {
  /** Article headline / title */
  headline: string;
  /** Article body or description summary */
  description?: string;
  /** Article image URL(s) */
  images?: string | string[];
  /** ISO 8601 date string for publication date */
  datePublished: string;
  /** ISO 8601 date string for last modification */
  dateModified?: string;
  /** Author name(s) */
  authors: string | string[];
  /** Publisher organization name */
  publisherName: string;
  /** Publisher logo URL */
  publisherLogo?: string;
  /** Canonical URL of the article */
  url?: string;
  /**
   * Schema.org article type.
   * @default "Article"
   */
  type?: "Article" | "NewsArticle" | "BlogPosting" | "TechArticle";
  /** Language of the article (BCP 47 code) */
  inLanguage?: string;
}

/**
 * Renders Article JSON-LD structured data.
 *
 * @example
 * ```tsx
 * <ArticleJsonLd
 *   headline="How to Choose 3D Printer Filament"
 *   description="A comprehensive guide..."
 *   datePublished="2025-01-15"
 *   authors="Jane Doe"
 *   publisherName="Filament Finder"
 *   publisherLogo="https://example.com/logo.png"
 *   type="BlogPosting"
 * />
 * ```
 */
export function ArticleJsonLd({
  headline,
  description,
  images,
  datePublished,
  dateModified,
  authors,
  publisherName,
  publisherLogo,
  url,
  type = "Article",
  inLanguage,
}: ArticleJsonLdProps) {
  const authorList = Array.isArray(authors) ? authors : [authors];
  const imageUrls = images
    ? Array.isArray(images)
      ? images
      : [images]
    : undefined;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": type,
    headline,
    ...(description && { description }),
    ...(imageUrls && imageUrls.length > 0 && { image: imageUrls }),
    datePublished,
    ...(dateModified && { dateModified }),
    ...(url && { mainEntityOfPage: { "@type": "WebPage", "@id": url } }),
    ...(inLanguage && { inLanguage }),
    author: authorList.map((name) => ({
      "@type": "Person",
      name,
    })),
    publisher: {
      "@type": "Organization",
      name: publisherName,
      ...(publisherLogo && {
        logo: {
          "@type": "ImageObject",
          url: publisherLogo,
        },
      }),
    },
  };

  return <JsonLd data={data} />;
}
