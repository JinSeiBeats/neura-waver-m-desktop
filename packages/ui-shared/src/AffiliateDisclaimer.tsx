"use client";

import { useTranslations } from "next-intl";
import { Info } from "lucide-react";

interface AffiliateDisclaimerProps {
  variant?: "inline" | "footer" | "card" | "full";
  className?: string;
  lastUpdated?: Date;
}

/**
 * Affiliate Disclaimer Component
 *
 * Displays legally required affiliate disclaimers according to
 * Amazon Associates Program requirements and German TMG/DSGVO.
 *
 * Variants:
 * - inline: Small text below prices
 * - card: For product cards in catalog
 * - footer: For page footer
 * - full: Complete disclaimer for impressum/legal pages
 */
export function AffiliateDisclaimer({
  variant = "inline",
  className = "",
  lastUpdated,
}: AffiliateDisclaimerProps) {
  const t = useTranslations("affiliate");

  if (variant === "inline") {
    return (
      <p className={`text-xs text-gray-500 ${className}`}>
        {lastUpdated ? (
          <>
            {t("priceDisclaimer")}{" "}
            <span className="text-gray-400">
              {t("lastUpdate", {
                date: lastUpdated.toLocaleDateString("de-DE", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              })}
            </span>
          </>
        ) : (
          t("priceDisclaimer")
        )}
      </p>
    );
  }

  if (variant === "card") {
    return (
      <p className={`text-[10px] text-gray-400 mt-1 ${className}`}>
        *{t("priceShort")}
      </p>
    );
  }

  if (variant === "footer") {
    return (
      <div className={`text-xs text-gray-500 ${className}`}>
        <p className="flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 shrink-0" />
          <span>{t("affiliateFooter")}</span>
        </p>
      </div>
    );
  }

  // Full variant for legal pages
  return (
    <div className={`prose prose-sm max-w-none ${className}`}>
      <h3>{t("affiliateTitle")}</h3>
      <p>{t("affiliateFull")}</p>
      <h4>{t("amazonTitle")}</h4>
      <p>{t("amazonDisclaimer")}</p>
      <h4>{t("priceTitle")}</h4>
      <p>{t("priceFull")}</p>
    </div>
  );
}

/**
 * Amazon-specific disclaimer
 */
export function AmazonDisclaimer({
  className = "",
  showLogo = false,
}: {
  className?: string;
  showLogo?: boolean;
}) {
  const t = useTranslations("affiliate");

  return (
    <div className={`flex items-center gap-2 text-xs text-gray-500 ${className}`}>
      {showLogo && (
        <img
          src="/images/shops/amazon.svg"
          alt="Amazon"
          className="h-4 w-auto"
        />
      )}
      <span>{t("amazonShort")}</span>
    </div>
  );
}

/**
 * Price with disclaimer
 */
export function PriceWithDisclaimer({
  price,
  originalPrice,
  currency = "EUR",
  shopName,
  lastUpdated,
  className = "",
}: {
  price: number;
  originalPrice?: number;
  currency?: string;
  shopName?: string;
  lastUpdated?: Date;
  className?: string;
}) {
  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency,
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className={className}>
      <div className="flex items-baseline gap-2">
        <span className="text-xl font-bold text-gray-900">
          {formatPrice(price)}
        </span>
        {originalPrice && originalPrice > price && (
          <span className="text-sm text-gray-500 line-through">
            {formatPrice(originalPrice)}
          </span>
        )}
      </div>
      <p className="text-[10px] text-gray-400 mt-0.5">
        {shopName && <span>{shopName} · </span>}
        Preis inkl. MwSt., zzgl. Versand
        {lastUpdated && (
          <span> · Stand: {formatDate(lastUpdated)}</span>
        )}
      </p>
    </div>
  );
}
