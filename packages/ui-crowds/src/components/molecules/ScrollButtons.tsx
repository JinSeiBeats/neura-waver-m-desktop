import React from "react";
import { Icon, Container, CustomButton } from "../atoms/";
import { cn } from "@/lib/utils";

/**
 * Props for ScrollButtons molecule
 * @param onScrollLeft - Callback when left scroll button is clicked
 * @param onScrollRight - Callback when right scroll button is clicked
 * @param canScrollLeft - Whether left scroll is available
 * @param canScrollRight - Whether right scroll is available
 * @param className - Additional CSS classes
 */
export interface ScrollButtonsProps {
  onScrollLeft: () => void;
  onScrollRight: () => void;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  className?: string;
}

/**
 * Molecule: ScrollButtons
 * Navigation buttons for horizontally scrollable content
 */
export const ScrollButtons: React.FC<ScrollButtonsProps> = ({
  onScrollLeft,
  onScrollRight,
  canScrollLeft,
  canScrollRight,
  className = "",
}) => {
  return (
    <Container className={cn("flex items-center gap-2", className)}>
      {/* Left scroll button */}
      <CustomButton
        onClick={onScrollLeft}
        disabled={!canScrollLeft}
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200",
          canScrollLeft
            ? "cursor-pointer bg-primary hover:bg-primary/90"
            : "cursor-not-allowed !bg-muted",
        )}
      >
        <Icon
          icon={
            <svg width="24" height="24" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          className={cn(
            "w-6 h-6",
            canScrollLeft ? "text-white" : "text-nav-accent-dim",
          )}
        />
      </CustomButton>

      {/* Right scroll button */}
      <CustomButton
        onClick={onScrollRight}
        disabled={!canScrollRight}
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200",
          canScrollRight
            ? "cursor-pointer bg-primary hover:bg-primary/90"
            : "cursor-not-allowed !bg-muted",
        )}
      >
        <Icon
          icon={
            <svg width="24" height="24" viewBox="0 0 16 16" fill="none">
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          className={cn(
            "w-6 h-6",
            canScrollRight ? "text-white" : "text-nav-accent-dim",
          )}
        />
      </CustomButton>
    </Container>
  );
};
