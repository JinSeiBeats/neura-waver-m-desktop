"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CustomCard } from "../atoms/CustomCard";
import { cn } from "../../lib/utils";

export interface CollapsedOrderHeaderProps {
  orderImage?: string;
  orderName: string;
  businessName?: string;
  businessRating?: number;
  businessLocation?: string;
  contentType: "UGC" | "IG" | "Instagram";
  budget: number;
  deliveryDate: string;
  defaultExpanded?: boolean;
  className?: string;
  // Full order details to show when expanded
  description?: string;
  requirements?: string[];
  dosAndDonts?: { dos: string[]; donts: string[] };
  hashtags?: string[];
  links?: string[];
}

export const CollapsedOrderHeader: React.FC<CollapsedOrderHeaderProps> = ({
  orderImage,
  orderName,
  businessName,
  businessRating,
  businessLocation,
  contentType,
  budget,
  deliveryDate,
  defaultExpanded = false,
  className,
  description,
  requirements = [],
  dosAndDonts = { dos: [], donts: [] },
  hashtags = [],
  links = [],
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const formattedDate = new Date(deliveryDate).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <CustomCard
      className={cn(
        "overflow-hidden border transition-all duration-300 ease-out hover:shadow-md",
        className,
      )}
      borderColor="var(--color-primary)"
    >
      {/* Collapsed Header - Always Visible */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Order Image */}
        <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
          {orderImage ? (
            <img
              src={orderImage}
              alt={orderName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">
              📦
            </div>
          )}
        </div>

        {/* Order Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold truncate">{orderName}</h2>

          {businessName && (
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="font-semibold">{businessName}</span>
              {businessRating && (
                <span className="flex items-center gap-1">
                  ⭐ {businessRating.toFixed(1)}
                </span>
              )}
            </div>
          )}

          {businessLocation && (
            <div className="text-xs text-nav-accent-dim mt-0.5">
              {businessLocation}
            </div>
          )}

          <div className="flex items-center gap-2 mt-2 text-sm text-nav-accent-dim">
            <span className="flex items-center gap-1">
              {contentType === "UGC" ? "📹" : "📷"} {contentType}
            </span>
          </div>
        </div>

        {/* Price and Date */}
        <div className="text-right flex-shrink-0">
          <div className="text-2xl font-bold">{budget}€</div>
          <div className="text-xs text-nav-accent-dim mt-1">
            due in {formattedDate}
          </div>
        </div>

        {/* Expand/Collapse Icon */}
        <div className="flex-shrink-0">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-nav-accent-dim" />
          ) : (
            <ChevronDown className="w-5 h-5 text-nav-accent-dim" />
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div
          className="border-t bg-muted/20"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <div className="p-6 space-y-6">
            {/* Product Description */}
            {description && (
              <div>
                <h3 className="font-semibold text-sm mb-2 text-secondary-accent">
                  Produkt
                </h3>
                <p className="text-sm text-nav-accent-dim">{description}</p>
              </div>
            )}

            {/* Briefing */}
            {requirements.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm mb-2 text-secondary-accent">
                  Briefing
                </h3>
                <ul className="space-y-1">
                  {requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-nav-accent-dim">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Do's and Don'ts */}
            {(dosAndDonts.dos.length > 0 || dosAndDonts.donts.length > 0) && (
              <div>
                <h3 className="font-semibold text-sm mb-3 text-secondary-accent">
                  Do's u. Dont's
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {dosAndDonts.dos.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium mb-2 text-green-600 dark:text-green-400">
                        ✓ Dos
                      </h4>
                      <ul className="space-y-1">
                        {dosAndDonts.dos.map((item, idx) => (
                          <li key={idx} className="text-sm">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {dosAndDonts.donts.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium mb-2 text-red-600 dark:text-red-400">
                        ✗ Don'ts
                      </h4>
                      <ul className="space-y-1">
                        {dosAndDonts.donts.map((item, idx) => (
                          <li key={idx} className="text-sm">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Hashtags */}
            {hashtags.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm mb-2 text-secondary-accent">
                  Hashtags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {hashtags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            {links.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm mb-2 text-secondary-accent">
                  Links
                </h3>
                <ul className="space-y-1">
                  {links.map((link, idx) => (
                    <li key={idx}>
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </CustomCard>
  );
};
