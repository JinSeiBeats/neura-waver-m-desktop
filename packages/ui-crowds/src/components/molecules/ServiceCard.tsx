import React from "react";
import { LucideIcon, ArrowRight } from "lucide-react";
import { Container } from "../atoms/Container";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../..";

export interface ServiceCardProps {
  title: string;
  description?: string;
  price?: {
    amount: number;
    currency?: string;
    period?: string;
  };
  priceRange?: {
    from: number;
    to?: number;
    currency?: string;
  };
  icon?: LucideIcon;
  iconColor?: string;
  features?: string[];
  popular?: boolean;
  available?: boolean;
  deliveryTime?: string;
  revisions?: number;
  onSelect?: () => void;
  className?: string;
}

/**
 * Molecule: ServiceCard
 * Displays a service offering with pricing, features, and call-to-action
 */
export const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  price,
  priceRange,
  icon: Icon,
  iconColor = "#6366f1",
  features = [],
  popular = false,
  available = true,
  deliveryTime,
  revisions,
  onSelect,
  className,
}) => {
  const formatPrice = () => {
    if (price) {
      return `${price.amount}${price.currency || "€"}${price.period ? `/${price.period}` : ""}`;
    }
    if (priceRange) {
      const from = `${priceRange.from}${priceRange.currency || "€"}`;
      const to = priceRange.to
        ? ` - ${priceRange.to}${priceRange.currency || "€"}`
        : "";
      return `from ${from}${to}`;
    }
    return null;
  };

  return (
    <Container
      className={cn(
        "relative bg-card rounded-xl border border-border p-6 transition-all hover:shadow-lg",
        popular && "ring-2 ring-primary ring-offset-2",
        !available && "opacity-60",
        className,
      )}
    >
      {/* Popular Badge */}
      {popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <div className="bg-primary text-white px-3 py-1 rounded-full text-xs font-medium">
            Most Popular
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        {Icon && (
          <div
            className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${iconColor}15` }}
          >
            <Icon className="w-6 h-6" style={{ color: iconColor }} />
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-1">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-nav-accent-dim leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Price */}
      {(price || priceRange) && (
        <div className="mb-4">
          <div className="text-2xl font-bold text-foreground">
            {formatPrice()}
          </div>
          {!available && (
            <p className="text-sm text-nav-accent-dim mt-1">
              Currently unavailable
            </p>
          )}
        </div>
      )}

      {/* Service Details */}
      {(deliveryTime || revisions !== undefined) && (
        <div className="flex gap-4 text-sm text-nav-accent-dim mb-4">
          {deliveryTime && (
            <div>
              <span className="font-medium text-foreground">Delivery:</span>{" "}
              {deliveryTime}
            </div>
          )}
          {revisions !== undefined && (
            <div>
              <span className="font-medium text-foreground">Revisions:</span>{" "}
              {revisions === -1 ? "Unlimited" : revisions}
            </div>
          )}
        </div>
      )}

      {/* Features */}
      {features.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foreground mb-2">
            What's included:
          </h4>
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li
                key={index}
                className="flex items-center gap-2 text-sm text-nav-accent-dim"
              >
                <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Button */}
      {onSelect && (
        <CustomButton
          onClick={onSelect}
          disabled={!available}
          className={cn(
            "w-full flex items-center justify-center gap-2 group",
            popular && "bg-primary text-white hover:bg-primary/90",
          )}
        >
          {available ? "Select Package" : "Not Available"}
          {available && (
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          )}
        </CustomButton>
      )}
    </Container>
  );
};
