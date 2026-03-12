import React from "react";

/**
 * Props for ImageSliderDots
 * @param totalImages - Total number of images
 * @param currentIndex - Current active image index
 * @param onDotClick - Handler for dot click
 * @param className - Custom class
 */
export interface ImageSliderDotsProps {
  totalImages: number;
  currentIndex: number;
  onDotClick: (index: number) => void;
  className?: string;
}

/**
 * Atom: ImageSliderDots
 * Navigation dots for image slider with active state indication.
 */
export const ImageSliderDots: React.FC<ImageSliderDotsProps> = ({
  totalImages,
  currentIndex,
  onDotClick,
  className = "",
}) => {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {Array.from({ length: totalImages }).map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onDotClick(index)}
          className={`
                        w-3.5 h-3.5 rounded-full border transition-all duration-200 ease-in-out
                        hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/50
                        ${
                          index === currentIndex
                            ? "bg-white border-white"
                            : "bg-muted-foreground/30 border-white hover:bg-white/50"
                        }
                    `}
          aria-label={`Go to image ${index + 1}`}
        />
      ))}
    </div>
  );
};
