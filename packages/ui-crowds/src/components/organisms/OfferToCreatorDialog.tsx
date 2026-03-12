"use client";

import React, { useState, useMemo } from "react";
import { X, Search, Star } from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface CreatorOption {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  followers: number;
  isFavorite?: boolean;
  instagramHandle?: string;
}

export interface OfferToCreatorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSendOffer: (creatorId: string) => void;
  creators: CreatorOption[];
  className?: string;
}

export const OfferToCreatorDialog: React.FC<OfferToCreatorDialogProps> = ({
  isOpen,
  onClose,
  onSendOffer,
  creators,
  className,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(
    null,
  );

  // Debug logging when dialog opens or creators change
  React.useEffect(() => {
    if (isOpen) {
      const favoriteCount = creators.filter((c) => c.isFavorite).length;
      console.log("[OfferToCreatorDialog] Dialog opened with creators:", {
        total: creators.length,
        favorites: favoriteCount,
        favoriteCreators: creators
          .filter((c) => c.isFavorite)
          .map((c) => ({ id: c.id, name: c.name, isFavorite: c.isFavorite })),
      });
    }
  }, [isOpen, creators]);

  // Filter creators by search query and prioritize favorites
  const filteredCreators = useMemo(() => {
    let filtered = creators;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (creator) =>
          creator.name.toLowerCase().includes(query) ||
          creator.instagramHandle?.toLowerCase().includes(query),
      );
    }

    // Sort: favorites first, then by rating
    const sorted = filtered.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return b.rating - a.rating;
    });

    console.log("[OfferToCreatorDialog] Filtered creators:", {
      total: sorted.length,
      favorites: sorted.filter((c) => c.isFavorite).length,
      searchQuery,
    });

    return sorted;
  }, [creators, searchQuery]);

  const handleSendOffer = () => {
    if (selectedCreatorId) {
      onSendOffer(selectedCreatorId);
      setSelectedCreatorId(null);
      setSearchQuery("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        className,
      )}
    >
      {/* Backdrop - force rebuild */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Dialog */}
      <div
        className="relative bg-card rounded-lg shadow-lg w-full max-w-2xl border-2 border-secondary flex flex-col"
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-border flex-shrink-0">
          <h2 className="text-2xl font-bold">Send Offer to Creator</h2>
          <button
            onClick={onClose}
            className="text-nav-accent-dim hover:text-primary transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-border flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-nav-accent-dim" />
            <input
              type="text"
              placeholder="Search creators by name or handle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Creator List */}
        <div className="overflow-y-auto flex-1 p-4" style={{ minHeight: 0 }}>
          {filteredCreators.length === 0 ? (
            <div className="text-center py-12 text-nav-accent-dim">
              <p className="text-lg">No creators found</p>
              <p className="text-sm mt-2">Try adjusting your search</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredCreators.map((creator) => (
                <div
                  key={creator.id}
                  onClick={() => setSelectedCreatorId(creator.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all",
                    selectedCreatorId === creator.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50 hover:bg-muted",
                  )}
                >
                  {/* Creator Image */}
                  <div className="relative">
                    {creator.image ? (
                      <img
                        src={creator.image}
                        alt={creator.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-2xl font-bold text-nav-accent-dim">
                          {creator.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {creator.isFavorite && (
                      <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-1">
                        <Star className="w-3 h-3 text-white fill-white" />
                      </div>
                    )}
                  </div>

                  {/* Creator Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{creator.name}</h3>
                      {creator.isFavorite && (
                        <span className="text-xs bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded-full">
                          Favorite
                        </span>
                      )}
                    </div>
                    {creator.instagramHandle && (
                      <p className="text-sm text-nav-accent-dim">
                        @{creator.instagramHandle}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-1 text-sm text-nav-accent-dim">
                      <span>
                        ⭐{" "}
                        {creator.rating != null
                          ? creator.rating.toFixed(1)
                          : "0.0"}
                      </span>
                      <span>
                        👥{" "}
                        {creator.followers != null
                          ? creator.followers.toLocaleString()
                          : "0"}{" "}
                        followers
                      </span>
                    </div>
                  </div>

                  {/* Selection Indicator */}
                  {selectedCreatorId === creator.id && (
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-3 border-t border-border flex-shrink-0">
          <CustomButton onClick={onClose} variant="outline">
            Cancel
          </CustomButton>
          <CustomButton
            onClick={handleSendOffer}
            disabled={!selectedCreatorId}
            className="bg-primary hover:bg-primary/90 text-white font-semibold"
          >
            Send Offer
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
