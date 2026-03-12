import React from "react";
import { StarRatings, Icon, Container } from "../atoms/";
import { cn } from "../../lib/utils";

/**
 * Props for ReviewCard
 * @param profileImage - URL for the reviewer's profile image
 * @param rating - Rating value (0-5)
 * @param businessHandle - Business handle/username
 * @param date - Review date
 * @param serviceType - Type of service (e.g., "Instagram Post")
 * @param serviceIcon - Icon element for the service type
 * @param reviewText - The review content text
 * @param className - Additional CSS classes
 */
export interface ReviewCardProps {
  profileImage: string;
  rating: number;
  businessHandle: string;
  date: string;
  serviceType: string;
  serviceIcon: React.ReactElement;
  reviewText: string;
  className?: string;
}

/**
 * Molecule: ReviewCard
 * Displays a review with profile image, rating, business info, service type, and review content
 */
export const ReviewCard: React.FC<ReviewCardProps> = ({
  profileImage,
  rating,
  businessHandle,
  date,
  serviceType,
  serviceIcon,
  reviewText,
  className = "",
}) => {
  return (
    <Container
      className={cn(
        "bg-card border border-border rounded-2xl p-6 flex flex-col gap-6",
        className,
      )}
    >
      {/* Header section */}
      <Container className="flex gap-4">
        {/* Profile image */}
        <Container className="w-12 h-12 rounded-full border-2 border-card overflow-hidden flex-shrink-0 relative">
          <img
            src={profileImage}
            alt="Profile"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </Container>

        {/* Info section */}
        <Container className="flex flex-col justify-center gap-1 flex-1">
          {/* Business handle, date, and rating on same line */}
          <Container className="flex justify-between flex-col">
            {/* Rating moved to end of line */}
            <Container className="flex items-center gap-1">
              <StarRatings rating={rating} size={16} className={""} />
              <Container
                as={"span"}
                className="font-semibold text-sm leading-[1.1] text-foreground flex items-center"
              >
                {rating.toFixed(1)}
              </Container>
            </Container>
            <Container className="flex items-baseline gap-1">
              <Container
                as={"span"}
                className="font-normal text-base leading-none tracking-[-0.01em] text-foreground"
              >
                {businessHandle}
              </Container>
              <Container
                as={"span"}
                className="font-normal text-sm leading-none tracking-[-0.01em] text-nav-accent-dim"
              >
                {date}
              </Container>
            </Container>
          </Container>
        </Container>

        {/* Service type */}
        <Container className="flex items-center gap-2">
          <Container className="bg-card rounded-lg p-1 flex items-center gap-2">
            <Icon icon={serviceIcon} className="w-6 h-6" />
          </Container>
          <Container
            as={"span"}
            className="font-normal text-base leading-none tracking-[-0.01em] text-foreground"
          >
            {serviceType}
          </Container>
        </Container>
      </Container>

      {/* Review content */}
      <Container className="flex justify-end">
        <Container
          as={"p"}
          className="font-normal text-base leading-6 tracking-[-0.01em] text-foreground items-start"
        >
          {reviewText}
        </Container>
      </Container>
    </Container>
  );
};
