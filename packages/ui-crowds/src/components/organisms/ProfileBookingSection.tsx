import React from "react";
import { cn } from "@/lib/utils";
import { Container, CustomButton, OrderCards } from "../atoms";
import { OfferCard } from "../molecules";

/**
 * Booking offer data
 */
interface BookingOffer {
  title: string;
  price: number;
  description: string;
  icon: React.ReactElement;
  id?: string | number;
}

/**
 * Order card data
 */
interface OrderCard {
  title: string;
  price?: number;
  buttonText?: string;
  onButtonClick?: () => void;
  id?: string | number;
}

/**
 * Props for ProfileBookingSection
 * @param title - Section title (default: "Buchen")
 * @param offers - Array of booking offers (regular offers)
 * @param orderCards - Array of order cards using OrderCards component
 * @param specialOffer - Special offer card with pink button
 * @param onOfferEdit - Handler for offer edit clicks
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 */
export interface ProfileBookingSectionProps {
  title?: string;
  offers?: BookingOffer[];
  orderCards?: OrderCard[];
  /** Optional special offer indicator - used to determine if section has content */
  specialOffer?: React.ReactNode;
  onOfferEdit?: (offerId: string | number) => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Organism: ProfileBookingSection
 * Booking section with 3 offer cards and optional special offer.
 * Exact dimensions: 781x181px as per Figma design.
 */
export const ProfileBookingSection: React.FC<ProfileBookingSectionProps> = ({
  title = "Buchen",
  offers = [],
  orderCards = [],
  specialOffer,
  onOfferEdit,
  className,
  style,
}) => {
  const hasContent = offers.length > 0 || orderCards.length > 0 || specialOffer;

  if (!hasContent) {
    return null;
  }

  return (
    <Container
      className={cn(
        "gradient-premium rounded-xl shadow-sm border",
        "overflow-hidden",
        // Responsive sizing - removed fixed height
        "w-full",
        "p-4 sm:p-6",
        className,
      )}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.5)",
        boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.15)",
        ...style,
      }}
    >
      {/* Title */}
      <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4">
        {title}
      </h2>

      {/* Offers Grid - responsive: stack on mobile, row on tablet+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* Regular offer cards */}
        {offers.map((offer, index) => (
          <div key={offer.id || `offer-${index}`} className="flex-1 min-w-0">
            <OfferCard
              title={offer.title}
              price={offer.price.toString()}
              description={offer.description}
              icon={offer.icon}
              isEditable={false}
              onEditClick={() => onOfferEdit?.(offer.id || index)}
              className="h-full w-full"
            />
          </div>
        ))}

        {/* Order cards */}
        {orderCards.map((orderCard, index) => (
          <div
            key={orderCard.id || `order-${index}`}
            className="flex-1 min-w-0"
          >
            <OrderCards
              title={orderCard.title}
              price={orderCard.price}
              buttonText={orderCard.buttonText}
              onButtonClick={orderCard.onButtonClick}
              className="h-full w-full"
            />
          </div>
        ))}
      </div>
    </Container>
  );
};
