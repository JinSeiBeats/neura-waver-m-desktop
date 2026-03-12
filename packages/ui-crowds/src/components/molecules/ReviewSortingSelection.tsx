import React from "react";
import { ComboBox, ComboBoxItem, Container } from "../atoms/";
import { cn } from "@/lib/utils";

/**
 * Props for ReviewSortingSelection
 * @param value - Currently selected sorting option
 * @param onChange - Handler for selection change
 * @param sortingOptions - Optional array of sorting options, falls back to default if not provided
 * @param className - Additional CSS classes
 */
export interface ReviewSortingSelectionProps {
  value: string;
  onChange: (value: string) => void;
  sortingOptions?: ComboBoxItem[];
  className?: string;
}

/**
 * Molecule: ReviewSortingSelection
 * A specialized sorting selection component for reviews with predefined options
 */
export const ReviewSortingSelection: React.FC<ReviewSortingSelectionProps> = ({
  value,
  onChange,
  sortingOptions = [
    { value: "most-relevant", label: "Most relevant" },
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "highest-rating", label: "Highest rating" },
    { value: "lowest-rating", label: "Lowest rating" },
  ],
  className = "",
}) => {
  return (
    <Container className={cn("flex justify-end", className)}>
      <ComboBox
        items={sortingOptions}
        value={value}
        onChange={onChange}
        triggerClassName="bg-card border border-accent-dim px-4 py-3 backdrop-blur-sm focus:ring-0 focus:border-transparent"
        itemClassName="hover:bg-primary hover:text-white font-size-lg p-xl"
        size="lg"
      />
    </Container>
  );
};
