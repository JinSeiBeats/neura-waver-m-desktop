import React from "react";
import { cn } from "@/lib/utils";
import { Container, Label, ProgressBar, StarRatings } from "../atoms/";

/**
 * Props for individual rating breakdown
 * @param stars - Number of stars (1-5)
 * @param count - Number of reviews for this star rating
 * @param percentage - Percentage of total reviews (0-100)
 */
export interface RatingBreakdown {
  stars: number;
  count: number;
}

/**
 * Props for ReviewStatsCard
 * @param overallRating - The overall rating (0-5, supports decimals)
 * @param breakdown - Array of rating breakdowns for 5, 4, 3, 2, 1 stars
 * @param className - Custom class for styling
 */
export interface ReviewStatsCardProps {
  overallRating: number;
  breakdown: RatingBreakdown[];
  className?: string;
}

/**
 * Molecule: ReviewStatsCard
 * Displays overall rating with stars and detailed breakdown of ratings.
 * Based on Figma design with white background, rounded corners, and rating bars.
 */
export const ReviewStatsCard: React.FC<ReviewStatsCardProps> = ({
  overallRating,
  breakdown,
  className = "",
}) => {
  const sortedBreakdown = [...breakdown].sort((a, b) => b.stars - a.stars);

  const totalReviews = breakdown.reduce((sum, item) => sum + item.count, 0);

  const renderRatingBar = (item: RatingBreakdown) => {
    const percentage = totalReviews > 0 ? (item.count / totalReviews) * 100 : 0;
    return (
      <Container key={item.stars} className="flex items-center gap-4 w-full">
        <Label className="font-size-md text-nav-accent-dim font-normal w-14 text-left ">
          {item.stars} stars
        </Label>
        <Container className="flex-1 bg-muted rounded-full h-5 relative overflow-hidden">
          <ProgressBar
            percentage={percentage}
            className="w-full h-full bg-card border border-accent-dim rounded-full transition-all duration-300"
            barClassName="bg-gold h-full"
          />
        </Container>
        <Label className="font-size-md text-nav-accent-dim font-normal w-5 text-right">
          {item.count.toString()}
        </Label>
      </Container>
    );
  };

  return (
    <Container
      className={cn(
        "bg-card border rounded-2xl p-6 flex flex-row w-full mt-4",
        className,
      )}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Overall Rating Section */}
      <Container className="flex flex-col gap-2 pr-xxl items-center justify-center col-2">
        <Label className="font-size-xl font-weight-700 text-foreground">
          {overallRating.toFixed(1)}
        </Label>
        <StarRatings rating={overallRating} size={32} className="gap-2" />
      </Container>

      {/* Rating Breakdown Section */}
      <Container className="flex flex-col gap-4 col-9 w-full">
        {sortedBreakdown.map(renderRatingBar)}
      </Container>
    </Container>
  );
};
