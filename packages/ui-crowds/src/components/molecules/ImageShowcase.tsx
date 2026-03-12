import React, { useState, useEffect } from "react";
import { ImageSliderDots } from "../atoms/";

/**
 * Props for ImageShowcase
 * @param images - Array of image objects with src and alt
 * @param className - Custom class for the showcase container
 * @param style - Custom style for the showcase container
 * @param autoSlide - Whether to automatically slide through images (default: false)
 * @param autoSlideInterval - Interval in milliseconds for auto sliding (default: 3000)
 * @param onImageChange - Callback when image changes
 * @param showDots - Whether to show navigation dots (default: true)
 */
export interface ImageShowcaseProps {
  images: Array<{ src: string; alt: string }>;
  className?: string;
  style?: React.CSSProperties;
  autoSlide?: boolean;
  autoSlideInterval?: number;
  onImageChange?: (index: number) => void;
  showDots?: boolean;
}

/**
 * Molecule: ImageShowcase
 * A comprehensive image showcase component with a main display image,
 * thumbnail navigation, and navigation dots. Features smooth transitions
 * and keyboard navigation support.
 */
export const ImageShowcase: React.FC<ImageShowcaseProps> = ({
  images,
  className = "",
  style = {},
  autoSlide = false,
  autoSlideInterval = 3000,
  onImageChange,
  showDots = true,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide functionality
  useEffect(() => {
    if (!autoSlide || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, autoSlideInterval);

    return () => clearInterval(interval);
  }, [autoSlide, autoSlideInterval, images.length]);

  // Notify parent of image change
  useEffect(() => {
    onImageChange?.(currentIndex);
  }, [currentIndex, onImageChange]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length]);

  const handleDotClick = (index: number) => {
    setCurrentIndex(index);
  };

  const handleThumbnailClick = (index: number) => {
    setCurrentIndex(index);
  };

  if (!images || images.length === 0) {
    return null;
  }

  const defaultStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    width: "100%",
    ...style,
  };

  const mainImageContainerStyle: React.CSSProperties = {
    position: "relative",
    width: "70%",
    height: "400px", // Set explicit height for Next.js Image with fill
    borderRadius: "20px",
    overflow: "hidden",
    backgroundColor: "#f3f4f6",
  };

  const dotsContainerStyle: React.CSSProperties = {
    position: "absolute",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 10,
  };

  const thumbnailContainerStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.25rem",
    flexWrap: "wrap",
    justifyContent: "center",
    width: "70%",
  };

  const thumbnailStyle: React.CSSProperties = {
    width: "19%",
    height: "100px",
    borderRadius: "8px",
    overflow: "hidden",
    cursor: "pointer",
    border: "2px solid transparent",
    transition: "all 200ms ease-in-out",
    opacity: 0.7,
  };

  return (
    <div style={defaultStyle} className={className}>
      {/* Main Image Display */}
      <div style={mainImageContainerStyle}>
        <img
          src={images[currentIndex].src}
          alt={images[currentIndex].alt}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Navigation Dots */}
        {images.length > 1 && showDots && (
          <div style={dotsContainerStyle}>
            <ImageSliderDots
              totalImages={images.length}
              currentIndex={currentIndex}
              onDotClick={handleDotClick}
            />
          </div>
        )}
      </div>

      {/* Thumbnail Navigation */}
      {images.length > 1 && (
        <div style={thumbnailContainerStyle}>
          {images.map(
            (image, index) =>
              index !== currentIndex && (
                <div
                  key={index}
                  style={{ ...thumbnailStyle, position: "relative" }}
                  onClick={() => handleThumbnailClick(index)}
                  className="thumbnail-container"
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
};
