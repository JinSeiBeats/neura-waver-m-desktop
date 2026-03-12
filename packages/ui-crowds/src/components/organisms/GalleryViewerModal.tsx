"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Gallery image data for the viewer modal
 */
export interface GalleryImage {
  id: string;
  src: string;
  alt?: string;
  isLiked?: boolean;
  likesCount?: number;
}

/**
 * Props for GalleryViewerModal
 */
export interface GalleryViewerModalProps {
  /** Array of images to display */
  images: GalleryImage[];
  /** Initial image index to display (default: 0) */
  initialIndex?: number;
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when modal is closed */
  onClose: () => void;
  /** Callback when like button is clicked */
  onLike?: (imageId: string) => void;
  /** Set of image IDs that are liked */
  likedImages?: Set<string>;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Organism: GalleryViewerModal
 * Full-screen image viewer modal with navigation and like functionality.
 * Features:
 * - Full-screen overlay with dark backdrop
 * - Previous/Next navigation with arrow buttons
 * - Keyboard navigation (arrow keys, ESC to close)
 * - Like functionality with heart icon
 * - Image counter display
 * - Responsive design for mobile and desktop
 */
export const GalleryViewerModal: React.FC<GalleryViewerModalProps> = ({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
  onLike,
  likedImages,
  className,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Reset index when modal opens with new initialIndex
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  // Navigation handlers
  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [images.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "ArrowRight":
          goToNext();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, goToPrevious, goToNext]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !images || images.length === 0) {
    return null;
  }

  const currentImage = images[currentIndex];
  const isLiked = likedImages?.has(currentImage.id) || currentImage.isLiked;

  const handleLike = () => {
    if (onLike) {
      onLike(currentImage.id);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-black/95",
        "flex items-center justify-center",
        className,
      )}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      {/* Header: Close button and counter */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
          aria-label="Close viewer"
        >
          <X className="w-6 h-6" />
        </button>
        <span className="text-white text-sm font-medium px-3 py-1 rounded-full bg-white/10">
          {currentIndex + 1} / {images.length}
        </span>
      </div>

      {/* Navigation: Previous button */}
      {images.length > 1 && (
        <button
          onClick={goToPrevious}
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white z-10"
          aria-label="Previous image"
        >
          <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>
      )}

      {/* Main image container */}
      <div
        className="relative max-w-[90vw] max-h-[80vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={currentImage.src}
          alt={currentImage.alt || `Image ${currentIndex + 1}`}
          className="max-w-full max-h-[80vh] object-contain rounded-lg"
        />
      </div>

      {/* Navigation: Next button */}
      {images.length > 1 && (
        <button
          onClick={goToNext}
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white z-10"
          aria-label="Next image"
        >
          <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>
      )}

      {/* Footer: Like button and count */}
      <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center items-center gap-4 z-10">
        {onLike && (
          <button
            onClick={handleLike}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full transition-colors",
              isLiked
                ? "bg-red-500/90 text-white hover:bg-red-500"
                : "bg-white/10 text-white hover:bg-white/20",
            )}
            aria-label={isLiked ? "Unlike image" : "Like image"}
          >
            <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
            <span className="text-sm font-medium">
              {isLiked ? "Liked" : "Like"}
            </span>
          </button>
        )}
        {currentImage.likesCount !== undefined &&
          currentImage.likesCount > 0 && (
            <span className="text-white/70 text-sm">
              {currentImage.likesCount.toLocaleString()}{" "}
              {currentImage.likesCount === 1 ? "like" : "likes"}
            </span>
          )}
      </div>
    </div>
  );
};
