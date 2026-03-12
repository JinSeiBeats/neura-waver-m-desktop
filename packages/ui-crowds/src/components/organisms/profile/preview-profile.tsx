"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  ProfileInfoSection,
  ProfileAboutSection,
  ProfileGallerySection,
  ProfileBookingSection,
  ProfileReviewsSection,
  UserAttributesSidebar,
  MarketingContainer,
  HoverBackButton,
  cn,
} from "../../../index";
import { useResponsiveLayout } from "../../../hooks/useResponsiveLayout";
import {
  ChevronLeft,
  Loader2,
  AlertCircle,
  Instagram,
  Users,
  Camera,
} from "lucide-react";

interface ProfileData {
  id: string;
  name?: string | null;
  username?: string | null;
  email?: string | null;
  role?: string | null;
  image?: string | null;
  bannerImage?: string | null;
  instagramHandle?: string | null;
  instagramProfilePictureUrl?: string | null;
  instagramFollowersCount?: number | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  interests?: string[] | null;
  portfolioItems?: any[] | null;
  instagramConnected?: boolean;
  instagramAccountType?: string | null;
  instagramFollowingCount?: number | null;
  instagramMediaCount?: number | null;
  averageRating?: number | null;
  reviewCount?: number | null;
  certification?: string | null;
  keyHighlights?: string[] | null;
  tagline?: string | null;
  languagesSpoken?: string[] | null;
  personalityTraits?: string[] | null;
  contentStyles?: string[] | null;
  industryTypes?: string[] | null; // For business users
  targetAudience?: string | null;
  isCertified?: boolean | null;
  certificationDate?: string | null;
  services?: {
    instagramPost?: { min: number; max: number };
    instagramStory?: { min: number; max: number };
    instagramReel?: { min: number; max: number };
    tiktokVideo?: { min: number; max: number };
  };
  // Business-specific fields
  companySize?: string | null;
  industry?: string | null;
  founded?: string | null;
  budget?: string | null;
  projectsCompleted?: number | null;
  creatorsWorkedWith?: number | null;
}

interface PreviewProfileProps {
  profile: ProfileData | null;
  loading?: boolean;
  error?: string | null;
  onBack?: () => void;
  // Layout options
  showMarketingSidebar?: boolean;
  topProfiles?: Array<{
    id: string;
    name: string;
    rating: number;
    speciality: string;
    image: string | null;
  }>;
  marketingImages?: Array<{
    id: string;
    src: string;
    darkSrc?: string;
    alt: string;
    href: string;
  }>;
  onTopProfileClick?: (id: string) => void;
}

