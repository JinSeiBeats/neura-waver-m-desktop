import React, { useState } from "react";
import { Container } from "../atoms/";
import {
  ReviewCard,
  ReviewCardProps,
  ReviewStatsCard,
  ReviewStatsCardProps,
  ReviewSortingSelection,
} from "../molecules/";
import { cn } from "@/lib/utils";

/**
 * Props for ReviewsSection
 * @param reviewStats - Review statistics (overall rating and breakdown)
 * @param reviews - Array of review data
 * @param className - Additional CSS classes
 */
export interface ReviewsSectionProps {
  reviewStats: ReviewStatsCardProps;
  reviews: ReviewCardProps[];
  className?: string;
}

/**
 * Organism: ReviewsSection
 * Displays the complete reviews section with overall rating, rating distribution, and review list
 */
export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  reviewStats,
  reviews,
  className = "",
}) => {
  const [selectedFilter, setSelectedFilter] = useState("most-relevant");

  return (
    <Container>
      <Container className="flex-row flex w-100 justify-end mt-negative-xxl mb-md">
        {/* Filter dropdown */}
        <ReviewSortingSelection
          value={selectedFilter}
          onChange={setSelectedFilter}
        />
      </Container>
      <Container className={cn("flex gap-6", className)}>
        {/* Left column - Overall rating and distribution */}
        <Container className="w-30 flex flex-col gap-4 pt-12">
          {/* Review stats card */}
          <ReviewStatsCard {...reviewStats} />
        </Container>

        {/* Right column - Review list */}
        <Container className="flex-1 flex flex-col w-70 gap-4 pt-12">
          {/* Reviews list */}
          <Container className="flex flex-col gap-4">
            {reviews.map((review, index) => (
              <ReviewCard {...review} />
            ))}
          </Container>
        </Container>
      </Container>
    </Container>
  );
};
