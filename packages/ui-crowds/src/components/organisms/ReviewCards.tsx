import React, { useState } from "react";
import { ReviewCard, ReviewCardProps } from "../molecules/ReviewCard";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

/**
 * Props for ReviewCards organism
 * @param reviews - Array of review data objects
 * @param initialVisibleCount - Number of reviews to show initially (default: 3)
 * @param showMoreIncrement - Number of additional reviews to show when "Show more" is clicked (default: 3)
 * @param className - Additional CSS classes for the container
 * @param showMoreButtonClassName - Additional CSS classes for the show more button
 */
export interface ReviewCardsProps {
  reviews: ReviewCardProps[];
  initialVisibleCount?: number;
  showMoreIncrement?: number;
  className?: string;
  showMoreButtonClassName?: string;
}

/**
 * Organism: ReviewCards
 * Displays a collection of review cards with progressive loading via "Show more" button
 */
export const ReviewCards: React.FC<ReviewCardsProps> = ({
  reviews,
  initialVisibleCount = 3,
  showMoreIncrement = 3,
  className = "",
  showMoreButtonClassName = "",
}) => {
  const [visibleCount, setVisibleCount] = useState(initialVisibleCount);

  const handleShowMore = () => {
    setVisibleCount((prevCount) =>
      Math.min(prevCount + showMoreIncrement, reviews.length),
    );
  };

  const visibleReviews = reviews.slice(0, visibleCount);
  const hasMoreReviews = visibleCount < reviews.length;

  if (reviews.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center p-8",
          className,
        )}
      >
        <p className="text-nav-accent-dim text-base">No reviews available</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Reviews grid */}
      <div className="flex flex-col gap-4">
        {visibleReviews.map((review, index) => (
          <ReviewCard key={index} {...review} />
        ))}
      </div>

      {/* Show more button */}
      {hasMoreReviews && (
        <div className="flex justify-center">
          <CustomButton
            onClick={handleShowMore}
            className={cn(
              "bg-card border border-border text-foreground font-medium text-base leading-none tracking-[-0.01em] rounded-lg px-6 py-3 hover:bg-accent transition-all",
              showMoreButtonClassName,
            )}
            style={{
              fontFamily: "Poppins",
              fontWeight: 500,
              fontSize: "16px",
              lineHeight: "1em",
              letterSpacing: "-1%",
            }}
          >
            Show more
          </CustomButton>
        </div>
      )}
    </div>
  );
};
