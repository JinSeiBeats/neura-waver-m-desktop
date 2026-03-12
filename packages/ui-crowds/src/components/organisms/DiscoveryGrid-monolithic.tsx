"use client";

import React, { useState } from "react";
import {
  Search,
  Grid,
  List,
  Play,
  Star,
  MapPin,
  Users,
  Instagram,
  Heart,
  CheckCircle,
  Music,
  Video,
} from "lucide-react";

interface DiscoveryGridProps {
  creators: Creator[];
  loading?: boolean;
  onCreatorClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  className?: string;
  customToggle?: React.ReactNode;
}

interface Creator {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  followers: number;
  city: string;
  categories: string[];
  platforms: {
    instagram?: boolean;
    tiktok?: boolean;
    ugc?: boolean;
    youtube?: boolean;
  };
  instagramHandle?: string;
  tiktokHandle?: string;
  youtubeHandle?: string;
  isFavorite?: boolean;
  // Enhanced filter properties
  ageRange?: string;
  gender?: string;
  birthDate?: string;
  rates?: {
    postRate?: number;
    storyRate?: number;
    videoRate?: number;
    currency?: string;
  };
  isVerified?: boolean;
  ugcSpecialization?: boolean;
  averageRating?: number;
  totalReviews?: number;
  responseTimeHours?: number;
}

type ViewMode = "gallery" | "list" | "clips";

const ViewToggle: React.FC<{
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
}> = ({ viewMode, onViewChange }) => (
  <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
    <button
      onClick={() => onViewChange("gallery")}
      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
        viewMode === "gallery"
          ? "bg-background text-foreground shadow-sm"
          : "text-nav-accent-dim hover:text-foreground"
      }`}
    >
      <Grid className="w-4 h-4" />
    </button>
    <button
      onClick={() => onViewChange("list")}
      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
        viewMode === "list"
          ? "bg-background text-foreground shadow-sm"
          : "text-nav-accent-dim hover:text-foreground"
      }`}
    >
      <List className="w-4 h-4" />
    </button>
    <button
      onClick={() => onViewChange("clips")}
      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
        viewMode === "clips"
          ? "bg-background text-foreground shadow-sm"
          : "text-nav-accent-dim hover:text-foreground"
      }`}
    >
      <Play className="w-4 h-4" />
    </button>
  </div>
);

const CreatorCardGallery: React.FC<{
  creator: Creator;
  onClick: () => void;
  onFavoriteToggle: () => void;
}> = ({ creator, onClick, onFavoriteToggle }) => (
  <div
    className="bg-card rounded-lg shadow-sm border border-border overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
    onClick={onClick}
  >
    <div className="relative aspect-square">
      <img
        src={creator.image || "/images/placeholder-avatar.png"}
        alt={creator.name}
        className="w-full h-full object-cover"
      />
      <button
        onClick={(e) => {
          e.stopPropagation();
          onFavoriteToggle();
        }}
        className="absolute top-2 right-2 p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-background transition-colors"
      >
        <Heart
          className={`w-4 h-4 ${creator.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim"}`}
        />
      </button>
      {creator.platforms.instagram && (
        <div className="absolute bottom-2 left-2 bg-primary text-white px-2 py-1 rounded text-xs font-medium">
          IG
        </div>
      )}
    </div>
    <div className="p-3">
      <h3 className="font-medium text-foreground truncate">{creator.name}</h3>
      <div className="flex items-center gap-2 mt-1">
        <div className="flex items-center gap-1">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs text-nav-accent-dim">
            {(creator.averageRating || creator.rating || 0).toFixed(1)}
          </span>
          {creator.totalReviews && (
            <span className="text-xs text-nav-accent-dim">
              ({creator.totalReviews})
            </span>
          )}
        </div>
        {creator.isVerified && (
          <CheckCircle className="w-3 h-3 text-blue-500" />
        )}
      </div>
      <div className="flex items-center gap-1 mt-1 text-xs text-nav-accent-dim">
        <Users className="w-3 h-3" />
        <span>
          {creator.followers != null && creator.followers >= 1000
            ? `${(creator.followers / 1000).toFixed(0)}K`
            : (creator.followers ?? "0")}
        </span>
        <span>•</span>
        <MapPin className="w-3 h-3" />
        <span>{creator.city}</span>
      </div>
      <div className="flex gap-1 mt-1">
        {creator.platforms.instagram && (
          <div className="bg-accent text-accent-foreground px-1 py-0.5 rounded text-xs">
            IG
          </div>
        )}
        {creator.tiktokHandle && (
          <div className="bg-muted text-nav-accent-dim px-1 py-0.5 rounded text-xs">
            TT
          </div>
        )}
        {creator.ugcSpecialization && (
          <div className="bg-blue-100 text-blue-700 px-1 py-0.5 rounded text-xs">
            UGC
          </div>
        )}
      </div>
    </div>
  </div>
);

