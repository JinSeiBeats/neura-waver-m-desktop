"use client";

import React from "react";
import { Plus } from "lucide-react";
import { GalleryItem, GalleryItemData } from "../molecules/GalleryItem";

export interface GalleryManagerProps {
  items: GalleryItemData[];
  isEditable: boolean;
  onAddItem?: (file: File) => Promise<void>;
  onRemoveItem?: (id: string) => void;
  onViewItem?: (item: GalleryItemData) => void;
  maxItems?: number;
  title?: string;
  emptyMessage?: string;
  addButtonText?: string;
  className?: string;
}

export const GalleryManager: React.FC<GalleryManagerProps> = ({
  items,
  isEditable,
  onAddItem,
  onRemoveItem,
  onViewItem,
  maxItems = 25,
  title = "Gallery",
  emptyMessage = "No gallery items yet",
  addButtonText = "Add Gallery Item",
  className = "",
}) => {
  const [isUploading, setIsUploading] = React.useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onAddItem) return;

    if (items.length >= maxItems) {
      alert(`Maximum ${maxItems} gallery items allowed`);
      return;
    }

    setIsUploading(true);
    try {
      await onAddItem(file);
    } catch (error) {
      console.error("Gallery upload failed:", error);
      alert("Failed to upload gallery item");
    } finally {
      setIsUploading(false);
      // Reset the input
      e.target.value = "";
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Gallery Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">
          {isEditable ? `Edit ${title}` : title}
        </h3>

        {/* Add Button - Only shown in edit mode */}
        {isEditable && onAddItem && (
          <label className="inline-flex items-center gap-2 px-4 py-2 border border-accent-dim rounded-lg text-sm font-medium text-foreground hover:bg-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading || items.length >= maxItems}
            />
            <Plus className="w-4 h-4" />
            {isUploading
              ? "Uploading..."
              : `${addButtonText} (${items.length}/${maxItems})`}
          </label>
        )}
      </div>

      {/* Gallery Grid - Responsive based on item count */}
      {items.length > 0 ? (
        <div
          className={`grid gap-2 ${
            items.length === 1
              ? "grid-cols-1 max-w-xs mx-auto"
              : items.length === 2
                ? "grid-cols-2 max-w-md mx-auto"
                : items.length === 3
                  ? "grid-cols-3 max-w-xl mx-auto"
                  : "grid-cols-4"
          }`}
        >
          {items.map((item, index) => (
            <div
              key={item.id}
              className="aspect-square bg-muted rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform"
              onClick={() => {
                if (isEditable && onRemoveItem) {
                  if (confirm("Remove this portfolio item?")) {
                    onRemoveItem(item.id);
                  }
                } else if (onViewItem) {
                  onViewItem(item);
                } else {
                  window.open(item.url, "_blank");
                }
              }}
            >
              <img
                src={item.thumbnailUrl || item.url}
                alt={item.caption || `Portfolio ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 border-2 border-dashed border-accent-dim rounded-lg">
          <div className="text-nav-accent-dim">
            {isEditable ? (
              <div>
                <Plus className="w-8 h-8 mx-auto mb-2 text-nav-accent-dim" />
                <p className="text-sm">
                  Click "Add Gallery Item" to upload your first item
                </p>
                <p className="text-xs mt-1">
                  Supports images and videos • Max {maxItems} items
                </p>
              </div>
            ) : (
              <div>
                <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-muted flex items-center justify-center">
                  <Plus className="w-4 h-4 text-nav-accent-dim" />
                </div>
                <p className="text-sm">{emptyMessage}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gallery Stats */}
      {items.length > 0 && (
        <div className="text-xs text-nav-accent-dim text-center">
          {items.length} of {maxItems} gallery items
          {items.some((item) => item.views) && (
            <span className="ml-2">
              • {items.reduce((sum, item) => sum + (item.views || 0), 0)} total
              views
            </span>
          )}
        </div>
      )}
    </div>
  );
};