export function PreviewProfile({
  profile,
  loading,
  error,
  onBack,
  showMarketingSidebar = false,
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick,
}: PreviewProfileProps) {
  // Use shared responsive layout hook
  const { isMobile, isTablet, isWide, isUltrawide } = useResponsiveLayout();

  // Drawer state for mobile
  const [isAttributesOpen, setIsAttributesOpen] = useState(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState(false);

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "attributes" | "marketing" | null
  >(null);

  // Refs for touch event handling
  const mainContentRef = useRef<HTMLDivElement>(null);
  const attributesDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

  // Calculate grid columns based on layout mode
  const getGridColumns = () => {
    if (!showMarketingSidebar || isTablet) {
      // 2-column: left sidebar + main content
      if (isUltrawide) return "320px 1fr";
      if (isWide) return "minmax(260px, 300px) 1fr";
      return "minmax(240px, 280px) 1fr";
    }

    // 3-column: left + main + marketing
    if (isUltrawide) return "320px 1fr 400px";
    if (isWide) return "minmax(260px, 300px) 1fr minmax(300px, 360px)";
    return "minmax(240px, 280px) 1fr minmax(280px, 320px)";
  };

  // Get container max-width for wide screens
  const getMaxWidth = () => {
    if (isUltrawide) return "2200px";
    if (isWide) return "1800px";
    return "none";
  };

  // Add native event listener with passive:false to prevent browser back gesture on main content
  useEffect(() => {
    const element = mainContentRef.current;
    if (!element || !isMobile) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || touchStart === null) return;

      const currentTouch = e.touches[0].clientX;
      const diff = currentTouch - touchStart.x;

      // Prevent browser back gesture when dragging horizontally
      if (!isAttributesOpen && !isMarketingOpen) {
        if ((diff > 0 || diff < 0) && showMarketingSidebar) {
          e.preventDefault();
        }
      }
    };

    element.addEventListener("touchmove", handleTouchMove, { passive: false });
    return () => element.removeEventListener("touchmove", handleTouchMove);
  }, [
    isMobile,
    isDragging,
    touchStart,
    isAttributesOpen,
    isMarketingOpen,
    showMarketingSidebar,
  ]);

  // Add native event listeners for drawer elements to prevent browser gestures when closing drawers
  useEffect(() => {
    if (!isMobile) return;

    const attributesElement = attributesDrawerRef.current;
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

      if (diffX > diffY && diffX > 10) {
        e.preventDefault();
      }
    };

    if (attributesElement) {
      attributesElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      attributesElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }
    if (marketingElement && showMarketingSidebar) {
      marketingElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      marketingElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }

    return () => {
      if (attributesElement) {
        attributesElement.removeEventListener(
          "touchstart",
          handleDrawerTouchStart,
        );
        attributesElement.removeEventListener(
          "touchmove",
          handleDrawerTouchMove,
        );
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
  }, [isMobile, showMarketingSidebar]);

  // Smooth drag handlers for main content
  const handleMainTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false);
    setDraggingDrawer(null);
  };

  const handleMainTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (!isAttributesOpen && !isMarketingOpen) {
      if (absDiffX > absDiffY && absDiffX > 10) {
        if (!isDragging) setIsDragging(true);

        if (diffX > 0) {
          // Swipe right - open attributes drawer
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("attributes");
        } else if (diffX < 0 && showMarketingSidebar) {
          // Swipe left - open marketing drawer
          setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
          setDraggingDrawer("marketing");
        }
      }
    }
  };

  const handleMainTouchEnd = () => {
    if (!isMobile || !isDragging) return;

    const threshold = 60;

    if (draggingDrawer === "attributes" && dragOffset > threshold) {
      setIsAttributesOpen(true);
    } else if (draggingDrawer === "marketing" && dragOffset < -threshold) {
      setIsMarketingOpen(true);
    }

    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Drag handlers for closing drawers
  const handleDrawerTouchStart = (
    e: React.TouchEvent,
    drawer: "attributes" | "marketing",
  ) => {
    e.stopPropagation();
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false);
    setDraggingDrawer(drawer);
  };

  const handleDrawerTouchMove = (
    e: React.TouchEvent,
    drawer: "attributes" | "marketing",
  ) => {
    if (touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (absDiffX > absDiffY && absDiffX > 10) {
      if (!isDragging) setIsDragging(true);

      if (drawer === "attributes") {
        setDragOffset(Math.min(0, diffX));
      } else {
        setDragOffset(Math.max(0, diffX));
      }
    }
  };

  const handleDrawerTouchEnd = (drawer: "attributes" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60;

    if (drawer === "attributes" && dragOffset < threshold) {
      setIsAttributesOpen(false);
    } else if (drawer === "marketing" && dragOffset > -threshold) {
      setIsMarketingOpen(false);
    }

    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  if (loading) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-nav-accent-dim">Loading profile...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
          <p className="text-nav-accent-dim mb-4">{error}</p>
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-primary hover:underline mx-auto"
            >
              <ChevronLeft className="w-4 h-4" />
              Go Back
            </button>
          )}
        </div>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-nav-accent-dim">No profile data available</p>
        </div>
      </Container>
    );
  }

  const isCreator = profile.role === "CREATOR";
  const isBusiness = profile.role === "BUSINESS";

  // Transform portfolio items for gallery with defensive checks
  const galleryImages =
    profile.portfolioItems
      ?.filter((item) => item && typeof item === "object" && item.url)
      .map((item: any, index: number) => ({
        id: item.id || `temp-${index}`,
        src: item.thumbnailUrl || item.url,
        alt: item.caption || `Gallery image ${index + 1}`,
      })) || [];

  // Create sidebar content component to avoid duplication
  const renderAttributesSidebar = () => (
    <UserAttributesSidebar
      userProfile={
        profile.role === "BUSINESS"
          ? {
              location: profile.location ?? undefined,
              industryTypes: profile.industryTypes?.filter(Boolean) || [],
              languagesSpoken: profile.languagesSpoken?.filter(Boolean) || [],
              instagramHandle: profile.instagramHandle ?? undefined,
              instagramFollowersCount:
                profile.instagramFollowersCount ?? undefined,
              averageRating: profile.averageRating ?? undefined,
              reviewCount: profile.reviewCount ?? undefined,
              role: profile.role ?? undefined,
            }
          : {
              location: profile.location ?? undefined,
              interests: profile.interests?.filter(Boolean) || [],
              personalityTraits:
                profile.personalityTraits?.filter(Boolean) || [],
              contentStyles: profile.contentStyles?.filter(Boolean) || [],
              languagesSpoken: profile.languagesSpoken?.filter(Boolean) || [],
              instagramHandle: profile.instagramHandle ?? undefined,
              instagramFollowersCount:
                profile.instagramFollowersCount ?? undefined,
              averageRating: profile.averageRating ?? undefined,
              reviewCount: profile.reviewCount ?? undefined,
              role: profile.role ?? undefined,
            }
      }
      viewMode={profile.role === "BUSINESS" ? "business" : "creator"}
      isEditMode={false}
      isAdmin={false}
    />
  );

  // Create main content component to avoid duplication
  const renderMainContent = () => (
    <div className="space-y-6">
      {/* Profile Info Section - Header with banner, avatar, name, actions */}
      <ProfileInfoSection
        coverImage={
          profile?.bannerImage
            ? { src: profile.bannerImage, alt: "Profile banner" }
            : undefined
        }
        avatar={{
          src:
            profile?.image || profile?.instagramProfilePictureUrl || undefined,
          alt: profile?.name || "Profile",
        }}
        name={profile?.name || "Unknown"}
        username={profile?.username || undefined}
        bio={profile?.tagline || undefined}
        area={profile?.location || undefined}
        ratingData={
          profile?.averageRating && profile?.reviewCount
            ? {
                rating: profile.averageRating.toFixed(1),
                reviewCount: profile.reviewCount,
              }
            : undefined
        }
        socialBadges={[
          ...(isCreator
            ? [
                {
                  platform: "UGC",
                  type: "ugc" as const,
                  icon: <Users size={16} />,
                },
              ]
            : []),
          ...(profile?.instagramConnected
            ? [
                {
                  platform: "IG",
                  type: "instagram" as const,
                  icon: <Instagram size={16} />,
                },
              ]
            : []),
        ]}
        handleBooking={() => {}}
        handleConnect={() => {}}
        handleCall={() => {}}
      />

      {/* About Section */}
      <ProfileAboutSection
        title={isCreator ? "Über mich" : "About Us"}
        bio={profile?.bio || "No description provided"}
        subsections={[]}
        className="max-w-none h-auto min-h-0"
      />

      {/* Gallery */}
      {galleryImages.length > 0 && (
        <ProfileGallerySection
          images={galleryImages}
          className="max-w-none"
          onImageClick={(image) => window.open(image.src, "_blank")}
        />
      )}

      {/* Booking Section */}
      <ProfileBookingSection
        title="Buchen"
        orderCards={[
          {
            title: "UGC Order",
            price: 50,
            buttonText: "Buchen",
            onButtonClick: () => {},
          },
          {
            title: "IG Order",
            price: 30,
            buttonText: "Buchen",
            onButtonClick: () => {},
          },
          {
            title: "Special offer",
            buttonText: "Buchen",
            onButtonClick: () => {},
          },
        ]}
        className="max-w-none h-auto"
      />

      {/* Reviews Section */}
      <ProfileReviewsSection
        reviewStats={{
          overallRating: profile?.averageRating || 0,
          breakdown: [],
        }}
        reviews={[]}
        className="max-w-none min-h-0"
      />
    </div>
  );

  return (
    <div className="w-full overflow-hidden">
      {/* MOBILE LAYOUT - Drawers */}
      <div className={cn("md:hidden", !isMobile && "hidden")}>
        {/* Mobile Drawer Backdrop */}
        {(isAttributesOpen || isMarketingOpen) && (
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => {
              setIsAttributesOpen(false);
              setIsMarketingOpen(false);
            }}
          />
        )}

        {/* Attributes Drawer (Left) - Floating Glass Morphism */}
        <div
          ref={attributesDrawerRef}
          className={cn(
            "fixed top-3 bottom-3 left-3 z-50 w-[85%] max-w-sm",
            "bg-card/95 backdrop-blur-xl border rounded-2xl overflow-hidden shadow-xl",
            !isDragging || draggingDrawer !== "attributes"
              ? "transition-transform duration-300 ease-out"
              : "",
          )}
          style={{
            transform: isAttributesOpen
              ? `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset - window.innerWidth * 0.85 - 12 : "calc(-100% - 24px)"})`,
            pointerEvents:
              isAttributesOpen ||
              (isDragging && draggingDrawer === "attributes")
                ? "auto"
                : "none",
            borderColor: "var(--color-primary)",
            boxShadow:
              "0 8px 32px rgba(var(--color-primary-rgb, 220, 55, 148), 0.15), 0 4px 16px rgba(0, 0, 0, 0.1)",
          }}
          onTouchStart={(e) =>
            isAttributesOpen && handleDrawerTouchStart(e, "attributes")
          }
          onTouchMove={(e) =>
            isAttributesOpen && handleDrawerTouchMove(e, "attributes")
          }
          onTouchEnd={() =>
            isAttributesOpen && handleDrawerTouchEnd("attributes")
          }
        >
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card/90 backdrop-blur-sm border-b border-accent-dim">
            <h2 className="text-lg font-semibold text-primary">Profile Info</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe left to close
            </div>
          </div>
          <div
            className="p-4 overflow-y-auto"
            style={{ maxHeight: "calc(100% - 60px)" }}
          >
            {renderAttributesSidebar()}
          </div>
        </div>

        {/* Marketing Drawer (Right) - Floating Glass Morphism */}
        {showMarketingSidebar && (
          <div
            ref={marketingDrawerRef}
            className={cn(
              "fixed top-3 bottom-3 right-3 z-50 w-[85%] max-w-sm",
              "bg-card/95 backdrop-blur-xl border rounded-2xl overflow-hidden shadow-xl",
              !isDragging || draggingDrawer !== "marketing"
                ? "transition-transform duration-300 ease-out"
                : "",
            )}
            style={{
              transform: isMarketingOpen
                ? `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset : 0}px)`
                : `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset + window.innerWidth * 0.85 + 12 : "calc(100% + 24px)"})`,
              pointerEvents:
                isMarketingOpen ||
                (isDragging && draggingDrawer === "marketing")
                  ? "auto"
                  : "none",
              borderColor: "var(--color-primary)",
              boxShadow:
                "0 8px 32px rgba(var(--color-primary-rgb, 220, 55, 148), 0.15), 0 4px 16px rgba(0, 0, 0, 0.1)",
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
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card/90 backdrop-blur-sm border-b border-accent-dim">
              <h2 className="text-lg font-semibold text-primary">
                Top Profiles
              </h2>
              <div className="text-xs text-nav-accent-dim">
                Swipe right to close
              </div>
            </div>
            <div
              className="p-4 overflow-y-auto"
              style={{ maxHeight: "calc(100% - 60px)" }}
            >
              <MarketingContainer
                topProfiles={topProfiles}
                marketingImages={marketingImages}
                onTopProfileClick={onTopProfileClick ?? (() => {})}
              />
            </div>
          </div>
        )}

        {/* Main Content - Mobile with Back Button and Swipe Gestures */}
        <div
          ref={mainContentRef}
          className="w-full min-h-screen"
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          {/* Mobile Back Button */}
          {onBack && (
            <div className="sticky top-0 z-30 bg-card border-b border-accent-dim p-3">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-primary hover:underline"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>
            </div>
          )}
          <div className="bg-card p-4">{renderMainContent()}</div>
        </div>
      </div>

      {/* TABLET/DESKTOP LAYOUT - Grid */}
      <div
        className={cn(
          "hidden md:block w-full h-full overflow-y-auto scrollbar-hide",
          isMobile && "!hidden",
        )}
        style={{ height: "calc(100vh - 80px)" }}
      >
        <div
          className="grid w-full"
          style={{
            gridTemplateColumns: getGridColumns(),
            gap: isUltrawide ? "32px" : "24px",
            padding: isUltrawide ? "32px" : "24px",
            maxWidth: getMaxWidth(),
            margin: isWide || isUltrawide ? "0 auto" : undefined,
          }}
        >
          {/* Left Sidebar - User Attributes */}
          <div className="self-start">
            {onBack ? (
              <HoverBackButton onClick={onBack}>
                <div
                  className="bg-card rounded-lg border overflow-y-auto"
                  style={{ borderColor: "var(--color-primary)" }}
                >
                  {renderAttributesSidebar()}
                </div>
              </HoverBackButton>
            ) : (
              <div
                className="bg-card rounded-lg border overflow-y-auto"
                style={{ borderColor: "var(--color-primary)" }}
              >
                {renderAttributesSidebar()}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="min-h-0 min-w-0 overflow-hidden">
            {renderMainContent()}
          </div>

          {/* Marketing Sidebar - Hidden on tablet */}
          {showMarketingSidebar && !isTablet && (
            <div className="self-start overflow-y-auto">
              <MarketingContainer
                topProfiles={topProfiles}
                marketingImages={marketingImages}
                onTopProfileClick={onTopProfileClick ?? (() => {})}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
