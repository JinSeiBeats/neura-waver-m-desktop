"use client";

import React from "react";
import { X, Eye, Play } from "lucide-react";

export interface GalleryItemData {
  id: string;
  type: "image" | "video";
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  views?: number;
  createdAt?: string;
}

export interface GalleryItemProps {
  item: GalleryItemData;
  isEditable: boolean;
  onRemove?: (id: string) => void;
  onView?: (item: GalleryItemData) => void;
  size?: "small" | "medium" | "large";
  showOverlay?: boolean;
  className?: string;
}

export const GalleryItem: React.FC<GalleryItemProps> = ({
  item,
  isEditable,
  onRemove,
  onView,
  size = "medium",
  showOverlay = true,
  className = "",
}) => {
  const sizeClasses = {
    small: "aspect-square w-16 h-16",
    medium: "aspect-square w-24 h-24",
    large: "aspect-square w-32 h-32",
  };

  const handleClick = () => {
    if (isEditable && onRemove) {
      if (confirm("Remove this gallery item?")) {
        onRemove(item.id);
      }
    } else if (onView) {
      onView(item);
    } else {
      // Default: open in new tab
      window.open(item.url, "_blank");
    }
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemove && confirm("Remove this gallery item?")) {
      onRemove(item.id);
    }
  };

  const handleViewClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onView) {
      onView(item);
    }
  };

  return (
    <div
      className={`${sizeClasses[size]} bg-muted rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform relative group ${className}`}
      onClick={handleClick}
    >
      {/* Main Image/Video */}
      <img
        src={item.thumbnailUrl || item.url}
        alt={item.caption || `Gallery item ${item.id}`}
        className="w-full h-full object-cover"
      />

      {/* Video Indicator */}
      {item.type === "video" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <Play className="w-6 h-6 text-white" />
        </div>
      )}

      {/* Overlay Actions */}
      {showOverlay && (
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          {onView && (
            <button
              onClick={handleViewClick}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
              title="View full size"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}

          {isEditable && onRemove && (
            <button
              onClick={handleRemoveClick}
              className="p-2 bg-red-500/80 backdrop-blur-sm rounded-full text-white hover:bg-red-500 transition-colors"
              title="Remove item"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Views Counter */}
      {item.views && (
        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
          <Eye className="w-3 h-3 inline mr-1" />
          {item.views}
        </div>
      )}
    </div>
  );
};
