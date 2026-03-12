import React from "react";
import { cn } from "@/lib/utils";

/**
 * Interface for company image data
 */
export interface CompanyImage {
  id: string;
  src: string;
  alt?: string;
  name?: string;
}

/**
 * Props for CompanyBanner
 */
export interface CompanyBannerProps {
  /** Array of company images to display */
  images: CompanyImage[];
  /** Animation duration in seconds (default: 30) */
  animationDuration?: number;
  /** Pause animation on hover (default: true) */
  pauseOnHover?: boolean;
  /** Additional CSS classes for the container */
  className?: string;
  /** Additional CSS classes for image items */
  imageClassName?: string;
  /** Height of the banner in pixels (default: 103) */
  height?: number;
  /** Show duplicated images for seamless infinite scroll (default: true) */
  showDuplicates?: boolean;
}

/**
 * Atom: CompanyBanner
 *
 * A horizontal scrolling banner that displays company images in a continuous loop.
 * Features smooth infinite scrolling animation that can be paused on hover.
 *
 * @example
 * ```tsx
 * const images = [
 *   { id: "1", src: "/company-a.png", alt: "Company A" },
 *   { id: "2", src: "/company-b.png", alt: "Company B" },
 * ];
 *
 * <CompanyBanner
 *   images={images}
 *   animationDuration={25}
 *   pauseOnHover={true}
 * />
 * ```
 */
export const CompanyBanner: React.FC<CompanyBannerProps> = ({
  images,
  animationDuration = 30,
  pauseOnHover = true,
  className,
  imageClassName,
  height = 103,
  showDuplicates = true,
}) => {
  // Don't render if no images provided
  if (!images || images.length === 0) {
    return null;
  }

  // Duplicate images multiple times for seamless infinite scroll
  const displayImages = showDuplicates
    ? [...images, ...images, ...images, ...images]
    : images;

  // Calculate the total width needed for all images
  const imageWidth = 200; // Width per image in pixels
  const imageGap = 20; // Gap between images in pixels
  const totalWidth = images.length * (imageWidth + imageGap);

  return (
    <div
      className={cn(
        "w-full overflow-hidden bg-card rounded-xl border border-border",
        className,
      )}
      style={{ height: `${height}px` }}
    >
      <div
        className={cn(
          "flex items-center h-full whitespace-nowrap gap-2",
          pauseOnHover && "hover:[animation-play-state:paused]",
        )}
        style={{
          animation: `scroll-horizontal ${animationDuration}s linear infinite`,
          width: "max-content",
        }}
      >
        {displayImages.map((image, index) => (
          <div
            key={`${image.id}-${index}`}
            className={cn(
              "flex-shrink-0 flex items-center justify-center mx-2.5",
              "transition-all duration-300 hover:scale-105",
              imageClassName,
            )}
            style={{
              width: `${imageWidth}px`,
              height: `${height - 20}px`, // Slightly smaller than container
            }}
          >
            <img
              src={image.src}
              alt={image.alt || image.name || `Company image ${index + 1}`}
              className="max-w-full max-h-full object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
              loading="lazy"
              onError={(e) => {
                // Fallback for broken images
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
              }}
            />
          </div>
        ))}
      </div>

      {/* CSS animation styles */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes scroll-horizontal {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `,
        }}
      />
    </div>
  );
};
