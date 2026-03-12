import React from "react";
import { cn } from "@/lib/utils";
import { Container, Label } from "../atoms/";
import { OfferCard, OfferCardProps, ScrollButtons } from "../molecules/";
import { useHorizontalScroll } from "../../hooks/useHorizontalScroll";

/**
 * Props for OfferCards organism
 * @param offers - Array of offer data objects
 * @param title - Title for the offers section
 * @param className - Additional CSS classes for the container
 * @param cardClassName - Additional CSS classes applied to each card
 * @param gap - Gap between cards (default: 16px)
 */
export interface OfferCardsProps {
  offers: OfferCardProps[];
  title?: string;
  className?: string;
  cardClassName?: string;
  gap?: number;
}

/**
 * Organism: OfferCards
 * Displays a horizontally scrollable collection of offer cards
 */
export const OfferCards: React.FC<OfferCardsProps> = ({
  offers,
  title,
  className = "",
  cardClassName = "",
  gap = 32,
}) => {
  const {
    scrollContainerRef,
    canScrollLeft,
    canScrollRight,
    handleScrollLeft,
    handleScrollRight,
  } = useHorizontalScroll(offers);

  if (offers.length === 0) {
    return (
      <Container
        className={cn(
          "flex flex-col items-center justify-center p-8",
          className,
        )}
      >
        <Container as="p" className="text-nav-accent-dim text-base">
          No offers available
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
          className="border-none"
        />
      </Container>

      {/* Scrollable cards container */}
      <Container
        ref={scrollContainerRef}
        className="flex items-stretch overflow-x-auto pb-4 scrollbar-hide"
        style={{ gap: `${gap}px` }}
      >
        {offers.map((offer, index) => (
          <OfferCard
            key={index}
            {...offer}
            className={`h-full flex-shrink-0 ${cardClassName}`}
          />
        ))}
      </Container>
    </Container>
  );
};
