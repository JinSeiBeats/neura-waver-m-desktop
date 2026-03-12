"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  CompanyBanner,
  CompanyBannerProps,
  Image,
  Container,
  HoverBackButton,
} from "../atoms";
import { Pin, PinOff } from "lucide-react";

const STICKY_STORAGE_KEY = "crowds-sidebar-sticky";
import {
  ProfileAboutSection,
  ProfileAboutSectionProps,
  ProfileBookingSection,
  ProfileBookingSectionProps,
  ProfileAnalyticsSection,
  ProfileAnalyticsSectionProps,
  ProfileGallerySection,
  ProfileGallerySectionProps,
  ProfileInfoSection,
  ProfileInfoSectionProps,
  ProfileReviewsSection,
  ProfileReviewsSectionProps,
  ProfileSocialMediaSection,
  InstagramSocialData,
  TikTokSocialData,
  UserAttributesSidebar,
  UserAttributesSidebarProps,
  MarketingContainer,
  GalleryManager,
  GalleryViewerModal,
} from "../organisms";
import { ProfileTabs, ProfileTabValue } from "../molecules";
import { GalleryItemData } from "../molecules";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";

/**
 * Banner image data
 */
interface BannerImageData {
  src: string;
  alt?: string;
}

/**
 * Top profile data for marketing container
 */
interface TopProfile {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  speciality: string;
  isVerified?: boolean;
}

/**
 * Marketing image data
 */
interface MarketingImage {
  darkSrc?: string;
  id: string;
  src: string;
  alt: string;
  href?: string;
}

export interface ProfilePageTemplateProps {
  profileInfoSection: ProfileInfoSectionProps;
  profileAboutSection: ProfileAboutSectionProps;
  profileGallerySection: ProfileGallerySectionProps;
  profileBookingSection: ProfileBookingSectionProps;
  profileAnalyticsSection?: ProfileAnalyticsSectionProps;
  profileReviewsSection: ProfileReviewsSectionProps;
  userAttributesSidebar?: UserAttributesSidebarProps;
  marketingContainer?: {
    topProfiles: TopProfile[];
    marketingImages?: MarketingImage[];
    onTopProfileClick: (profileId: string) => void;
  };
  // Social Media Integration props
  socialMediaData?: {
    instagram?: InstagramSocialData;
    tiktok?: TikTokSocialData;
    canViewFullData?: boolean;
    isOwnProfile?: boolean;
    onConnectInstagram?: () => void;
    onDisconnectInstagram?: () => void;
    onConnectTikTok?: () => void;
    onDisconnectTikTok?: () => void;
    onSync?: () => void;
    isSyncing?: boolean;
  };
  // Gallery editing props
  isEditMode?: boolean;
  onBioChange?: (bio: string) => void;
  onNameChange?: (name: string) => void;
  onUsernameChange?: (username: string) => void;
  onTaglineChange?: (tagline: string) => void;
  onAvatarUpload?: (file: File) => Promise<void>;
  onCoverUpload?: (file: File) => Promise<void>;
  isUploadingAvatar?: boolean;
  isUploadingCover?: boolean;
  galleryItems?: GalleryItemData[];
  onAddGalleryItem?: (file: File) => Promise<void>;
  onRemoveGalleryItem?: (id: string) => void;
  onViewGalleryItem?: (item: GalleryItemData) => void;
  companyBanner?: CompanyBannerProps;
  bannerImage?: BannerImageData;
  onBackClick?: () => void;
  showBackButton?: boolean;
  className?: string;
  style?: React.CSSProperties;
  // Mobile layout props - offset in pixels to push content down (e.g., when burger menu is open)
  mobileTopOffset?: number;
  // Callback when sidebar opens/closes - for bi-directional push with burger menu
  onSidebarChange?: (position: "left" | "right" | null) => void;
}

/**
 * Template: ProfilePageTemplate
 * Profile page with responsive three-column layout
 * - Mobile (<768px): Full width with slide-out drawers
 * - Tablet (768-1024px): 2-column (left sidebar + main)
 * - Desktop (1024-1440px): 3-column with fluid widths
 * - Wide (1440-1920px): 3-column with larger max-width
 * - Ultrawide (1920px+): 3-column centered with max-width
 */
