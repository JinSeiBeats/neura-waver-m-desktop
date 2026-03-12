import React from "react";
import {
  PastOrderCard,
  PastOrderCardProps,
  ScrollButtons,
} from "../molecules/";
import { cn } from "@/lib/utils";
import { Container, Label } from "../atoms/";
import { useHorizontalScroll } from "../../hooks/useHorizontalScroll";

/**
 * Props for PastOrderCards organism
 * @param orders - Array of past order data objects
 * @param title - Title for the past orders section
 * @param className - Additional CSS classes for the container
 * @param cardClassName - Additional CSS classes applied to each card
 * @param gap - Gap between cards (default: 16px)
 */
export interface PastOrderCardsProps {
  orders: PastOrderCardProps[];
  title?: string;
  className?: string;
  cardClassName?: string;
  gap?: number;
}

/**
 * Organism: PastOrderCards
 * Displays a horizontally scrollable collection of past order cards
 */
export const PastOrderCards: React.FC<PastOrderCardsProps> = ({
  orders,
  title,
  className = "",
  cardClassName = "",
  gap = 16,
}) => {
  const {
    scrollContainerRef,
    canScrollLeft,
    canScrollRight,
    handleScrollLeft,
    handleScrollRight,
  } = useHorizontalScroll(orders);

  if (orders.length === 0) {
    return (
      <Container
        className={cn(
          "flex flex-col items-center justify-center p-8",
          className,
        )}
      >
        <Container as={"p"} className="text-nav-accent-dim">
          No past orders available
        </Container>
      </Container>
    );
  }

  return (
    <Container className={cn("w-full", className)}>
      {/* Title and Scroll buttons in same row */}
      <Container className="flex items-center justify-between mb-4">
        {title && (
          <Label className="font-size-xl text-foreground font-weight-600">
            {title}
          </Label>
        )}
        <ScrollButtons
          onScrollLeft={handleScrollLeft}
          onScrollRight={handleScrollRight}
          canScrollLeft={canScrollLeft}
          canScrollRight={canScrollRight}
          className={"border-none"}
        />
      </Container>

      {/* Scrollable cards container */}
      <Container
        ref={scrollContainerRef}
        className="flex items-stretch overflow-x-auto custom-scrollbar"
        style={{ gap: `${gap}px` }}
      >
        {orders.map((order, index) => (
          <PastOrderCard
            key={index}
            {...order}
            className={`h-full flex-shrink-0 ${cardClassName}`}
          />
        ))}
      </Container>
    </Container>
  );
};
