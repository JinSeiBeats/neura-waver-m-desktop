import { JsonLd } from "./JsonLd";

// ---------------------------------------------------------------------------
// Offer types
// ---------------------------------------------------------------------------

export type AvailabilityStatus =
  | "in_stock"
  | "out_of_stock"
  | "low_stock"
  | "preorder"
  | "discontinued";

const AVAILABILITY_MAP: Record<AvailabilityStatus, string> = {
  in_stock: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
  low_stock: "https://schema.org/LimitedAvailability",
  preorder: "https://schema.org/PreOrder",
  discontinued: "https://schema.org/Discontinued",
};

export interface ProductOffer {
  /** URL to the offer page */
  url: string;
  /** Price in the smallest currency unit (e.g. cents). Divided by 100 for display. */
  priceCents: number;
  /** ISO 4217 currency code (default: "EUR") */
  currency?: string;
  /** Stock availability status */
  availability?: AvailabilityStatus;
  /** Seller / shop name */
  sellerName?: string;
  /** Seller website URL */
  sellerUrl?: string;
  /** Shipping cost in smallest currency unit (cents). Omit if unknown. */
  shippingCostCents?: number;
  /** ISO date string of when the offer was last verified */
  lastVerifiedAt?: string | Date;
}

// ---------------------------------------------------------------------------
// Property types
// ---------------------------------------------------------------------------

export interface ProductProperty {
  /** Property display name (e.g. "Diameter", "Print Temperature") */
  name: string;
  /** Property value (string or number) */
  value: string | number;
  /** UN/CEFACT unit code (e.g. "MMT", "CEL", "GRM") */
  unitCode?: string;
}

// ---------------------------------------------------------------------------
// Main props
// ---------------------------------------------------------------------------

export interface ProductJsonLdProps {
  /** Product display name */
  name: string;
  /** Product description */
  description?: string;
  /** Product image URL(s) */
  images?: string | string[];
  /** SKU or product identifier */
  sku?: string;
  /** Brand name */
  brand?: string;
  /** Manufacturer name (defaults to brand if omitted) */
  manufacturer?: string;
  /** Product category (e.g. "3D Printer Filament > PLA") */
  category?: string;
  /** Material type */
  material?: string;
  /** Product weight in grams */
  weightGrams?: number;
  /** Additional structured properties */
  additionalProperties?: ProductProperty[];
  /** Aggregate rating (1-5 scale) */
  rating?: {
    value: number;
    reviewCount: number;
    bestRating?: number;
    worstRating?: number;
  };
  /** Product offers / pricing */
  offers?: ProductOffer[];
  /** Default currency for aggregate offer (default: "EUR") */
  defaultCurrency?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function resolveAvailability(status?: AvailabilityStatus): string {
  return AVAILABILITY_MAP[status ?? "in_stock"];
}

function buildOfferSchema(offer: ProductOffer) {
  const schema: Record<string, unknown> = {
    "@type": "Offer",
    url: offer.url,
    priceCurrency: offer.currency ?? "EUR",
    price: (offer.priceCents / 100).toFixed(2),
    availability: resolveAvailability(offer.availability),
  };

  if (offer.sellerName) {
    schema.seller = {
      "@type": "Organization",
      name: offer.sellerName,
      ...(offer.sellerUrl && { url: offer.sellerUrl }),
    };
  }

  if (offer.shippingCostCents != null) {
    schema.shippingDetails = {
      "@type": "OfferShippingDetails",
      shippingRate: {
        "@type": "MonetaryAmount",
        value: (offer.shippingCostCents / 100).toFixed(2),
        currency: offer.currency ?? "EUR",
      },
    };
  }

  if (offer.lastVerifiedAt) {
    const date =
      typeof offer.lastVerifiedAt === "string"
        ? new Date(offer.lastVerifiedAt)
        : offer.lastVerifiedAt;
    schema.priceValidUntil = new Date(date.getTime() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
  }

  return schema;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Renders Product JSON-LD structured data.
 *
 * This is a generic, repo-agnostic component. All product-specific details
 * (filament diameter, resin viscosity, machine type, etc.) are passed via
 * the `additionalProperties` prop.
 *
 * @example
 * ```tsx
 * <ProductJsonLd
 *   name="Prusament PLA Galaxy Black"
 *   description="High-quality PLA filament"
 *   brand="Prusa Research"
 *   category="3D Printer Filament > PLA"
 *   material="PLA"
 *   sku="pla-galaxy-black"
 *   images={["https://example.com/img1.jpg"]}
 *   additionalProperties={[
 *     { name: "Diameter", value: 1.75, unitCode: "MMT" },
 *     { name: "Print Temperature", value: "200-220", unitCode: "CEL" },
 *   ]}
 *   rating={{ value: 4.8, reviewCount: 120 }}
 *   offers={[
 *     {
 *       url: "https://shop.example.com/pla",
 *       priceCents: 2499,
 *       currency: "EUR",
 *       availability: "in_stock",
 *       sellerName: "Example Shop",
 *       sellerUrl: "https://shop.example.com",
 *     },
 *   ]}
 * />
 * ```
 */
export function ProductJsonLd({
  name,
  description,
  images,
  sku,
  brand,
  manufacturer,
  category,
  material,
  weightGrams,
  additionalProperties,
  rating,
  offers,
  defaultCurrency = "EUR",
}: ProductJsonLdProps) {
  // Normalize images to array
  const imageUrls = images
    ? Array.isArray(images)
      ? images
      : [images]
    : undefined;

  // Build additional properties
  const props: Record<string, unknown>[] = [];
  if (additionalProperties) {
    for (const prop of additionalProperties) {
      const entry: Record<string, unknown> = {
        "@type": "PropertyValue",
        name: prop.name,
        value: prop.value,
      };
      if (prop.unitCode) entry.unitCode = prop.unitCode;
      props.push(entry);
    }
  }

  // Build offers
  let offersSchema: Record<string, unknown> | undefined;
  if (offers && offers.length > 0) {
    const validOffers = offers.filter((o) => o.priceCents > 0);
    if (validOffers.length > 1) {
      const prices = validOffers.map((o) => o.priceCents);
      offersSchema = {
        "@type": "AggregateOffer",
        priceCurrency: defaultCurrency,
        lowPrice: (Math.min(...prices) / 100).toFixed(2),
        highPrice: (Math.max(...prices) / 100).toFixed(2),
        offerCount: validOffers.length,
        offers: validOffers.map(buildOfferSchema),
      };
    } else if (validOffers.length === 1) {
      offersSchema = buildOfferSchema(validOffers[0]);
    }
  }

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    ...(description && { description }),
    ...(imageUrls && imageUrls.length > 0 && { image: imageUrls }),
    ...(sku && { sku }),
    ...(brand && {
      brand: { "@type": "Brand", name: brand },
    }),
    ...(manufacturer && {
      manufacturer: { "@type": "Organization", name: manufacturer },
    }),
    ...(!manufacturer &&
      brand && {
        manufacturer: { "@type": "Organization", name: brand },
      }),
    ...(category && { category }),
    ...(material && { material }),
    ...(weightGrams && {
      weight: {
        "@type": "QuantitativeValue",
        value: weightGrams,
        unitCode: "GRM",
      },
    }),
    ...(props.length > 0 && { additionalProperty: props }),
    ...(rating &&
      rating.reviewCount > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: rating.value,
          reviewCount: rating.reviewCount,
          bestRating: rating.bestRating ?? 5,
          worstRating: rating.worstRating ?? 1,
        },
      }),
    ...(offersSchema && { offers: offersSchema }),
  };

  return <JsonLd data={data} />;
}