export const ProfilePageTemplate: React.FC<ProfilePageTemplateProps> = ({
  profileInfoSection,
  profileAboutSection,
  profileGallerySection,
  profileBookingSection,
  profileAnalyticsSection,
  profileReviewsSection,
  userAttributesSidebar,
  marketingContainer,
  socialMediaData,
  companyBanner,
  bannerImage,
  onBackClick,
  showBackButton = true,
  className,
  style,
  isEditMode = false,
  galleryItems = [],
  onAddGalleryItem,
  onRemoveGalleryItem,
  onViewGalleryItem,
  onBioChange,
  onNameChange,
  onUsernameChange,
  onTaglineChange,
  onAvatarUpload,
  onCoverUpload,
  isUploadingAvatar,
  isUploadingCover,
  mobileTopOffset = 0,
  onSidebarChange,
}) => {
  const [activeTab, setActiveTab] = React.useState<ProfileTabValue>("main");

  // Gallery modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Responsive layout
  const { isMobile, isTablet, isWide, isUltrawide } = useResponsiveLayout();

  // Mobile drawer states
  const [isAttributesOpen, setIsAttributesOpenInternal] = useState(false);
  const [isMarketingOpen, setIsMarketingOpenInternal] = useState(false);

  // Wrapper functions that also notify parent about sidebar changes
  const setIsAttributesOpen = (open: boolean) => {
    setIsAttributesOpenInternal(open);
    onSidebarChange?.(open ? "left" : null);
  };
  const setIsMarketingOpen = (open: boolean) => {
    setIsMarketingOpenInternal(open);
    onSidebarChange?.(open ? "right" : null);
  };

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "attributes" | "marketing" | null
  >(null);
  const [isEdgeSwipe, setIsEdgeSwipe] = useState<"left" | "right" | null>(null);

  // Refs for touch handling
  const mainContentRef = useRef<HTMLDivElement>(null);
  const attributesDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

  // Sidebar sticky state
  const [isSidebarSticky, setIsSidebarSticky] = useState(false);

  // Load sticky state from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STICKY_STORAGE_KEY);
    if (stored === "true") {
      setIsSidebarSticky(true);
    }
  }, []);

  // Toggle sticky state and persist to localStorage
  const toggleStickyState = () => {
    const newState = !isSidebarSticky;
    setIsSidebarSticky(newState);
    localStorage.setItem(STICKY_STORAGE_KEY, String(newState));
  };

  // Transform gallery images for the modal viewer
  const galleryModalImages = profileGallerySection.images.map((img, index) => ({
    id: `gallery-${index}`,
    src: img.src,
    alt: img.alt || `Gallery image ${index + 1}`,
  }));

  // Handle gallery image click - open modal instead of new tab
  const handleGalleryImageClick = (
    image: { src: string; alt?: string },
    index: number,
  ) => {
    setSelectedImageIndex(index);
    setGalleryModalOpen(true);
  };

  // Calculate grid columns based on layout mode and sidebar visibility
  const getGridColumns = () => {
    // For tablet and narrow desktops, use 2-column layout
    // This ensures main content has enough space
    if (isTablet) {
      // 2-column: left sidebar + main content
      return userAttributesSidebar ? "minmax(240px, 280px) 1fr" : "1fr";
    }

    // Desktop and above: use fluid columns
    if (isUltrawide) {
      return userAttributesSidebar && marketingContainer
        ? "320px minmax(400px, 1fr) 400px"
        : userAttributesSidebar
          ? "320px 1fr"
          : "1fr";
    }

    if (isWide) {
      return userAttributesSidebar && marketingContainer
        ? "minmax(260px, 300px) minmax(400px, 1fr) minmax(300px, 360px)"
        : userAttributesSidebar
          ? "minmax(260px, 300px) 1fr"
          : "1fr";
    }

    // Standard desktop - ensure minimum main content width
    return userAttributesSidebar && marketingContainer
      ? "minmax(240px, 280px) minmax(320px, 1fr) minmax(280px, 320px)"
      : userAttributesSidebar
        ? "minmax(240px, 280px) 1fr"
        : "1fr";
  };

  // Get container max-width for wide screens
  const getMaxWidth = () => {
    if (isUltrawide) return "2200px";
    if (isWide) return "1800px";
    return "none";
  };

  // Edge threshold for swipe trigger zones (in pixels)
  const EDGE_THRESHOLD = 50;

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

  // Main content component (shared between layouts)
  const MainContent = () => (
    <div className="space-y-6 pb-6">
      {/* Profile Info Section - with padding on mobile for floating card effect */}
      <div className={cn("w-full", isMobile && "px-4 pt-4")}>
        <ProfileInfoSection
          {...profileInfoSection}
          isEditMode={isEditMode}
          onNameChange={onNameChange}
          onUsernameChange={onUsernameChange}
          onTaglineChange={onTaglineChange}
          onAvatarUpload={onAvatarUpload}
          onCoverUpload={onCoverUpload}
          isUploadingAvatar={isUploadingAvatar}
          isUploadingCover={isUploadingCover}
        />
      </div>

      {/* Profile/Socials Tab Navigation */}
      <div className={cn("w-full", isMobile && "px-4")}>
        <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {activeTab === "main" && (
        <Container className={isMobile ? "px-4" : ""}>
          <div className="w-full mt-4">
            <ProfileAboutSection
              {...profileAboutSection}
              isEditMode={isEditMode}
              onBioChange={onBioChange}
            />
          </div>

          <div className="w-full mt-4">
            {isEditMode ? (
              <GalleryManager
                items={galleryItems}
                isEditable={true}
                onAddItem={onAddGalleryItem}
                onRemoveItem={onRemoveGalleryItem}
                onViewItem={onViewGalleryItem}
                title="Portfolio"
                emptyMessage="No gallery items yet"
                addButtonText="Add Gallery Item"
              />
            ) : (
              <ProfileGallerySection
                {...profileGallerySection}
                onImageClick={handleGalleryImageClick}
              />
            )}
          </div>

          <div className="w-full mt-4">
            <ProfileBookingSection {...profileBookingSection} />
          </div>

          {profileAnalyticsSection && (
            <div className="w-full mt-4">
              <ProfileAnalyticsSection {...profileAnalyticsSection} />
            </div>
          )}

          {(companyBanner?.images?.length || bannerImage) && (
            <div className="w-full mt-4">
              {companyBanner &&
              companyBanner.images &&
              companyBanner.images.length > 0 ? (
                <CompanyBanner
                  {...companyBanner}
                  height={103}
                  className="shadow-sm"
                />
              ) : (
                bannerImage && (
                  <div className="w-full h-[103px] rounded-xl overflow-hidden shadow-sm">
                    <Image
                      src={bannerImage.src}
                      alt={bannerImage.alt || "Banner image"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )
              )}
            </div>
          )}

          <div className="w-full mt-4">
            <ProfileReviewsSection {...profileReviewsSection} />
          </div>
        </Container>
      )}

      {activeTab === "socials" && (
        <Container className={isMobile ? "px-4" : ""}>
          <div className="w-full mt-4">
            <ProfileSocialMediaSection
              instagram={socialMediaData?.instagram}
              tiktok={socialMediaData?.tiktok}
              canViewFullData={socialMediaData?.canViewFullData}
              isOwnProfile={socialMediaData?.isOwnProfile}
              onConnectInstagram={socialMediaData?.onConnectInstagram}
              onDisconnectInstagram={socialMediaData?.onDisconnectInstagram}
              onConnectTikTok={socialMediaData?.onConnectTikTok}
              onDisconnectTikTok={socialMediaData?.onDisconnectTikTok}
              onSync={socialMediaData?.onSync}
              isSyncing={socialMediaData?.isSyncing}
            />
          </div>
        </Container>
      )}
    </div>
  );

  return (
    <div className={cn("w-full overflow-hidden", className)} style={style}>
      {/* MOBILE LAYOUT - Drawers */}
      <div className={cn("md:hidden", !isMobile && "hidden")}>
        {/* Blur backdrop when sidebar is open - starts below header */}
        {(isAttributesOpen || isMarketingOpen) && (
          <div
            className="fixed inset-x-0 bottom-0 z-30 backdrop-blur-sm bg-black/20 transition-all duration-300"
            style={{ top: 0 }}
            onClick={() => {
              setIsAttributesOpen(false);
              setIsMarketingOpen(false);
            }}
          />
        )}

        {/* Attributes Drawer (Left) - Free floating transparent container */}
        {userAttributesSidebar && (
          <div
            ref={attributesDrawerRef}
            className={cn(
              "fixed z-50 overflow-y-auto",
              "bottom-4 left-4",
              "w-[calc(85%-16px)] max-w-sm",
              !isDragging || draggingDrawer !== "attributes"
                ? "transition-all duration-300 ease-out"
                : "",
            )}
            style={{
              top: `calc(5rem + ${mobileTopOffset}px)`,
              // When mobileTopOffset > 0, override bottom-4 class so top style controls positioning
              bottom: mobileTopOffset > 0 ? "auto" : undefined,
              transform: isAttributesOpen
                ? `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset : 0}px)`
                : `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset - window.innerWidth * 0.85 : "calc(-100% - 16px)"})`,
              pointerEvents:
                isAttributesOpen ||
                (isDragging && draggingDrawer === "attributes")
                  ? "auto"
                  : "none",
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
            {/* Simple header */}
            <div
              className="mb-3 flex items-center justify-between p-4 bg-card rounded-xl border shadow-lg"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h2 className="text-lg font-semibold text-primary">
                Profile Info
              </h2>
              <div className="text-xs text-nav-accent-dim">
                Swipe left to close
              </div>
            </div>
            {/* Content card - left sidebar needs wrapper */}
            <div
              className="bg-card rounded-xl border shadow-lg p-4"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <UserAttributesSidebar {...userAttributesSidebar} />
            </div>
          </div>
        )}

        {/* Marketing Drawer (Right) - Free floating transparent container */}
        {marketingContainer && (
          <div
            ref={marketingDrawerRef}
            className={cn(
              "fixed z-50 overflow-y-auto",
              "bottom-4 right-4",
              "w-[calc(85%-16px)] max-w-sm",
              !isDragging || draggingDrawer !== "marketing"
                ? "transition-all duration-300 ease-out"
                : "",
            )}
            style={{
              top: `calc(5rem + ${mobileTopOffset}px)`,
              // When mobileTopOffset > 0, override bottom-4 class so top style controls positioning
              bottom: mobileTopOffset > 0 ? "auto" : undefined,
              transform: isMarketingOpen
                ? `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset : 0}px)`
                : `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset + window.innerWidth * 0.85 : "calc(100% + 16px)"})`,
              pointerEvents:
                isMarketingOpen ||
                (isDragging && draggingDrawer === "marketing")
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
            {/* Simple header */}
            <div
              className="mb-3 flex items-center justify-between p-4 bg-card rounded-xl border shadow-lg"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h2 className="text-lg font-semibold text-primary">
                Top Profiles
              </h2>
              <div className="text-xs text-nav-accent-dim">
                Swipe right to close
              </div>
            </div>
            {/* Marketing content - already free-floating, no wrapper needed */}
            <MarketingContainer
              topProfiles={marketingContainer.topProfiles}
              marketingImages={marketingContainer.marketingImages}
              onTopProfileClick={marketingContainer.onTopProfileClick}
            />
          </div>
        )}

        {/* Edge Swipe Trigger Zones - Invisible overlays at screen edges for reliable swipe detection */}
        {/* z-45 to be above burger menu overlay (z-40) so sidebars can open while burger is open */}
        {/* IMPORTANT: Edge zones must always start at 5rem (below header), NOT pushed down by mobileTopOffset */}
        {/* Otherwise they become unreachable when burger is open */}
        {userAttributesSidebar && !isAttributesOpen && !isMarketingOpen && (
          <div
            className="fixed left-0 top-20 bottom-0 z-[45]"
            style={{
              width: `${EDGE_THRESHOLD}px`,
              touchAction: "none",
            }}
            onTouchStart={(e) => {
              if (!isMobile) return;
              setIsEdgeSwipe("left");
              setTouchStart({
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
              });
              setIsDragging(false);
              setDraggingDrawer(null);
            }}
            onTouchMove={(e) => {
              if (!isMobile || touchStart === null || isEdgeSwipe !== "left")
                return;
              const currentTouch = e.targetTouches[0];
              const diffX = currentTouch.clientX - touchStart.x;
              const diffY = currentTouch.clientY - touchStart.y;
              if (Math.abs(diffX) > Math.abs(diffY) && diffX > 10) {
                if (!isDragging) setIsDragging(true);
                setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
                setDraggingDrawer("attributes");
              }
            }}
            onTouchEnd={() => {
              if (!isMobile) return;
              if (
                isDragging &&
                draggingDrawer === "attributes" &&
                dragOffset > 60
              ) {
                setIsAttributesOpen(true);
              }
              setIsDragging(false);
              setDragOffset(0);
              setDraggingDrawer(null);
              setTouchStart(null);
              setIsEdgeSwipe(null);
            }}
          />
        )}

        {marketingContainer && !isAttributesOpen && !isMarketingOpen && (
          <div
            className="fixed right-0 top-20 bottom-0 z-[45]"
            style={{
              width: `${EDGE_THRESHOLD}px`,
              touchAction: "none",
            }}
            onTouchStart={(e) => {
              if (!isMobile) return;
              setIsEdgeSwipe("right");
              setTouchStart({
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
              });
              setIsDragging(false);
              setDraggingDrawer(null);
            }}
            onTouchMove={(e) => {
              if (!isMobile || touchStart === null || isEdgeSwipe !== "right")
                return;
              const currentTouch = e.targetTouches[0];
              const diffX = currentTouch.clientX - touchStart.x;
              const diffY = currentTouch.clientY - touchStart.y;
              if (Math.abs(diffX) > Math.abs(diffY) && diffX < -10) {
                if (!isDragging) setIsDragging(true);
                setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
                setDraggingDrawer("marketing");
              }
            }}
            onTouchEnd={() => {
              if (!isMobile) return;
              if (
                isDragging &&
                draggingDrawer === "marketing" &&
                dragOffset < -60
              ) {
                setIsMarketingOpen(true);
              }
              setIsDragging(false);
              setDragOffset(0);
              setDraggingDrawer(null);
              setTouchStart(null);
              setIsEdgeSwipe(null);
            }}
          />
        )}

        {/* Main Content - Mobile - pt-20 (80px) to clear fixed header */}
        <div ref={mainContentRef} className="w-full min-h-screen pt-20">
          <MainContent />
        </div>
      </div>

      {/* TABLET/DESKTOP LAYOUT - Grid */}
      <div
        className={cn(
          "hidden md:block w-full h-full overflow-y-auto overflow-x-hidden scrollbar-hide",
          isMobile && "!hidden",
        )}
        style={{ height: "calc(100vh - 80px)" }}
      >
        <div
          className="grid w-full max-w-full"
          style={{
            gridTemplateColumns: getGridColumns(),
            gap: isUltrawide ? "32px" : "24px",
            padding: isUltrawide ? "32px" : "24px",
            maxWidth: getMaxWidth() || "100%",
            margin: isWide || isUltrawide ? "0 auto" : undefined,
          }}
        >
          {/* LEFT SIDEBAR - User Attributes */}
          {userAttributesSidebar && (
            <div
              className={cn(
                "self-start",
                isSidebarSticky &&
                  "sticky top-6 max-h-[calc(100vh-104px)] overflow-y-auto",
              )}
            >
              {showBackButton && onBackClick ? (
                <HoverBackButton onClick={onBackClick}>
                  <div
                    className="bg-card rounded-lg border relative"
                    style={{ borderColor: "var(--color-primary)" }}
                  >
                    {/* Sticky Toggle Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStickyState();
                      }}
                      className={cn(
                        "absolute top-2 right-2 z-10 p-1.5 rounded-md transition-all duration-200",
                        "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                        "text-nav-accent-dim hover:text-primary",
                        isSidebarSticky && "bg-primary/10 text-primary",
                      )}
                      aria-label={
                        isSidebarSticky
                          ? "Unpin sidebar"
                          : "Pin sidebar to header"
                      }
                      aria-pressed={isSidebarSticky}
                      title={
                        isSidebarSticky
                          ? "Unpin sidebar"
                          : "Pin sidebar to header"
                      }
                    >
                      {isSidebarSticky ? (
                        <PinOff className="w-4 h-4" />
                      ) : (
                        <Pin className="w-4 h-4" />
                      )}
                    </button>
                    <UserAttributesSidebar {...userAttributesSidebar} />
                  </div>
                </HoverBackButton>
              ) : (
                <div
                  className="bg-card rounded-lg border relative"
                  style={{ borderColor: "var(--color-primary)" }}
                >
                  {/* Sticky Toggle Button */}
                  <button
                    type="button"
                    onClick={toggleStickyState}
                    className={cn(
                      "absolute top-2 right-2 z-10 p-1.5 rounded-md transition-all duration-200",
                      "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                      "text-nav-accent-dim hover:text-primary",
                      isSidebarSticky && "bg-primary/10 text-primary",
                    )}
                    aria-label={
                      isSidebarSticky
                        ? "Unpin sidebar"
                        : "Pin sidebar to header"
                    }
                    aria-pressed={isSidebarSticky}
                    title={
                      isSidebarSticky
                        ? "Unpin sidebar"
                        : "Pin sidebar to header"
                    }
                  >
                    {isSidebarSticky ? (
                      <PinOff className="w-4 h-4" />
                    ) : (
                      <Pin className="w-4 h-4" />
                    )}
                  </button>
                  <UserAttributesSidebar {...userAttributesSidebar} />
                </div>
              )}
            </div>
          )}

          {/* CENTER COLUMN - Main Content */}
          <div className="min-h-0 min-w-[320px] overflow-hidden">
            <MainContent />
          </div>

          {/* RIGHT SIDEBAR - Marketing (hidden on tablet) */}
          {marketingContainer && !isTablet && (
            <div className="self-start">
              <MarketingContainer
                topProfiles={marketingContainer.topProfiles}
                marketingImages={marketingContainer.marketingImages}
                onTopProfileClick={marketingContainer.onTopProfileClick}
              />
            </div>
          )}
        </div>
      </div>

      {/* Gallery Viewer Modal */}
      <GalleryViewerModal
        images={galleryModalImages}
        initialIndex={selectedImageIndex}
        isOpen={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
      />
    </div>
  );
};
