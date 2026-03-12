import React from "react";
import { cn } from "@/lib/utils";
import { Container, Image, Carousel } from "../atoms";

/**
 * Gallery image data
 */
interface GalleryImage {
  src: string;
  alt?: string;
  id?: string | number;
}

/**
 * Props for ProfileGallerySection
 * @param title - Section title (default: "Galerie")
 * @param images - Array of gallery images (auto-carousel if >4, static if ≤4)
 * @param onImageClick - Handler for image click events
 * @param className - Additional CSS classes
 * @param style - Custom inline styles
 * @param autoPlayInterval - Carousel auto-play interval in ms (default: 3000)
 * @param pauseOnHover - Pause carousel on hover (default: true)
 */
export interface ProfileGallerySectionProps {
  title?: string;
  images: GalleryImage[];
  onImageClick?: (image: GalleryImage, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
  autoPlayInterval?: number;
  pauseOnHover?: boolean;
}

/**
 * Organism: ProfileGallerySection
 * Gallery section with 4 images in a row as per Figma design.
 * Exact dimensions: 781x316px with images 178-180px wide x 239px height each.
 * Auto-carousel when >4 images, static grid display when ≤4 images.
 */
export const ProfileGallerySection: React.FC<ProfileGallerySectionProps> = ({
  title = "Galerie",
  images,
  onImageClick,
  className,
  style,
  autoPlayInterval = 5000,
  pauseOnHover = true,
}) => {
  if (!images || images.length === 0) {
    return null;
  }

  const hasCarousel = images.length > 4;
  const displayImages = hasCarousel ? images : images.slice(0, 4);

  // Render a single gallery item
  const renderGalleryItem = (image: GalleryImage, index: number) => (
    <div
      key={image.id || `gallery-image-${index}`}
      className={cn(
        "relative overflow-hidden rounded-xl aspect-[3/4]",
        "bg-muted group cursor-pointer",
        "img-glow-interactive", // Accent border + glow with hover effect
        onImageClick && "hover:opacity-90 transition-opacity duration-200",
      )}
      onClick={() => onImageClick?.(image, index)}
    >
      <Image
        src={image.src}
        alt={image.alt || `Gallery image ${index + 1}`}
        className="w-full h-full object-cover object-center rounded-lg group-hover:scale-105 transition-transform duration-300"
      />

      {/* Hover overlay */}
      {onImageClick && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
      )}
    </div>
  );

  return (
    <Container
      className={cn(
        "bg-card rounded-xl shadow-sm border",
        // Responsive sizing - full width to fill container
        "w-full",
        "p-4 sm:p-6",
        className,
      )}
      style={{ borderColor: "var(--color-primary)", ...style }}
    >
      {/* Title */}
      <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">
        {title}
      </h2>

      {/* Static Grid Display for ≤4 images - responsive columns */}
      {!hasCarousel && (
        <div
          className={cn(
            "grid gap-3 sm:gap-4 p-1 sm:p-2", // Added padding for hover scale overflow
            // Responsive grid columns - 2 on mobile, scale up
            images.length === 1 && "grid-cols-1 max-w-xs mx-auto",
            images.length === 2 && "grid-cols-2",
            images.length === 3 && "grid-cols-2 sm:grid-cols-3",
            images.length >= 4 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
          )}
        >
          {displayImages.map((image, index) => renderGalleryItem(image, index))}
        </div>
      )}

      {/* Carousel Display for >4 images - Continuous smooth scroll */}
      {hasCarousel && (
        <Carousel
          itemsPerSlide={4}
          totalItems={images.length}
          continuousScroll={true}
          scrollSpeed={20}
          pauseOnHover={pauseOnHover}
          showIndicators={false}
        >
          {images.map((image, index) => renderGalleryItem(image, index))}
        </Carousel>
      )}
    </Container>
  );
};
