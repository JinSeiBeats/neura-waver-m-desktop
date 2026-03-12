"use client";

import React, { useState, useEffect } from "react";
import { UserAttributesSidebar } from "../organisms/UserAttributesSidebar";
import { DiscoveryGrid } from "../organisms/DiscoveryGrid";
import { MarketingContainer } from "../organisms/MarketingContainer";
import { JobPosting } from "../molecules/JobCard";

interface DiscoveryPageProps {
  creators: Creator[];
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  loading?: boolean;
  onCreatorClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  onTopProfileClick?: (profileId: string) => void;
  className?: string;
  customToggle?: React.ReactNode;
  initialFavoritesFilter?: boolean;
  viewMode?: "creator" | "business";
  displayType?: "creators" | "jobs";
  jobs?: JobPosting[];
  onJobClick?: (job: JobPosting) => void;
  onApply?: (jobId: string) => void;
  showApplyButton?: boolean;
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
  ageRange?: string; // GEN_Z, MILLENNIAL_YOUNG, etc.
  gender?: string;
  birthDate?: string;
  priceRange?: { min: number; max: number };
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
  // Profile data for filtering
  profile?: {
    personality_traits?: string[];
    content_styles?: string[];
    languages_spoken?: string[];
    interests?: string[];
  };
}

interface TopProfile {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  speciality: string;
  isVerified?: boolean;
}

interface MarketingImage {
  id: string;
  src: string;
  alt: string;
  href?: string;
}

interface FilterState {
  favorites?: boolean;
  platforms: string[];
  location: string;
  priceRange: { min: number; max: number };
  demographics: {
    ageRange: { min: number; max: number };
    gender: string[];
  };
  interests: string[];
  personalityTraits?: string[];
  contentStyles?: string[];
  languagesSpoken?: string[];
  industryTypes?: string[]; // For business users
  followers: { min: number; max: number };
  rating: number;
}

