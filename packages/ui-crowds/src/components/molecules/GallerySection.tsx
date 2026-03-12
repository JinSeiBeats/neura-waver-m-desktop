import React from "react";
import { cn } from "@/lib/utils";
import { Image } from "../atoms";

/**
 * Props for GallerySection
 * @param images - Array of image objects with src and alt text
 * @param title - Optional title for the gallery section
 * @param columns - Number of columns in the grid (default: 3)
 * @param className - Custom class for styling
 * @param style - Custom inline styles
 * @param onImageClick - Handler for image click events
 */
export interface GallerySectionProps {
  images: Array<{
    src: string;
    alt?: string;
    id?: string | number;
  }>;
  title?: string;
  columns?: number;
  className?: string;
  style?: React.CSSProperties;
  onImageClick?: (
    image: { src: string; alt?: string; id?: string | number },
    index: number,
  ) => void;
}

/**
 * Molecule: GallerySection
 * A responsive gallery component for displaying images in a grid layout.
 * Features optional title, customizable columns, and click handling.
 */
export const GallerySection: React.FC<GallerySectionProps> = ({
  images,
  title,
  columns = 3,
  className,
  style,
  onImageClick,
}) => {
  if (!images || images.length === 0) {
    return null;
  }

  const gridColsClass =
    {
      1: "grid-cols-1",
      2: "grid-cols-2",
      3: "grid-cols-2 sm:grid-cols-3",
      4: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
      5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
      6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-6",
    }[columns] || "grid-cols-2 sm:grid-cols-3";

  return (
    <div className={cn("w-full space-y-4", className)} style={style}>
      {/* Title */}
      {title && (
        <h2 className="text-xl sm:text-2xl font-bold text-white text-center">
          {title}
        </h2>
      )}

      {/* Image Grid */}
      <div className={cn("grid gap-2 sm:gap-3", gridColsClass)}>
        {images.map((image, index) => (
          <div
            key={image.id || `gallery-image-${index}`}
            className={cn(
              "relative aspect-square overflow-hidden rounded-lg",
              "bg-muted group",
              onImageClick &&
                "cursor-pointer hover:opacity-90 transition-opacity duration-200",
            )}
            onClick={() => onImageClick?.(image, index)}
          >
            <Image
              src={image.src}
              alt={image.alt || `Gallery image ${index + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />

            {/* Hover overlay */}
            {onImageClick && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
