"use client";

import React from "react";
import {
  Star,
  MapPin,
  Users,
  Instagram,
  Heart,
  CheckCircle,
  Video,
} from "lucide-react";

export interface Creator {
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
  bio?: string;
  location?: string;
}

export interface CreatorCardProps {
  creator: Creator;
  variant: "gallery" | "list" | "compact";
  onProfileClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  showActions?: boolean;
  className?: string;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({
  creator,
  variant,
  onProfileClick,
  onFavoriteToggle,
  showActions = true,
  className = "",
}) => {
  const handleCardClick = () => {
    onProfileClick(creator);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle(creator.id);
  };

  // Gallery variant - full image card with overlay
  if (variant === "gallery") {
    // Get platform badges to display
    const platformBadges = [];
    if (creator.platforms.instagram) {
      platformBadges.push({ icon: Instagram, label: "IG" });
    }
    if (creator.ugcSpecialization || creator.platforms.ugc) {
      platformBadges.push({ icon: Video, label: "UGC" });
    }
    if (creator.platforms.tiktok || creator.tiktokHandle) {
      platformBadges.push({ icon: Video, label: "TT" });
    }
    if (creator.platforms.youtube || creator.youtubeHandle) {
      platformBadges.push({ icon: Video, label: "YT" });
    }

    return (
      <div
        className={`group relative rounded-lg border overflow-hidden cursor-pointer card-interactive aspect-square ${className}`}
        style={{ borderColor: "var(--color-primary)" }}
        onClick={handleCardClick}
      >
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={creator.image || "/images/placeholder-avatar.png"}
            alt={creator.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Blur overlay using backdrop-filter for performance - no duplicate image loads */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[50%] pointer-events-none z-10"
          style={{
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 100%)",
          }}
        />

        {/* Dark gradient overlay for text readability */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0.5) 80%, rgba(0,0,0,0.7) 100%)",
          }}
        />

        {/* Order Type Badges - Top Left */}
        <div className="absolute top-2 left-2 flex gap-2 z-20">
          {platformBadges.map((badge, index) => {
            const IconComponent = badge.icon;
            return (
              <div
                key={index}
                className="backdrop-blur-sm bg-black/30 border border-white/10 rounded-md px-2 py-1 flex items-center gap-1"
              >
                <IconComponent
                  className="w-3.5 h-3.5 text-white"
                  strokeWidth={2}
                />
                <span className="text-[7.5px] text-white font-normal leading-none tracking-tight">
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Favorite Button - Top Right */}
        {showActions && (
          <button
            onClick={handleFavoriteClick}
            className="absolute top-2 right-2 m-md p-xs backdrop-blur-sm bg-black/50 rounded-full hover:bg-black/40 transition-colors z-20"
            aria-label="Add to favorites"
          >
            <Heart
              className={`w-6 h-6 ${creator.isFavorite ? "text-primary fill-current" : "text-white"}`}
              strokeWidth={1}
            />
          </button>
        )}

        {/* Content Overlay - Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-3 z-20">
          {/* Name and Rating */}
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-[8.5px] font-medium text-white leading-tight truncate">
              {creator.name}
            </h3>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="w-2 h-2 fill-white text-white" strokeWidth={2} />
              <span className="text-[7.5px] font-medium text-white leading-none">
                {(creator.averageRating || creator.rating || 0).toFixed(1)}
              </span>
            </div>
          </div>

          {/* Location */}
          <p className="text-md text-white font-thin leading-none mb-2 tracking-tight">
            {creator.location || creator.city}
          </p>

          {/* Bio/Description */}
          {creator.bio && (
            <p
              className="text-md text-white leading-tight tracking-tight line-clamp-2"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {creator.bio}
            </p>
          )}
        </div>
      </div>
    );
  }

  // List variant - horizontal layout with more details
  if (variant === "list") {
    return (
      <div
        className={`group gradient-fresh rounded-xl shadow-sm border p-5 cursor-pointer card-interactive ${className}`}
        style={{
          borderColor: "hsl(var(--nav-accent) / 0.35)",
          boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.15)",
        }}
        onClick={handleCardClick}
      >
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 flex-shrink-0 img-glow-card rounded-xl">
            <img
              src={creator.image || "/images/placeholder-avatar.png"}
              alt={creator.name}
              className="w-full h-full object-cover rounded-lg"
            />
            {creator.platforms.instagram && (
              <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1.5 rounded-md shadow-sm">
                <Instagram className="w-3 h-3" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-primary">{creator.name}</h3>
            <p className="text-sm text-nav-accent-dim truncate mt-1">
              {creator.instagramHandle && `@${creator.instagramHandle}`}
            </p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm text-nav-accent-dim font-medium">
                  {(creator.averageRating || creator.rating || 0).toFixed(1)}
                </span>
                {creator.totalReviews && (
                  <span className="text-sm text-nav-accent-dim">
                    ({creator.totalReviews})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
                <Users className="w-4 h-4" />
                <span>
                  {creator.followers >= 1000
                    ? `${(creator.followers / 1000).toFixed(0)}K`
                    : creator.followers}
                </span>
              </div>
              <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
                <MapPin className="w-4 h-4" />
                <span>{creator.city}</span>
              </div>
              {creator.isVerified && (
                <div className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">Verified</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-3">
              {creator.platforms.instagram && (
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-md text-xs font-medium">
                  Instagram
                </span>
              )}
              {creator.tiktokHandle && (
                <span className="bg-muted text-nav-accent-dim px-3 py-1 rounded-md text-xs font-medium">
                  TikTok
                </span>
              )}
              {creator.ugcSpecialization && (
                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-md text-xs font-medium">
                  UGC
                </span>
              )}
              {creator.rates?.postRate && (
                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-md text-xs font-medium">
                  €{creator.rates.postRate}+
                </span>
              )}
            </div>
          </div>

          {showActions && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleFavoriteClick}
                className="p-2.5 hover:bg-accent rounded-lg transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${creator.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim hover:text-red-500"}`}
                />
              </button>
              <button
                onClick={handleCardClick}
                className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
              >
                View Profile
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Compact variant - minimal display for sidebars
  if (variant === "compact") {
    return (
      <div
        className={`group flex items-center gap-3 p-3 rounded-lg gradient-fresh hover:brightness-95 cursor-pointer card-interactive ${className}`}
        style={{ boxShadow: "0 0 12px hsl(var(--nav-accent) / 0.1)" }}
        onClick={handleCardClick}
      >
        <div className="relative w-12 h-12 flex-shrink-0 img-glow-card rounded-full">
          <img
            src={creator.image || "/images/placeholder-avatar.png"}
            alt={creator.name}
            className="w-full h-full object-cover rounded-full"
          />
          {creator.isVerified && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
              <Star className="w-2 h-2 text-white fill-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-primary truncate">
            {creator.name}
          </h4>
          <p className="text-xs text-nav-accent-dim truncate">
            {creator.instagramHandle
              ? `@${creator.instagramHandle}`
              : creator.city}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-nav-accent-dim font-medium">
              {(creator.rating || 0).toFixed(1)}
            </span>
          </div>
        </div>

        {showActions && (
          <button
            onClick={handleFavoriteClick}
            className="p-1.5 hover:bg-muted rounded-lg transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${creator.isFavorite ? "fill-red-500 text-red-500" : "text-nav-accent-dim hover:text-red-500"}`}
            />
          </button>
        )}
      </div>
    );
  }

  return null;
};
