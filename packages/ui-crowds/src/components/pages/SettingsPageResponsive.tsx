"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  SettingsNavigation,
  SettingsNavItem as SettingsSectionType,
} from "../organisms/SettingsNavigation";
import { TopProfileContainer } from "../organisms/TopProfileContainer";
import type {
  MarketingImage,
  TopProfile,
} from "../organisms/MarketingContainer";
import { SettingsTips } from "../molecules/SettingsTips";
import { HoverBackButton } from "../atoms/HoverBackButton";
import { Filter, HelpCircle, Pin, PinOff } from "lucide-react";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";
import { cn } from "@/lib/utils";

const STICKY_STORAGE_KEY = "crowds-sidebar-sticky";

// Marketing Image Slot Component (extracted from MarketingContainer)
const MarketingImageSlot: React.FC<{
  image?: MarketingImage;
  placeholder?: string;
  className?: string;
}> = ({ image, placeholder = "Marketing Slot", className }) => (
  <div
    className={`bg-card rounded-lg border overflow-hidden glow-primary ${className}`}
    style={{ borderColor: "var(--color-primary)" }}
  >
    {image ? (
      <div className="aspect-[3/4] relative">
        {/* Light mode image */}
        <img
          src={image.src}
          alt={image.alt}
          className={`w-full h-full object-cover ${image.darkSrc ? "dark:hidden" : ""}`}
        />
        {/* Dark mode image (only rendered if darkSrc exists) */}
        {image.darkSrc && (
          <img
            src={image.darkSrc}
            alt={image.alt}
            className="w-full h-full object-cover hidden dark:block"
          />
        )}
        {image.href && (
          <a
            href={image.href}
            className="absolute inset-0 bg-black/20 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="text-primary-foreground font-medium text-sm">
              View
            </span>
          </a>
        )}
      </div>
    ) : (
      <div className="aspect-[3/4] bg-muted flex items-center justify-center">
        <div className="text-center text-nav-accent-dim">
          <div className="w-8 h-8 mx-auto mb-2 bg-muted-foreground/20 rounded"></div>
          <p className="text-xs">{placeholder}</p>
        </div>
      </div>
    )}
  </div>
);

export interface SettingsPageResponsiveProps {
  /** Current active section */
  activeSection?: string;
  /** Settings content to display */
  children: React.ReactNode;
  /** Optional className */
  className?: string;
  /** Top profiles to display in marketing sidebar */
  topProfiles?: TopProfile[];
  /** Marketing images to display */
  marketingImages?: MarketingImage[];
  /** Handler for top profile clicks */
  onTopProfileClick?: (profile: TopProfile) => void;
  /** Handler for settings section navigation */
  onSectionClick?: (sectionId: string) => void;
  /** Back button click handler */
  onBackClick?: () => void;
  /** Show back button */
  showBackButton?: boolean;
  /** Mobile top offset for burger menu push-down effect */
  mobileTopOffset?: number;
  /** Callback for sidebar state changes */
  onSidebarChange?: (position: "left" | "right" | null) => void;
}

/**
 * SettingsPageResponsive - Consistent 3-column layout for settings
 *
 * Follows the same pattern as DiscoveryPageResponsive and OrdersPageResponsive
 * Desktop: 15% (nav) | 60% (content) | 25% (help)
 * Mobile: Drawer nav + full-width content
 */
