import React from "react";
import { StarRatings, Icon, Container, Label } from "../atoms/";
import { cn } from "../../lib/utils";

/**
 * Props for PastOrderCard
 * @param orderName - Name of the order
 * @param status - Order status (e.g., "Completed")
 * @param creatorImage - URL for the creator's profile image
 * @param creatorName - Creator's name
 * @param rating - Creator's rating (0-5)
 * @param location - Creator's location (City, Country)
 * @param serviceType - Type of service (e.g., "1 Instagram Story")
 * @param serviceIcon - Icon element for the service type
 * @param price - Order price
 * @param dueDate - Due date for the order
 * @param orderImage - Main order image URL
 * @param className - Additional CSS classes
 */
export interface PastOrderCardProps {
  orderName: string;
  status: string;
  creatorImage: string;
  creatorName: string;
  rating: number;
  location: string;
  serviceType: string;
  serviceIcon: React.ReactElement;
  price: string;
  dueDate: string;
  orderImage: string;
  className?: string;
}

/**
 * Molecule: PastOrderCard
 * Displays a past order with image, status, creator info, service details, and pricing
 */
export const PastOrderCard: React.FC<PastOrderCardProps> = ({
  orderName,
  status,
  creatorImage,
  creatorName,
  rating,
  location,
  serviceType,
  serviceIcon,
  price,
  dueDate,
  orderImage,
  className = "",
}) => {
  return (
    <Container
      className={cn(
        "gradient-calm rounded-2xl flex overflow-hidden border",
        className,
      )}
      style={{
        borderColor: "hsl(var(--nav-accent) / 0.35)",
        boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.15)",
      }}
    >
      {/* Order image container */}
      <Container className="w-[166px] p-2 flex-shrink-0">
        <Container
          className="w-full h-[150px] rounded-lg overflow-hidden relative"
          style={{ position: "relative", height: "150px" }}
        >
          <img
            src={orderImage}
            alt="Order"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </Container>
      </Container>

      {/* Content section */}
      <Container className="flex-1 p-6 pl-4 flex flex-col gap-4">
        {/* Order name and status */}
        <Container className="flex items-center justify-between gap-4">
          <Label className="font-semibold text-[17px] leading-[1.1] text-foreground flex-1">
            {orderName}
          </Label>
          <Container className="status-success rounded px-2 py-2 flex items-center justify-center">
            <Container as="span" className="font-normal text-sm leading-none">
              {status}
            </Container>
          </Container>
        </Container>

        {/* Info section */}
        <Container className="flex items-end justify-between gap-4">
          {/* Creator info and service */}
          <Container className="flex flex-col gap-4 flex-1">
            {/* Creator info */}
            <Container className="flex items-center gap-3">
              {/* Creator image */}
              <Container className="w-8 h-8 rounded-full border-2 border-card overflow-hidden flex-shrink-0 relative">
                <img
                  src={creatorImage}
                  alt="Creator"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </Container>

              {/* Name, rating, location */}
              <Container className="flex flex-col flex-1">
                <Container className="flex items-center justify-between w-full">
                  <Container
                    as="span"
                    className="font-semibold text-sm leading-[1.1] text-foreground"
                  >
                    {creatorName}
                  </Container>
                  <Container className="flex items-center gap-1">
                    <StarRatings rating={rating} size={24} maxStars={1} />
                    <Container
                      as="span"
                      className="font-semibold text-sm leading-[1.1] text-foreground"
                    >
                      {rating.toFixed(1)}
                    </Container>
                  </Container>
                </Container>
                <Container
                  as="span"
                  className="font-normal text-sm leading-none tracking-[-0.01em] text-nav-accent-dim"
                >
                  {location}
                </Container>
              </Container>
            </Container>

            {/* Service type */}
            <Container className="flex items-center gap-2">
              <Container className="bg-card rounded p-1 flex items-center">
                <Icon icon={serviceIcon} className="w-4 h-4" />
              </Container>
              <Container
                as="span"
                className="font-normal text-sm leading-none tracking-[-0.01em] text-foreground"
              >
                {serviceType}
              </Container>
            </Container>
          </Container>

          {/* Price and due date */}
          <Container className="flex flex-col items-end gap-1 pb-[5px]">
            <Container
              as="span"
              className="font-semibold text-xl leading-[1.1] text-foreground"
            >
              {price}
            </Container>
            <Container
              as="span"
              className="font-normal text-sm leading-none tracking-[-0.01em] text-nav-accent-dim"
            >
              due on {dueDate}
            </Container>
          </Container>
        </Container>
      </Container>
    </Container>
  );
};
