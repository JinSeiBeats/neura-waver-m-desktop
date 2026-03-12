import React, { useState } from "react";
import { Container, CustomButton } from "../atoms/";
import {
  ReviewCard,
  ReviewCardProps,
  ReviewStatsCard,
  ReviewStatsCardProps,
  ReviewSortingSelection,
} from "../molecules/";
import { cn } from "@/lib/utils";

/**
 * Props for ProfileReviewsSection
 * @param reviewStats - Review statistics (overall rating and breakdown)
 * @param reviews - Array of review data
 * @param className - Additional CSS classes
 * @param reviewsToShow - Number of reviews to display initially (default: 3)
 * @param showLoadMore - Whether to show load more button when there are more reviews
 * @param onLoadMore - Custom handler for loading more reviews
 */
export interface ProfileReviewsSectionProps {
  reviewStats?: ReviewStatsCardProps;
  reviews?: ReviewCardProps[];
  className?: string;
  reviewsToShow?: number;
  showLoadMore?: boolean;
  onLoadMore?: () => void;
}

/**
 * Organism: ProfileReviewsSection
 * Displays reviews section for profile page based on Figma design
 * Features a cleaner layout with title, stats card, sorting, and review list
 */
export const ProfileReviewsSection: React.FC<ProfileReviewsSectionProps> = ({
  reviewStats = { overallRating: 0, breakdown: [] },
  reviews = [],
  className = "",
  reviewsToShow = 2,
  showLoadMore = true,
  onLoadMore,
}) => {
  const [selectedFilter, setSelectedFilter] = useState("most-relevant");
  const [displayedReviewsCount, setDisplayedReviewsCount] =
    useState(reviewsToShow);

  // Calculate reviews to display
  const reviewsToDisplay = reviews.slice(0, displayedReviewsCount);
  const hasMoreReviews = reviews.length > displayedReviewsCount;

  const handleLoadMore = () => {
    if (onLoadMore) {
      onLoadMore();
    } else {
      // Default behavior: increase by the initial reviewsToShow amount
      setDisplayedReviewsCount((prev) =>
        Math.min(prev + reviewsToShow, reviews.length),
      );
    }
  };

  return (
    <Container
      className={cn(
        "flex flex-col gap-2.5 p-4 sm:p-5 bg-card rounded-xl border",
        "w-full",
        className,
      )}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Title Section */}
      <Container className="flex flex-col gap-2">
        <h2 className="text-lg sm:text-xl font-semibold leading-[1.1] text-foreground">
          Feedback
        </h2>
      </Container>

      {/* Stats Card Section - Using ReviewStatsCard component */}
      <ReviewStatsCard
        overallRating={reviewStats?.overallRating || 0}
        breakdown={reviewStats?.breakdown || []}
        className="w-full"
      />

      {/* Filter Section */}
      <Container className="flex flex-row justify-end w-full">
        <ReviewSortingSelection
          value={selectedFilter}
          onChange={setSelectedFilter}
          className="bg-primary text-white rounded-full"
        />
      </Container>

      {/* Reviews List */}
      <Container className="flex flex-col gap-4 w-full">
        {reviewsToDisplay.length > 0 ? (
          reviewsToDisplay.map((review, index) => (
            <ReviewCard
              {...review}
              className="border border-accent-dim rounded-2xl p-6"
            />
          ))
        ) : (
          <div className="text-center text-nav-accent-dim py-8">
            No reviews yet
          </div>
        )}
      </Container>

      {/* Load More Button */}
      {showLoadMore && hasMoreReviews && (
        <Container className="flex justify-center mt-4">
          <CustomButton
            onClick={handleLoadMore}
            className="px-6 py-3 text-sm font-medium text-primary bg-card border border-primary rounded-full hover:bg-primary hover:text-white transition-colors duration-200"
          >
            Show More Reviews ({reviews.length - displayedReviewsCount}{" "}
            remaining)
          </CustomButton>
        </Container>
      )}
    </Container>
  );
};
