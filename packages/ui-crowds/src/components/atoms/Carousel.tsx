import React, { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

/**
 * Props for Carousel
 * @param children - Array of React children to display in carousel (should be an array for proper slicing)
 * @param itemsPerSlide - Number of items to show per slide (default: 1)
 * @param totalItems - Total number of items
 * @param autoPlay - Enable auto-play functionality (default: false)
 * @param autoPlayInterval - Auto-play interval in milliseconds (default: 3000)
 * @param pauseOnHover - Pause auto-play on hover (default: true)
 * @param showIndicators - Show navigation indicators (default: true)
 * @param continuousScroll - Enable continuous smooth marquee-style scrolling (default: false)
 * @param scrollSpeed - Speed of continuous scroll in seconds per full cycle (default: 30)
 * @param onSlideChange - Callback when slide changes
 * @param className - Additional CSS classes for carousel container
 * @param contentClassName - Additional CSS classes for carousel content
 */
export interface CarouselProps {
  children: React.ReactNode[];
  itemsPerSlide?: number;
  totalItems: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  pauseOnHover?: boolean;
  showIndicators?: boolean;
  continuousScroll?: boolean;
  scrollSpeed?: number;
  onSlideChange?: (slideIndex: number) => void;
  className?: string;
  contentClassName?: string;
}

/**
 * Atom: Carousel
 * Generic carousel component supporting infinite scroll through individual items.
 * Shows itemsPerSlide items at a time and scrolls by one item per interval.
 */
export const Carousel: React.FC<CarouselProps> = ({
  children,
  itemsPerSlide = 1,
  totalItems,
  autoPlay = false,
  autoPlayInterval = 3000,
  pauseOnHover = true,
  showIndicators = true,
  continuousScroll = false,
  scrollSpeed = 30,
  onSlideChange,
  className,
  contentClassName,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const hasMultipleItems = totalItems > itemsPerSlide;

  // Auto-play functionality - advance by one item with animation
  const nextItem = useCallback(() => {
    if (hasMultipleItems) {
      setCurrentIndex((prev) => (prev + 1) % totalItems);
    }
  }, [hasMultipleItems, totalItems]);

  useEffect(() => {
    if (!autoPlay || !hasMultipleItems || (pauseOnHover && isHovered)) return;

    const interval = setInterval(nextItem, autoPlayInterval);
    return () => clearInterval(interval);
  }, [
    autoPlay,
    hasMultipleItems,
    isHovered,
    pauseOnHover,
    autoPlayInterval,
    nextItem,
  ]);

  // Notify parent of index change
  useEffect(() => {
    onSlideChange?.(currentIndex);
  }, [currentIndex, onSlideChange]);

  const handleIndicatorClick = (index: number) => {
    setCurrentIndex(index);
  };

  // Get visible items starting from currentIndex (infinite scroll)
  const getVisibleItems = (startIndex: number) => {
    const visibleItems = [];
    for (let i = 0; i < itemsPerSlide; i++) {
      const index = (startIndex + i) % totalItems;
      visibleItems.push(children[index]);
    }
    return visibleItems;
  };

  // Get current and next slide for animation
  const getCurrentSlide = () => getVisibleItems(currentIndex);
  const getPreviousSlide = () => {
    const prevIndex = currentIndex === 0 ? totalItems - 1 : currentIndex - 1;
    return getVisibleItems(prevIndex);
  };

  if (!hasMultipleItems) {
    // Static display when not enough items for carousel
    return (
      <div className={cn("w-full", className)}>
        <div className={cn("w-full", contentClassName)}>
          {children.slice(0, itemsPerSlide)}
        </div>
      </div>
    );
  }

  // Continuous smooth scroll mode (marquee-style)
  if (continuousScroll) {
    return (
      <div
        className={cn("w-full", className)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative w-full overflow-x-hidden overflow-y-visible">
          <div
            className={cn("flex gap-4 py-4 px-2", contentClassName)}
            style={{
              animation: `carousel-scroll ${scrollSpeed}s linear infinite`,
              animationPlayState:
                pauseOnHover && isHovered ? "paused" : "running",
              width: `${(totalItems * 2 * 100) / itemsPerSlide}%`,
            }}
          >
            {/* Render items twice for seamless loop */}
            {[...children, ...children].map((child, index) => (
              <div
                key={index}
                className="flex-shrink-0"
                style={{
                  // Each item should be (100 / itemsPerSlide)% of viewport
                  // Container is (totalItems * 2 * 100 / itemsPerSlide)% of viewport
                  // So item should be (100 / (totalItems * 2))% of container
                  width: `calc(${100 / (totalItems * 2)}% - 0.5rem)`,
                }}
              >
                {child}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("w-full", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Carousel Content with Sliding Animation */}
      <div className="relative w-full overflow-x-hidden overflow-y-visible">
        <div
          className={cn(
            "flex transition-transform duration-500 ease-in-out gap-4 py-4 px-2",
            contentClassName,
          )}
          style={{
            // Transform by one item width at a time
            transform: `translateX(-${currentIndex * (100 / (totalItems * 2))}%)`,
            width: `${(totalItems * 2 * 100) / itemsPerSlide}%`,
          }}
        >
          {/* Render items with infinite scroll */}
          {Array.from({ length: totalItems * 2 }).map((_, index) => {
            const itemIndex = index % totalItems;
            return (
              <div
                key={index}
                className="flex-shrink-0"
                style={{
                  // Each item should be (100 / itemsPerSlide)% of viewport
                  // Container is (totalItems * 2 * 100 / itemsPerSlide)% of viewport
                  // So item should be (100 / (totalItems * 2))% of container
                  width: `calc(${100 / (totalItems * 2)}% - 0.5rem)`,
                }}
              >
                {children[itemIndex]}
              </div>
            );
          })}
        </div>

        {/* Indicators - show one for each item, highlight current starting item */}
        {hasMultipleItems && showIndicators && (
          <div className="flex justify-center mt-4 gap-2">
            {Array.from({ length: totalItems }).map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors duration-200",
                  index === currentIndex
                    ? "bg-foreground"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50",
                )}
                onClick={() => handleIndicatorClick(index)}
                aria-label={`Go to item ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