export const DiscoveryPage: React.FC<DiscoveryPageProps> = ({
  creators,
  topProfiles = [],
  marketingImages = [],
  loading = false,
  onCreatorClick,
  onFavoriteToggle,
  onTopProfileClick = () => {},
  className,
  customToggle,
  initialFavoritesFilter = false,
  viewMode = "creator",
  displayType = "creators",
  jobs = [],
  onJobClick,
  onApply,
  showApplyButton = false,
}) => {
  const [filteredCreators, setFilteredCreators] = useState<Creator[]>(creators);
  const [currentFilters, setCurrentFilters] = useState<FilterState>({
    favorites: initialFavoritesFilter,
    platforms: [],
    location: "",
    priceRange: { min: 0, max: 10000 },
    demographics: {
      ageRange: { min: 18, max: 65 },
      gender: [],
    },
    interests: viewMode === "creator" ? [] : [],
    personalityTraits: viewMode === "creator" ? [] : undefined,
    contentStyles: viewMode === "creator" ? [] : undefined,
    industryTypes: viewMode === "business" ? [] : undefined,
    languagesSpoken: [],
    followers: { min: 0, max: 1000000 },
    rating: 0,
  });

  // Enhanced filtering logic with comprehensive filter support
  const applyFilters = (filters: FilterState) => {
    setCurrentFilters(filters);
    let filtered = creators;

    console.log("[DiscoveryFilter] Applying filters:", filters);
    console.log("[DiscoveryFilter] Total creators:", creators.length);
    console.log(
      "[DiscoveryFilter] Sample creator profile:",
      creators[0]?.profile,
    );

    // Favorites filter (show only favorited creators)
    if (filters.favorites) {
      filtered = filtered.filter((creator) => creator.isFavorite === true);
    }

    // Platform filter (enhanced with UGC and TikTok support)
    if (filters.platforms.length > 0) {
      filtered = filtered.filter((creator) =>
        filters.platforms.some((platform) => {
          switch (platform) {
            case "instagram":
              return creator.platforms.instagram;
            case "tiktok":
              return creator.platforms.tiktok || creator.tiktokHandle;
            case "ugc":
              return creator.platforms.ugc || creator.ugcSpecialization;
            case "youtube":
              return creator.platforms.youtube || creator.youtubeHandle;
            default:
              return false;
          }
        }),
      );
    }

    // Location filter (enhanced)
    if (filters.location) {
      filtered = filtered.filter((creator) =>
        creator.city.toLowerCase().includes(filters.location.toLowerCase()),
      );
    }

    // Followers filter
    if (filters.followers.min > 0 || filters.followers.max < 1000000) {
      filtered = filtered.filter(
        (creator) =>
          creator.followers >= filters.followers.min &&
          creator.followers <= filters.followers.max,
      );
    }

    // Price range filter (using rates data)
    if (filters.priceRange.min > 0 || filters.priceRange.max < 10000) {
      filtered = filtered.filter((creator) => {
        if (!creator.rates?.postRate) return true; // Include creators without pricing

        const creatorPrice = creator.rates.postRate;
        return (
          creatorPrice >= filters.priceRange.min &&
          creatorPrice <= filters.priceRange.max
        );
      });
    }

    // Demographics filter
    if (
      filters.demographics.ageRange.min > 18 ||
      filters.demographics.ageRange.max < 65
    ) {
      filtered = filtered.filter((creator) => {
        if (!creator.birthDate) return true; // Include creators without age data

        const age =
          new Date().getFullYear() - new Date(creator.birthDate).getFullYear();
        return (
          age >= filters.demographics.ageRange.min &&
          age <= filters.demographics.ageRange.max
        );
      });
    }

    // Gender filter
    if (filters.demographics.gender.length > 0) {
      filtered = filtered.filter(
        (creator) =>
          !creator.gender ||
          filters.demographics.gender.includes(creator.gender),
      );
    }

    // Rating filter (using average rating)
    if (filters.rating > 0) {
      filtered = filtered.filter(
        (creator) =>
          (creator.averageRating || creator.rating || 0) >= filters.rating,
      );
    }

    // Interests filter (enhanced category matching)
    if (filters.interests.length > 0) {
      console.log(
        "[DiscoveryFilter] Filtering by interests:",
        filters.interests,
      );
      filtered = filtered.filter((creator) => {
        // Check both categories (from profile.interests) and profile.interests directly
        const creatorInterests = creator.categories || [];
        const profileInterests = creator.profile?.interests || [];
        const allInterests = [...creatorInterests, ...profileInterests];

        console.log(
          "[DiscoveryFilter] Creator interests:",
          allInterests,
          "for creator:",
          creator.name,
        );

        return filters.interests.some((interest) =>
          allInterests.some((creatorInterest) =>
            creatorInterest.toLowerCase().includes(interest.toLowerCase()),
          ),
        );
      });
      console.log(
        "[DiscoveryFilter] After interests filter:",
        filtered.length,
        "creators",
      );
    }

    // Personality traits filter
    if (filters.personalityTraits && filters.personalityTraits.length > 0) {
      console.log(
        "[DiscoveryFilter] Filtering by personality traits:",
        filters.personalityTraits,
      );
      filtered = filtered.filter((creator) => {
        // Check both nested profile and flattened user level data
        const profileTraits =
          creator.profile?.personality_traits ||
          (creator.profile as any)?.personalityTraits ||
          (creator as any).personalityTraits;
        console.log(
          "[DiscoveryFilter] Creator traits:",
          profileTraits,
          "for creator:",
          creator.name,
        );
        if (!profileTraits || !Array.isArray(profileTraits)) return false;
        return filters.personalityTraits!.some((trait) =>
          profileTraits.includes(trait),
        );
      });
      console.log(
        "[DiscoveryFilter] After personality filter:",
        filtered.length,
        "creators",
      );
    }

    // Content styles filter
    if (filters.contentStyles && filters.contentStyles.length > 0) {
      filtered = filtered.filter((creator) => {
        const profileStyles =
          creator.profile?.content_styles ||
          (creator.profile as any)?.contentStyles ||
          (creator as any).contentStyles;
        if (!profileStyles || !Array.isArray(profileStyles)) return false;
        return filters.contentStyles!.some((style) =>
          profileStyles.includes(style),
        );
      });
    }

    // Languages filter
    if (filters.languagesSpoken && filters.languagesSpoken.length > 0) {
      filtered = filtered.filter((creator) => {
        const profileLanguages =
          creator.profile?.languages_spoken ||
          (creator.profile as any)?.languagesSpoken ||
          (creator as any).languagesSpoken;
        if (!profileLanguages || !Array.isArray(profileLanguages)) return false;
        return filters.languagesSpoken!.some((language) =>
          profileLanguages.some((creatorLang: string) =>
            creatorLang.toLowerCase().includes(language.toLowerCase()),
          ),
        );
      });
    }

    console.log("[DiscoveryFilter] Final filtered creators:", filtered.length);
    setFilteredCreators(filtered);
  };

  // Update filtered creators when creators prop changes
  useEffect(() => {
    setFilteredCreators(creators);
  }, [creators]);

  // Apply initial favorites filter if specified on component mount
  useEffect(() => {
    if (initialFavoritesFilter && creators.length > 0) {
      // Only apply if not already applied and we have creators
      const initialFilters = {
        ...currentFilters,
        favorites: true,
      };
      applyFilters(initialFilters);
    }
  }, [creators]); // Only run when creators change, not on every render

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      <div
        className="grid w-full overflow-hidden gap-6 p-6 bg-background"
        style={{
          gridTemplateColumns: "20% 55% 25%",
          height: "calc(100vh - 80px)",
          maxWidth: "100vw",
        }}
      >
        {/* Left Sidebar - Filters */}
        <div className="bg-card rounded-lg border border-border overflow-y-auto">
          <UserAttributesSidebar
            userProfile={
              viewMode === "business"
                ? {
                    location: currentFilters.location,
                    industryTypes: currentFilters.industryTypes,
                    languagesSpoken: currentFilters.languagesSpoken,
                    // Business-specific profile data
                  }
                : {
                    location: currentFilters.location,
                    interests: currentFilters.interests,
                    personalityTraits: currentFilters.personalityTraits,
                    contentStyles: currentFilters.contentStyles,
                    languagesSpoken: currentFilters.languagesSpoken,
                    // Creator-specific profile data
                  }
            }
            viewMode={viewMode}
            isEditMode={true}
            isDiscoveryMode={true}
            showFavorites={true}
            isFavoritesActive={currentFilters.favorites || false}
            onFavoritesToggle={() => {
              applyFilters({
                ...currentFilters,
                favorites: !currentFilters.favorites,
              });
            }}
            onAttributeChange={(attribute, values) => {
              // Convert attribute changes back to filter updates
              if (attribute === "location") {
                applyFilters({ ...currentFilters, location: values[0] || "" });
              } else if (attribute === "interests") {
                applyFilters({
                  ...currentFilters,
                  interests: values as string[],
                });
              } else if (attribute === "personalityTraits") {
                // For discovery, personality traits act as additional filters
                applyFilters({
                  ...currentFilters,
                  personalityTraits: values as string[],
                });
              } else if (attribute === "contentStyles") {
                // For discovery, content styles act as additional filters
                applyFilters({
                  ...currentFilters,
                  contentStyles: values as string[],
                });
              } else if (attribute === "languagesSpoken") {
                // For discovery, languages act as additional filters
                applyFilters({
                  ...currentFilters,
                  languagesSpoken: values as string[],
                });
              } else if (attribute === "industryTypes") {
                // For business discovery, industry types act as filters
                applyFilters({
                  ...currentFilters,
                  industryTypes: values as string[],
                });
              }
            }}
            onResetFilters={() => {
              const defaultFilters: FilterState = {
                favorites: false,
                platforms: [],
                location: "",
                priceRange: { min: 0, max: 10000 },
                demographics: {
                  ageRange: { min: 18, max: 65 },
                  gender: [],
                },
                interests: [],
                personalityTraits: [],
                contentStyles: [],
                languagesSpoken: [],
                followers: { min: 0, max: 1000000 },
                rating: 0,
              };
              setCurrentFilters(defaultFilters);
              applyFilters(defaultFilters);
            }}
            className=""
          />
        </div>

        {/* Main Content - Discovery Grid */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <DiscoveryGrid
            creators={filteredCreators}
            loading={loading}
            onCreatorClick={onCreatorClick}
            onFavoriteToggle={onFavoriteToggle}
            className="h-full"
            customToggle={
              currentFilters.favorites ? (
                <div className="font-semibold text-foreground">
                  My Favorites
                </div>
              ) : (
                customToggle
              )
            }
            displayType={displayType}
            jobs={jobs}
            onJobClick={onJobClick}
            onApply={onApply}
            showApplyButton={showApplyButton}
          />
        </div>

        {/* Right Sidebar - Marketing Container */}
        <div className="overflow-y-auto">
          <MarketingContainer
            topProfiles={topProfiles}
            marketingImages={marketingImages}
            onTopProfileClick={onTopProfileClick}
          />
        </div>
      </div>
    </div>
  );
};

// Types TopProfile and MarketingImage are exported from organisms/MarketingContainer