export const SettingsPageResponsive: React.FC<SettingsPageResponsiveProps> = ({
  activeSection = "account",
  children,
  className,
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick,
  onSectionClick,
  onBackClick,
  showBackButton = false,
  mobileTopOffset = 0,
  onSidebarChange,
}) => {
  const [isFilterOpen, setIsFilterOpenInternal] = useState(false);
  const [isMarketingOpen, setIsMarketingOpenInternal] = useState(false);

  // Wrapper functions for state setters with callbacks
  const setIsFilterOpen = (open: boolean) => {
    setIsFilterOpenInternal(open);
    onSidebarChange?.(open ? "left" : null);
  };
  const setIsMarketingOpen = (open: boolean) => {
    setIsMarketingOpenInternal(open);
    onSidebarChange?.(open ? "right" : null);
  };
  const [isSidebarSticky, setIsSidebarSticky] = useState(false);

  // Use centralized responsive layout hook
  const { isMobile, isTablet, isWide, isUltrawide } = useResponsiveLayout();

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

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "filter" | "marketing" | null
  >(null);

  // Refs for drawer elements
  const mainContentRef = useRef<HTMLDivElement>(null);
  const filterDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

  // Calculate grid columns based on layout mode
  const getGridColumns = () => {
    if (isTablet) {
      return "minmax(240px, 280px) 1fr"; // 2-column on tablet
    }
    if (isUltrawide) {
      return "320px minmax(400px, 1fr) 400px";
    }
    if (isWide) {
      return "minmax(260px, 300px) minmax(400px, 1fr) minmax(300px, 360px)";
    }
    // Standard desktop
    return "minmax(240px, 280px) minmax(320px, 1fr) minmax(280px, 320px)";
  };

  // Get container max-width for wide screens
  const getMaxWidth = () => {
    if (isUltrawide) return "2200px";
    if (isWide) return "1800px";
    return "none";
  };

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

    if (!isFilterOpen && !isMarketingOpen) {
      if (absDiffX > absDiffY && absDiffX > 10) {
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0) {
          e.preventDefault();
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("filter");
        } else if (diffX < 0) {
          e.preventDefault();
          setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
          setDraggingDrawer("marketing");
        }
      }
    }
  };

  const handleMainTouchEnd = () => {
    if (!isMobile || !isDragging) return;

    const threshold = 60;

    if (draggingDrawer === "filter" && dragOffset > threshold) {
      setIsFilterOpen(true);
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
    drawer: "filter" | "marketing",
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
    drawer: "filter" | "marketing",
  ) => {
    if (touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (absDiffX > absDiffY && absDiffX > 10) {
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault();

      if (drawer === "filter") {
        setDragOffset(Math.min(0, diffX));
      } else {
        setDragOffset(Math.max(0, diffX));
      }
    }
  };

  const handleDrawerTouchEnd = (drawer: "filter" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60;

    if (drawer === "filter" && dragOffset < threshold) {
      setIsFilterOpen(false);
    } else if (drawer === "marketing" && dragOffset > -threshold) {
      setIsMarketingOpen(false);
    }

    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Settings navigation sections
  const settingsSections: SettingsSectionType[] = [
    { id: "account", label: "Account" },
    { id: "connected-accounts", label: "Connected Accounts" },
    { id: "notifications", label: "Notifications" },
    { id: "payment-billing", label: "Payment & Billing" },
    { id: "privacy", label: "Privacy" },
    { id: "divider-1", label: "", divider: true },
    { id: "delete-account", label: "Delete Account", danger: true },
  ];

  // Left Sidebar - Settings Navigation
  const leftSidebar = (
    <SettingsNavigation
      sections={settingsSections}
      activeSection={activeSection}
      onSectionClick={onSectionClick}
    />
  );

  // Main Content
  const mainContent = (
    <div className="h-full w-full overflow-y-auto">
      <div className="p-6 md:p-8">{children}</div>
    </div>
  );

  // Right Sidebar - Marketing Layout with Tips (matches MarketingContainer structure)
  const rightSidebar = (
    <div className="space-y-4">
      {/* Settings Tips - Free-floating component */}
      <SettingsTips />

      {/* Marketing Image Slot 1 */}
      <MarketingImageSlot
        image={marketingImages[0]}
        placeholder="Marketing Slot 1"
      />

      {/* Top Profiles */}
      {topProfiles.length > 0 && (
        <TopProfileContainer
          topProfiles={topProfiles}
          onProfileClick={(profileId) => {
            const profile = topProfiles.find((p) => p.id === profileId);
            if (profile && onTopProfileClick) {
              onTopProfileClick(profile);
            }
          }}
        />
      )}

      {/* Marketing Image Slot 2 */}
      <MarketingImageSlot
        image={marketingImages[1]}
        placeholder="Marketing Slot 2"
      />

      {/* Marketing Image Slot 3 */}
      <MarketingImageSlot
        image={marketingImages[2]}
        placeholder="Marketing Slot 3"
      />
    </div>
  );

  return (
    <div className={className}>
      {/* Blur backdrop when sidebar is open - starts below header */}
      {isMobile && (isFilterOpen || isMarketingOpen) && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 md:hidden backdrop-blur-sm bg-black/20 transition-all duration-300"
          style={{ top: 0 }}
          onClick={() => {
            setIsFilterOpen(false);
            setIsMarketingOpen(false);
          }}
        />
      )}

      {/* Desktop/Tablet: Responsive Grid - Unified Scroll Pattern */}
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
            maxWidth: getMaxWidth(),
            margin: isWide || isUltrawide ? "0 auto" : undefined,
          }}
        >
          {/* Left Sidebar - Navigation */}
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
                  {leftSidebar}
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
                    isSidebarSticky ? "Unpin sidebar" : "Pin sidebar to header"
                  }
                  aria-pressed={isSidebarSticky}
                  title={
                    isSidebarSticky ? "Unpin sidebar" : "Pin sidebar to header"
                  }
                >
                  {isSidebarSticky ? (
                    <PinOff className="w-4 h-4" />
                  ) : (
                    <Pin className="w-4 h-4" />
                  )}
                </button>
                {leftSidebar}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="min-h-0">
            <div
              className="bg-card rounded-lg border"
              style={{ borderColor: "var(--color-primary)" }}
            >
              {mainContent}
            </div>
          </div>

          {/* Right Sidebar - Marketing (hidden on tablet) */}
          {!isTablet && <div className="self-start">{rightSidebar}</div>}
        </div>
      </div>

      {/* Mobile Layout */}
      <div className={cn("md:hidden", !isMobile && "hidden")}>
        {/* Navigation Drawer - Free floating transparent container */}
        <div
          ref={filterDrawerRef}
          className={cn(
            "fixed z-50 overflow-y-auto",
            "bottom-4 left-4",
            "w-[calc(85%-16px)] max-w-sm",
            !isDragging || draggingDrawer !== "filter"
              ? "transition-all duration-300 ease-out"
              : "",
          )}
          style={{
            top: `calc(5rem + ${mobileTopOffset}px)`,
            transform: isFilterOpen
              ? `translateX(${isDragging && draggingDrawer === "filter" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "filter" ? dragOffset - window.innerWidth * 0.85 : "calc(-100% - 16px)"})`,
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
          {/* Simple header */}
          <div
            className="mb-3 flex items-center justify-between p-4 bg-card rounded-xl border shadow-lg"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h2 className="text-lg font-semibold text-primary">Settings</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe left to close
            </div>
          </div>
          {/* Content card - settings menu needs wrapper */}
          <div
            className="bg-card rounded-xl border shadow-lg p-4"
            style={{ borderColor: "var(--color-primary)" }}
          >
            {leftSidebar}
          </div>
        </div>

        {/* Help Drawer - Free floating transparent container */}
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
            transform: isMarketingOpen
              ? `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset + window.innerWidth * 0.85 : "calc(100% + 16px)"})`,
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
          {/* Simple header */}
          <div
            className="mb-3 flex items-center justify-between p-4 bg-card rounded-xl border shadow-lg"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h2 className="text-lg font-semibold text-primary">Help</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe right to close
            </div>
          </div>
          {/* Help content card - needs wrapper */}
          <div
            className="bg-card rounded-xl border shadow-lg p-4"
            style={{ borderColor: "var(--color-primary)" }}
          >
            {rightSidebar}
          </div>
        </div>

        {/* Mobile Action Buttons - Floating header */}
        <div
          className="sticky top-0 z-30 mx-4 mt-4 bg-card rounded-xl border shadow-sm p-3 flex items-center justify-between"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 text-sm font-medium text-nav-accent-dim hover:text-primary"
          >
            <Filter className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <h1 className="text-sm font-semibold text-primary">Settings</h1>
          <button
            onClick={() => setIsMarketingOpen(true)}
            className="flex items-center gap-2 text-sm font-medium text-nav-accent-dim hover:text-primary"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Help</span>
          </button>
        </div>

        {/* Main Content - Mobile with Swipe Gestures - pt-20 (80px) to clear fixed header */}
        <div
          ref={mainContentRef}
          className="w-full min-h-screen px-4 pt-20"
          style={{ touchAction: "pan-y pinch-zoom" }}
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          <div
            className="bg-card rounded-xl border shadow-sm"
            style={{ borderColor: "var(--color-primary)" }}
          >
            {mainContent}
          </div>
        </div>
      </div>
    </div>
  );
};