const CreatorCardList: React.FC<{
  creator: Creator;
  onClick: () => void;
  onFavoriteToggle: () => void;
}> = ({ creator, onClick, onFavoriteToggle }) => (
  <div
    className="bg-card rounded-lg shadow-sm border border-border p-4 cursor-pointer hover:shadow-md transition-shadow"
    onClick={onClick}
  >
    <div className="flex items-center gap-4">
      <div className="relative w-16 h-16 flex-shrink-0">
        <img
          src={creator.image || "/images/placeholder-avatar.png"}
          alt={creator.name}
          className="w-full h-full object-cover rounded-lg"
        />
        {creator.platforms.instagram && (
          <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1 rounded text-xs">
            <Instagram className="w-3 h-3" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground">{creator.name}</h3>
        <p className="text-sm text-nav-accent-dim truncate">
          Social Media Influencer | Marketing Expert | {creator.instagramHandle}
        </p>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-nav-accent-dim">
              {(creator.averageRating || creator.rating || 0).toFixed(1)}
            </span>
            {creator.totalReviews && (
              <span className="text-xs text-nav-accent-dim">
                ({creator.totalReviews})
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
            <Users className="w-4 h-4" />
            <span>
              {creator.followers != null && creator.followers >= 1000
                ? `${(creator.followers / 1000).toFixed(0)}K`
                : (creator.followers ?? "0")}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
            <MapPin className="w-4 h-4" />
            <span>{creator.city}</span>
          </div>
          {creator.isVerified && (
            <div className="flex items-center gap-1 text-sm text-blue-600">
              <CheckCircle className="w-4 h-4" />
              <span>Verified</span>
            </div>
          )}
        </div>
        <div className="flex gap-1 mt-2">
          {creator.platforms.instagram && (
            <span className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-medium">
              Instagram
            </span>
          )}
          {creator.tiktokHandle && (
            <span className="bg-muted text-nav-accent-dim px-2 py-1 rounded text-xs font-medium">
              TikTok
            </span>
          )}
          {creator.ugcSpecialization && (
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
              UGC
            </span>
          )}
          {creator.rates?.postRate && (
            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
              €{creator.rates.postRate}+
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavoriteToggle();
          }}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
        >
          <Heart
            className={`w-5 h-5 ${creator.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim"}`}
          />
        </button>
        <button
          onClick={onClick}
          className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Profile
        </button>
      </div>
    </div>
  </div>
);

export const DiscoveryGrid: React.FC<DiscoveryGridProps> = ({
  creators,
  loading,
  onCreatorClick,
  onFavoriteToggle,
  className,
  customToggle,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCreators = creators.filter(
    (creator) =>
      creator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creator.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creator.categories.some((cat) =>
        cat.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
  );

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-card border-b border-border p-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                Discovery
              </h1>
              <p className="text-sm text-nav-accent-dim mt-1">
                {filteredCreators.length} Ergebnisse
              </p>
            </div>
            {customToggle && (
              <div className="flex items-center">{customToggle}</div>
            )}
          </div>
          <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
        </div>

        {/* Search Bar */}
        <div className="relative mt-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-nav-accent-dim" />
          <input
            type="text"
            placeholder="Search creators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-ring"
          />
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 p-6 overflow-y-auto min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredCreators.length === 0 ? (
          <div className="text-center text-nav-accent-dim mt-8">
            <Users className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
            <h3 className="text-lg font-medium mb-2">No creators found</h3>
            <p>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            {viewMode === "gallery" && (
              <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 w-full">
                {filteredCreators.map((creator) => (
                  <CreatorCardGallery
                    key={creator.id}
                    creator={creator}
                    onClick={() => onCreatorClick(creator)}
                    onFavoriteToggle={() => onFavoriteToggle(creator.id)}
                  />
                ))}
              </div>
            )}

            {viewMode === "list" && (
              <div className="space-y-3">
                {filteredCreators.map((creator) => (
                  <CreatorCardList
                    key={creator.id}
                    creator={creator}
                    onClick={() => onCreatorClick(creator)}
                    onFavoriteToggle={() => onFavoriteToggle(creator.id)}
                  />
                ))}
              </div>
            )}

            {viewMode === "clips" && (
              <div className="text-center text-nav-accent-dim mt-8">
                <Play className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
                <h3 className="text-lg font-medium mb-2">Clips View</h3>
                <p>Coming soon - video preview functionality</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
