"use client";

import React, { useState, useEffect, useRef } from "react";
import { WalletFilterSidebar } from "../organisms/WalletFilterSidebar";
import { WalletAnalytics } from "../organisms/WalletAnalytics";
import { WalletHistory, WalletTransaction } from "../organisms/WalletHistory";
import {
  WalletPricingEditor,
  PricingData,
} from "../organisms/WalletPricingEditor";
import { MarketingContainer } from "../organisms/MarketingContainer";
import { Filter, TrendingUp } from "lucide-react";

interface WalletPageResponsiveProps {
  userRole: "CREATOR" | "BUSINESS" | string;
  // Analytics data
  earnings?: number;
  spending?: number;
  completedOrders?: number;
  averageOrderValue?: number;
  thisMonthEarnings?: number;
  thisMonthSpending?: number;
  // Transaction history
  transactions?: WalletTransaction[];
  // Pricing data (creators only)
  pricingData?: PricingData;
  onPricingSave?: (pricing: PricingData) => void;
  // Marketing data
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  onTopProfileClick?: (profileId: string) => void;
  // Loading states
  loading?: boolean;
  className?: string;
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

export const WalletPageResponsive: React.FC<WalletPageResponsiveProps> = ({
  userRole,
  earnings = 0,
  spending = 0,
  completedOrders = 0,
  averageOrderValue = 0,
  thisMonthEarnings = 0,
  thisMonthSpending = 0,
  transactions = [],
  pricingData,
  onPricingSave = () => {},
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick = () => {},
  loading = false,
  className,
}) => {
  const [selectedView, setSelectedView] = useState<
    "overview" | "history" | "pricing"
  >("overview");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "filter" | "marketing" | null
  >(null);

  // Refs for drawers
  const mainContentRef = useRef<HTMLDivElement>(null);
  const filterDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Drag gesture handlers
  const handleDrawerTouchStart = (
    e: React.TouchEvent,
    drawer: "filter" | "marketing",
  ) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    setDraggingDrawer(drawer);
  };

  const handleDrawerTouchMove = (
    e: React.TouchEvent,
    drawer: "filter" | "marketing",
  ) => {
    if (!touchStart || draggingDrawer !== drawer) return;

    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStart.x;

    // For filter drawer: drag left to close (negative offset)
    // For marketing drawer: drag right to close (positive offset)
    if (drawer === "filter" && diff < 0) {
      setIsDragging(true);
      setDragOffset(diff);
    } else if (drawer === "marketing" && diff > 0) {
      setIsDragging(true);
      setDragOffset(diff);
    }
  };

  const handleDrawerTouchEnd = (drawer: "filter" | "marketing") => {
    if (!isDragging) return;

    const threshold = window.innerWidth * 0.3;

    if (drawer === "filter" && dragOffset < -threshold) {
      setIsFilterOpen(false);
    } else if (drawer === "marketing" && dragOffset > threshold) {
      setIsMarketingOpen(false);
    }

    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    setDraggingDrawer(null);
  };

  // Left Sidebar Component
  const leftSidebar = (
    <WalletFilterSidebar
      selectedView={selectedView}
      onViewChange={setSelectedView}
      userRole={userRole}
      className=""
    />
  );

  // Main Content Component
  const mainContent = (() => {
    switch (selectedView) {
      case "overview":
        return (
          <WalletAnalytics
            userRole={userRole}
            earnings={earnings}
            spending={spending}
            completedOrders={completedOrders}
            averageOrderValue={averageOrderValue}
            thisMonthEarnings={thisMonthEarnings}
            thisMonthSpending={thisMonthSpending}
          />
        );
      case "history":
        return <WalletHistory transactions={transactions} loading={loading} />;
      case "pricing":
        return (
          <div className="h-full flex flex-col">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-semibold">Mindestpreise</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Lege deine Mindestpreise für verschiedene Content-Typen fest
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <WalletPricingEditor
                onSave={onPricingSave}
                initialData={pricingData}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  })();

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
      {/* Mobile Drawer Backdrop */}
      {isMobile && (isFilterOpen || isMarketingOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => {
            setIsFilterOpen(false);
            setIsMarketingOpen(false);
          }}
        />
      )}

      {/* Desktop: 3-Column Grid */}
      <div
        className="hidden md:grid w-full overflow-hidden gap-6 p-6 bg-background md:h-[calc(100vh-80px)]"
        style={{
          gridTemplateColumns: "20% 55% 25%",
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

      {/* Mobile Layout */}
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
            <h2 className="text-lg font-semibold">Wallet</h2>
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
            <h2 className="text-lg font-semibold">Top Creators</h2>
            <div className="text-xs text-muted-foreground">
              Swipe right to close
            </div>
          </div>
          <div className="p-4">{rightSidebar}</div>
        </div>

        {/* Main Content - Mobile */}
        <div ref={mainContentRef} className="min-h-screen">
          {/* Mobile Drawer Toggle Buttons */}
          <div className="sticky top-0 z-30 flex items-center justify-between bg-card border-b border-border p-4">
            <button
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filter</span>
            </button>
            <button
              onClick={() => setIsMarketingOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">Top</span>
            </button>
          </div>

          {/* Main Content Area */}
          <div className="bg-card">{mainContent}</div>
        </div>
      </div>
    </div>
  );
};
