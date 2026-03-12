"use client";

import React, { useState, useEffect, useRef } from "react";
import { UserAttributesSidebar } from "../organisms/UserAttributesSidebar";
import { MarketingContainer } from "../organisms/MarketingContainer";
import { JobPosting, JobCard } from "../molecules/JobCard";
import { Filter, X, TrendingUp } from "lucide-react";
import { ViewModeToggle, ViewMode } from "../molecules/ViewModeToggle";
import { CreatorCard } from "../molecules/CreatorCard";

interface DiscoveryPageResponsiveProps {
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
  ageRange?: string;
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
  industryTypes?: string[];
  followers: { min: number; max: number };
  rating: number;
}

export const DiscoveryPageResponsive: React.FC<
  DiscoveryPageResponsiveProps
> = ({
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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [layoutMode, setLayoutMode] = useState<ViewMode>("gallery");

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "filter" | "marketing" | null
  >(null);

  // Ref for main content to attach native event listeners
  const mainContentRef = useRef<HTMLDivElement>(null);
  const filterDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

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

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Add native event listener with passive:false to prevent browser back gesture on main content
  useEffect(() => {
    const element = mainContentRef.current;
    if (!element || !isMobile) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || touchStart === null) return;

      const currentTouch = e.touches[0].clientX;
      const diff = currentTouch - touchStart.x;

      // Prevent browser back gesture when dragging horizontally
      if (!isFilterOpen && !isMarketingOpen) {
        if (diff > 0 || diff < 0) {
          e.preventDefault();
        }
      }
    };

    element.addEventListener("touchmove", handleTouchMove, { passive: false });
    return () => element.removeEventListener("touchmove", handleTouchMove);
  }, [isMobile, isDragging, touchStart, isFilterOpen, isMarketingOpen]);

  // Add native event listeners for drawer elements to prevent browser gestures when closing drawers
  useEffect(() => {
    if (!isMobile) return;

    const filterElement = filterDrawerRef.current;
    const marketingElement = marketingDrawerRef.current;

    let startX = 0;
    let startY = 0;

    const handleDrawerTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const handleDrawerTouchMove = (e: TouchEvent) => {
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const diffX = Math.abs(currentX - startX);
      const diffY = Math.abs(currentY - startY);

      // If horizontal movement is greater than vertical, it's a swipe gesture
      // Prevent browser back gesture for horizontal swipes
      if (diffX > diffY && diffX > 10) {
        e.preventDefault();
      }
    };

    if (filterElement) {
      filterElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      filterElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }
    if (marketingElement) {
      marketingElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      marketingElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }

    return () => {
      if (filterElement) {
        filterElement.removeEventListener("touchstart", handleDrawerTouchStart);
        filterElement.removeEventListener("touchmove", handleDrawerTouchMove);
      }
      if (marketingElement) {
        marketingElement.removeEventListener(
          "touchstart",
          handleDrawerTouchStart,
        );
        marketingElement.removeEventListener(
          "touchmove",
          handleDrawerTouchMove,
        );
      }
    };
  }, [isMobile]);

  // Smooth drag handlers for main content
  const handleMainTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false); // Don't set dragging until we know it's horizontal
    setDraggingDrawer(null);
  };

  const handleMainTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    // Only allow dragging in the appropriate direction when drawers are closed
    if (!isFilterOpen && !isMarketingOpen) {
      // Check if this is a horizontal gesture (horizontal movement > vertical movement)
      if (absDiffX > absDiffY && absDiffX > 10) {
        // This is a horizontal swipe, activate dragging
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0) {
          // Dragging right - show filter drawer preview
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("filter");
        } else if (diffX < 0) {
          // Dragging left - show marketing drawer preview
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
          setDraggingDrawer("marketing");
        }
      }
      // If vertical movement > horizontal, do nothing (allow normal scroll)
    }
  };

  const handleMainTouchEnd = () => {
    if (!isMobile || !isDragging) return;

    const threshold = 60; // Distance threshold to trigger open (reduced from 100px for more forgiving gesture)

    if (draggingDrawer === "filter" && dragOffset > threshold) {
      setIsFilterOpen(true);
    } else if (draggingDrawer === "marketing" && dragOffset < -threshold) {
      setIsMarketingOpen(true);
    }

    // Reset drag state
    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Drag handlers for closing drawers
  const handleDrawerTouchStart = (
    e: React.TouchEvent,
    drawer: "filter" | "marketing",
  ) => {
    e.stopPropagation();
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false); // Don't set dragging until we know it's horizontal
    setDraggingDrawer(drawer);
  };

  const handleDrawerTouchMove = (
    e: React.TouchEvent,
    drawer: "filter" | "marketing",
  ) => {
    if (touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    // Only handle horizontal gestures, allow vertical scrolling
    if (absDiffX > absDiffY && absDiffX > 10) {
      // This is a horizontal swipe
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault(); // Prevent browser back gesture

      if (drawer === "filter") {
        // Filter drawer - allow dragging left to close
        setDragOffset(Math.min(0, diffX));
      } else {
        // Marketing drawer - allow dragging right to close
        setDragOffset(Math.max(0, diffX));
      }
    }
    // If vertical movement > horizontal, do nothing (allow normal scroll)
  };

  const handleDrawerTouchEnd = (drawer: "filter" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60; // Distance threshold to trigger close (reduced from -100px for more forgiving gesture)

    if (drawer === "filter" && dragOffset < threshold) {
      setIsFilterOpen(false);
    } else if (drawer === "marketing" && dragOffset > -threshold) {
      setIsMarketingOpen(false);
    }

    // Reset drag state
    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Enhanced filtering logic
  const applyFilters = (filters: FilterState) => {
    setCurrentFilters(filters);
    let filtered = creators;

    if (filters.favorites) {
      filtered = filtered.filter((creator) => creator.isFavorite === true);
    }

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

    if (filters.location) {
      filtered = filtered.filter((creator) =>
        creator.city.toLowerCase().includes(filters.location.toLowerCase()),
      );
    }

    if (filters.followers.min > 0 || filters.followers.max < 1000000) {
      filtered = filtered.filter(
        (creator) =>
          creator.followers >= filters.followers.min &&
          creator.followers <= filters.followers.max,
      );
    }

    if (filters.priceRange.min > 0 || filters.priceRange.max < 10000) {
      filtered = filtered.filter((creator) => {
        if (!creator.rates?.postRate) return true;
        const creatorPrice = creator.rates.postRate;
        return (
          creatorPrice >= filters.priceRange.min &&
          creatorPrice <= filters.priceRange.max
        );
      });
    }

    if (
      filters.demographics.ageRange.min > 18 ||
      filters.demographics.ageRange.max < 65
    ) {
      filtered = filtered.filter((creator) => {
        if (!creator.birthDate) return true;
        const age =
          new Date().getFullYear() - new Date(creator.birthDate).getFullYear();
        return (
          age >= filters.demographics.ageRange.min &&
          age <= filters.demographics.ageRange.max
        );
      });
    }

    if (filters.demographics.gender.length > 0) {
      filtered = filtered.filter(
        (creator) =>
          !creator.gender ||
          filters.demographics.gender.includes(creator.gender),
      );
    }

    if (filters.rating > 0) {
      filtered = filtered.filter(
        (creator) =>
          (creator.averageRating || creator.rating || 0) >= filters.rating,
      );
    }

    if (filters.interests.length > 0) {
      filtered = filtered.filter((creator) => {
        const creatorInterests = creator.categories || [];
        const profileInterests = creator.profile?.interests || [];
        const allInterests = [...creatorInterests, ...profileInterests];
        return filters.interests.some((interest) =>
          allInterests.some((creatorInterest) =>
            creatorInterest.toLowerCase().includes(interest.toLowerCase()),
          ),
        );
      });
    }

    if (filters.personalityTraits && filters.personalityTraits.length > 0) {
      filtered = filtered.filter((creator) => {
        const profileTraits =
          creator.profile?.personality_traits ||
          (creator.profile as any)?.personalityTraits ||
          (creator as any).personalityTraits;
        if (!profileTraits || !Array.isArray(profileTraits)) return false;
        return filters.personalityTraits!.some((trait) =>
          profileTraits.includes(trait),
        );
      });
    }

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

    setFilteredCreators(filtered);
    if (isMobile) {
      setIsFilterOpen(false); // Close drawer after filter selection
      setIsMarketingOpen(false);
    }
  };

  useEffect(() => {
    setFilteredCreators(creators);
  }, [creators]);

  useEffect(() => {
    if (initialFavoritesFilter && creators.length > 0) {
      const initialFilters = {
        ...currentFilters,
        favorites: true,
      };
      applyFilters(initialFilters);
    }
  }, [creators]);

  // Left Sidebar Component
  const leftSidebar = (
    <UserAttributesSidebar
      userProfile={
        viewMode === "business"
          ? {
              location: currentFilters.location,
              industryTypes: currentFilters.industryTypes,
              languagesSpoken: currentFilters.languagesSpoken,
            }
          : {
              location: currentFilters.location,
              interests: currentFilters.interests,
              personalityTraits: currentFilters.personalityTraits,
              contentStyles: currentFilters.contentStyles,
              languagesSpoken: currentFilters.languagesSpoken,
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
        if (attribute === "location") {
          applyFilters({ ...currentFilters, location: values[0] || "" });
        } else if (attribute === "interests") {
          applyFilters({ ...currentFilters, interests: values as string[] });
        } else if (attribute === "personalityTraits") {
          applyFilters({
            ...currentFilters,
            personalityTraits: values as string[],
          });
        } else if (attribute === "contentStyles") {
          applyFilters({
            ...currentFilters,
            contentStyles: values as string[],
          });
        } else if (attribute === "languagesSpoken") {
          applyFilters({
            ...currentFilters,
            languagesSpoken: values as string[],
          });
        } else if (attribute === "industryTypes") {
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
  );

  // Main Content Component (use responsive grid)
  const mainContent = (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {/* Discovery Controls Header */}
      <div className="flex-shrink-0 border-b border-border p-3 md:p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg md:text-xl font-semibold">
            {currentFilters.favorites
              ? "My Favorites"
              : customToggle || "Discovery"}
          </h2>

          <ViewModeToggle
            currentMode={layoutMode}
            onModeChange={setLayoutMode}
            availableModes={["gallery", "list"]}
          />
        </div>
        <div className="text-xs md:text-sm text-muted-foreground">
          {displayType === "jobs" ? jobs.length : filteredCreators.length}{" "}
          {displayType === "jobs" ? "jobs" : "creators"}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
            displayType === "jobs"
              ? jobs.length === 0
              : filteredCreators.length === 0
          ) ? (
          <div className="text-center text-muted-foreground mt-12 px-4">
            <h3 className="text-lg font-medium mb-2">
              No {displayType === "jobs" ? "jobs" : "creators"} found
            </h3>
            <p className="text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="p-3 md:p-6">
            {/* Gallery View - Grid Layout */}
            {layoutMode === "gallery" && (
              <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 w-full">
                {displayType === "jobs"
                  ? // Render jobs
                    jobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        variant="gallery"
                        onJobClick={onJobClick!}
                        onFavoriteToggle={onFavoriteToggle}
                        onApply={onApply}
                        showApplyButton={showApplyButton}
                      />
                    ))
                  : // Render creators
                    filteredCreators.map((creator) => (
                      <CreatorCard
                        key={creator.id}
                        creator={creator}
                        variant="gallery"
                        onProfileClick={onCreatorClick}
                        onFavoriteToggle={onFavoriteToggle}
                      />
                    ))}
              </div>
            )}

            {/* List View - Stacked Horizontal Cards */}
            {layoutMode === "list" && (
              <div className="space-y-3">
                {displayType === "jobs"
                  ? // Render jobs
                    jobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        variant="list"
                        onJobClick={onJobClick!}
                        onFavoriteToggle={onFavoriteToggle}
                        onApply={onApply}
                        showApplyButton={showApplyButton}
                      />
                    ))
                  : // Render creators
                    filteredCreators.map((creator) => (
                      <CreatorCard
                        key={creator.id}
                        creator={creator}
                        variant="list"
                        onProfileClick={onCreatorClick}
                        onFavoriteToggle={onFavoriteToggle}
                      />
                    ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // Right Sidebar Component
  const rightSidebar = (
    <MarketingContainer
      topProfiles={topProfiles}
      marketingImages={marketingImages}
      onTopProfileClick={onTopProfileClick}
    />
  );

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      {/* Mobile Filter Drawer Backdrop */}
      {isMobile && (isFilterOpen || isMarketingOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => {
            setIsFilterOpen(false);
            setIsMarketingOpen(false);
          }}
        />
      )}

      {/* Desktop: 3-Column Grid - ALWAYS VISIBLE ON DESKTOP */}
      <div
        className="hidden md:grid w-full overflow-hidden gap-6 p-6 bg-background"
        style={{
          gridTemplateColumns: "20% 55% 25%",
          height: "calc(100vh - 80px)",
          maxWidth: "100vw",
        }}
      >
        {/* Left Sidebar - Desktop */}
        <div className="bg-card rounded-lg border border-border overflow-y-auto">
          {leftSidebar}
        </div>

        {/* Main Content - Desktop */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          {mainContent}
        </div>

        {/* Right Sidebar - Desktop */}
        <div className="overflow-y-auto">{rightSidebar}</div>
      </div>

      {/* Mobile Layout - ONLY ON MOBILE */}
      <div className="md:hidden bg-background">
        {/* Filter Drawer */}
        <div
          ref={filterDrawerRef}
          className={`fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-card border-r border-border overflow-y-auto ${
            !isDragging || draggingDrawer !== "filter"
              ? "transition-transform duration-300 ease-out"
              : ""
          }`}
          style={{
            transform: isFilterOpen
              ? `translateX(${isDragging && draggingDrawer === "filter" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "filter" ? dragOffset - window.innerWidth * 0.85 : "-100%"})`,
            pointerEvents:
              isFilterOpen || (isDragging && draggingDrawer === "filter")
                ? "auto"
                : "none",
          }}
          onTouchStart={(e) =>
            isFilterOpen && handleDrawerTouchStart(e, "filter")
          }
          onTouchMove={(e) =>
            isFilterOpen && handleDrawerTouchMove(e, "filter")
          }
          onTouchEnd={() => isFilterOpen && handleDrawerTouchEnd("filter")}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card border-b border-border">
            <h2 className="text-lg font-semibold">Filters</h2>
            <div className="text-xs text-muted-foreground">
              Swipe left to close
            </div>
          </div>
          <div className="p-4">{leftSidebar}</div>
        </div>

        {/* Marketing Drawer */}
        <div
          ref={marketingDrawerRef}
          className={`fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm bg-card border-l border-border overflow-y-auto ${
            !isDragging || draggingDrawer !== "marketing"
              ? "transition-transform duration-300 ease-out"
              : ""
          }`}
          style={{
            transform: isMarketingOpen
              ? `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset + window.innerWidth * 0.85 : "100%"})`,
            pointerEvents:
              isMarketingOpen || (isDragging && draggingDrawer === "marketing")
                ? "auto"
                : "none",
          }}
          onTouchStart={(e) =>
            isMarketingOpen && handleDrawerTouchStart(e, "marketing")
          }
          onTouchMove={(e) =>
            isMarketingOpen && handleDrawerTouchMove(e, "marketing")
          }
          onTouchEnd={() =>
            isMarketingOpen && handleDrawerTouchEnd("marketing")
          }
        >
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card border-b border-border">
            <h2 className="text-lg font-semibold">Top Profiles</h2>
            <div className="text-xs text-muted-foreground">
              Swipe right to close
            </div>
          </div>
          <div className="p-4">{rightSidebar}</div>
        </div>

        {/* Main Content - Mobile with Swipe Gestures */}
        <div
          ref={mainContentRef}
          className="w-full min-h-screen"
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          {mainContent}
        </div>
      </div>
    </div>
  );
};

// Types TopProfile and MarketingImage are exported from organisms/MarketingContainer
