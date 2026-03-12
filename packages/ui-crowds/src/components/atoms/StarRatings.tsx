import React from "react";
import { cn } from "@/lib/utils";

/**
 * Props for StarRatings
 * @param rating - The rating value (supports decimals like 3.5)
 * @param maxStars - Maximum number of stars to display (default: 5)
 * @param size - Size of the stars in pixels (default: 24)
 * @param className - Custom class for styling
 */
export interface StarRatingsProps {
  rating: number;
  maxStars?: number;
  size?: number;
  className?: string;
}

/**
 * Atom: StarRatings
 * Displays configurable number of stars with partial filling based on the rating value.
 * Supports decimal ratings (e.g., 3.5 out of 5 shows 3.5 filled stars, or 7.5 out of 10 shows 7.5 filled stars).
 */
export const StarRatings: React.FC<StarRatingsProps> = ({
  rating,
  maxStars = 5,
  size = 24,
  className = "",
}) => {
  const clampedRating = Math.max(0, Math.min(maxStars, rating));

  const renderStar = (index: number) => {
    const fillPercentage = Math.max(0, Math.min(1, clampedRating - index));
    const starId = `star-${index}-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div
        key={index}
        className={`${className} relative p-sm`}
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 19 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0"
        >
          <defs>
            <linearGradient
              id={`gradient-${starId}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset={`${fillPercentage * 100}%`} stopColor="#FC0" />
              <stop offset={`${fillPercentage * 100}%`} stopColor="#E5E7EB" />
            </linearGradient>
          </defs>
          <path
            d="M11.5111 1.54632L12.1752 3.55877C12.4753 4.49022 13.3399 5.12343 14.3185 5.12847H16.4114C17.393 5.12224 18.2657 5.75197 18.5692 6.68547C18.8727 7.61896 18.5372 8.64154 17.7396 9.21374L16.019 10.4615C15.2269 11.0365 14.8941 12.0554 15.1939 12.9871L15.858 14.9995C16.1865 15.9344 15.8658 16.9742 15.0678 17.5617C14.2698 18.1492 13.1817 18.1466 12.3865 17.5553L10.6961 16.2976C9.90365 15.7235 8.83209 15.7235 8.03965 16.2976L6.3492 17.5553C5.55845 18.1341 4.48436 18.1356 3.69196 17.5591C2.89956 16.9826 2.57044 15.9602 2.87773 15.0297L3.54183 13.0173C3.84165 12.0855 3.50879 11.0667 2.71673 10.4916L0.95584 9.2238C0.142105 8.65042 -0.199126 7.61113 0.116361 6.66699C0.431848 5.72285 1.32933 5.09747 2.3243 5.12847H4.41725C5.39047 5.12629 6.2534 4.50239 6.5605 3.57889L7.22461 1.56644C7.52233 0.636901 8.38452 0.00460743 9.36056 2.50631e-05C10.3366 -0.0045573 11.2047 0.619613 11.5111 1.54632Z"
            fill={`url(#gradient-${starId})`}
            stroke="none"
          />
        </svg>
      </div>
    );
  };

  return (
    <div className={cn("flex items-center", className)}>
      {Array.from({ length: maxStars }, (_, index) => renderStar(index))}
    </div>
  );
};
