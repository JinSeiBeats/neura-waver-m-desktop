import React from "react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";
import {
  GallerySection,
  OfferCard,
  GallerySectionProps,
  OfferCardProps,
} from "../molecules";
import { ReviewsSection, ReviewsSectionProps } from "./ReviewsSection";

/**
 * Props for ProfileSocialsSection
 * @param gallerySection - Gallery section configuration
 * @param bookingOffers - Array of booking offer cards
 * @param reviewsSection - Reviews section data (optional)
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 */
export interface ProfileSocialsSectionProps {
  gallerySection?: GallerySectionProps;
  bookingOffers?: OfferCardProps[];
  reviewsSection?: ReviewsSectionProps;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Organism: ProfileSocialsSection
 * Displays the social content section including gallery, booking offers, and reviews.
 * Features a flexible layout that adapts to available content.
 */
export const ProfileSocialsSection: React.FC<ProfileSocialsSectionProps> = ({
  gallerySection,
  bookingOffers,
  reviewsSection,
  className,
  style,
}) => {
  // Don't render if no content is provided
  if (!gallerySection && !bookingOffers?.length && !reviewsSection) {
    return null;
  }

  return (
    <Container className={cn("w-full space-y-8", className)} style={style}>
      {/* Gallery Section */}
      {gallerySection && (
        <Container className="bg-card rounded-xl shadow-sm border border-border p-6">
          <GallerySection
            {...gallerySection}
            className={cn("w-full", gallerySection.className)}
          />
        </Container>
      )}

      {/* Booking Offers Section */}
      {bookingOffers && bookingOffers.length > 0 && (
        <Container className="bg-card rounded-xl shadow-sm border border-border p-6">
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground text-center">
              Booking Offers
            </h2>

            {/* Offers Grid */}
            <div
              className={cn(
                "grid gap-4 justify-items-center",
                bookingOffers.length === 1 && "grid-cols-1",
                bookingOffers.length === 2 && "grid-cols-1 sm:grid-cols-2",
                bookingOffers.length >= 3 &&
                  "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
              )}
            >
              {bookingOffers.map((offer) => (
                <OfferCard
                  {...offer}
                  className={cn("w-full max-w-xs", offer.className)}
                />
              ))}
            </div>
          </div>
        </Container>
      )}

      {/* Reviews Section */}
      {reviewsSection && (
        <Container className="bg-card rounded-xl shadow-sm border border-border p-6">
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground text-center">
              Reviews
            </h2>

            <ReviewsSection
              {...reviewsSection}
              className={cn("w-full", reviewsSection.className)}
            />
          </div>
        </Container>
      )}
    </Container>
  );
};
