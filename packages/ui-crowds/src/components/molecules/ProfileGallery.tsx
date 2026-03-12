import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Play, Eye } from "lucide-react";
import { Container } from "../atoms/Container";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../..";

export interface ProfileGalleryItem {
  id: string;
  type: "image" | "video";
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  views?: number;
}

export interface ProfileGalleryProps {
  title?: string;
  items: ProfileGalleryItem[];
  variant?: "grid" | "showcase";
  maxItems?: number;
  onItemClick?: (item: ProfileGalleryItem, index: number) => void;
  className?: string;
}

/**
 * Molecule: ProfileGallery
 * Displays a gallery of portfolio items with grid and showcase variants
 */
export const ProfileGallery: React.FC<ProfileGalleryProps> = ({
  title = "Portfolio",
  items = [],
  variant = "grid",
  maxItems,
  onItemClick,
  className,
}) => {
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const displayItems = maxItems ? items.slice(0, maxItems) : items;

  if (!items || items.length === 0) {
    return (
      <Container
        className={cn("bg-card rounded-xl border p-6", className)}
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">{title}</h3>
        <div className="text-center py-8 text-nav-accent-dim">
          <p>No portfolio items to display yet</p>
        </div>
      </Container>
    );
  }

  const handlePrevious = () => {
    setFeaturedIndex((prev) => (prev > 0 ? prev - 1 : displayItems.length - 1));
  };

  const handleNext = () => {
    setFeaturedIndex((prev) => (prev < displayItems.length - 1 ? prev + 1 : 0));
  };

  if (variant === "showcase") {
    return (
      <Container
        className={cn("bg-card rounded-xl border overflow-hidden", className)}
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="p-6 pb-4">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-nav-accent-dim">
            {displayItems.length} items
          </p>
        </div>

        {/* Featured Item */}
        <div className="relative aspect-[4/3] bg-muted mx-6 rounded-lg overflow-hidden">
          <img
            src={
              displayItems[featuredIndex].thumbnailUrl ||
              displayItems[featuredIndex].url
            }
            alt={displayItems[featuredIndex].caption || "Portfolio item"}
            className="w-full h-full object-cover"
            onClick={() =>
              onItemClick?.(displayItems[featuredIndex], featuredIndex)
            }
          />

          {/* Media Type Indicator */}
          {displayItems[featuredIndex].type === "video" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-black/50 backdrop-blur-sm rounded-full p-3">
                <Play className="w-6 h-6 text-white fill-white" />
              </div>
            </div>
          )}

          {/* Views */}
          {displayItems[featuredIndex].views && (
            <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
              <Eye className="w-3 h-3 text-white" />
              <span className="text-white text-xs">
                {displayItems[featuredIndex].views.toLocaleString()}
              </span>
            </div>
          )}

          {/* Navigation Arrows */}
          {displayItems.length > 1 && (
            <>
              <CustomButton
                onClick={handlePrevious}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4 text-white" />
              </CustomButton>
              <CustomButton
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4 text-white" />
              </CustomButton>
            </>
          )}
        </div>

        {/* Caption */}
        {displayItems[featuredIndex].caption && (
          <div className="p-6 pt-4">
            <p className="text-sm text-nav-accent-dim">
              {displayItems[featuredIndex].caption}
            </p>
          </div>
        )}

        {/* Thumbnails */}
        {displayItems.length > 1 && (
          <div className="px-6 pb-6">
            <div className="flex gap-2 overflow-x-auto">
              {displayItems.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setFeaturedIndex(index)}
                  className={cn(
                    "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all",
                    index === featuredIndex
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-accent-dim hover:border-primary/50",
                  )}
                >
                  <img
                    src={item.thumbnailUrl || item.url}
                    alt={item.caption || "Thumbnail"}
                    className="w-full h-full object-cover"
                  />
                  {item.type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="w-3 h-3 text-white fill-white opacity-75" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </Container>
    );
  }

  // Grid variant (default)
  // Determine grid classes based on item count to prevent oversizing
  const getGridClasses = () => {
    const count = displayItems.length;
    if (count === 1) return "grid-cols-1 max-w-xs mx-auto";
    if (count === 2) return "grid-cols-2 max-w-md mx-auto";
    if (count === 3) return "grid-cols-3 max-w-xl mx-auto";
    return "grid-cols-2 sm:grid-cols-3 md:grid-cols-4";
  };

  return (
    <Container
      className={cn("bg-card rounded-xl border p-6", className)}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <span className="text-sm text-nav-accent-dim">
          {displayItems.length} items
        </span>
      </div>

      <div className={cn("grid gap-2", getGridClasses())}>
        {displayItems.map((item, index) => (
          <div
            key={item.id}
            className="group relative aspect-square bg-muted rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all"
            onClick={() => onItemClick?.(item, index)}
          >
            <img
              src={item.thumbnailUrl || item.url}
              alt={item.caption || "Portfolio item"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />

            {/* Media Type Indicator */}
            {item.type === "video" && (
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-2">
                  <Play className="w-4 h-4 text-white fill-white" />
                </div>
              </div>
            )}

            {/* Views */}
            {item.views && (
              <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-3 h-3 text-white" />
                <span className="text-white text-xs">
                  {item.views.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {maxItems && items.length > maxItems && (
        <div className="text-center mt-4">
          <span className="text-sm text-nav-accent-dim">
            +{items.length - maxItems} more items
          </span>
        </div>
      )}
    </Container>
  );
};
