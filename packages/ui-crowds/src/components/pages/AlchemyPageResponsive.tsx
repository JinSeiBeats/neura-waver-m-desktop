"use client";

import React, { useState, useEffect } from "react";
import { AlchemyFilterSidebar } from "../organisms/AlchemyFilterSidebar";
import { AlchemyMarketingSidebar } from "../organisms/AlchemyMarketingSidebar";
import {
  AlchemyDashboard,
  type AlchemyAchievement,
  type ActivePowerUp,
} from "../organisms/AlchemyDashboard";
import { HoverBackButton } from "../atoms/HoverBackButton";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";
import { Filter, X, Pin, PinOff } from "lucide-react";
import { cn } from "../../lib/utils";

const STICKY_STORAGE_KEY = "crowds-sidebar-sticky";

type AlchemyView = "dashboard" | "fusion" | "evolution" | "transmutation";

export interface AlchemyPowerUp {
  id: string;
  key: string;
  name: string;
  description: string;
  effect: string;
  icon: string;
  rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";
  type: string;
  quantity: number;
  evolutionTier?: number;
}

export interface AlchemyRecipe {
  id: string;
  name: string;
  resultRarity: string;
  ingredients: Array<{ name: string; quantity: number; rarity: string }>;
  unlocked: boolean;
  successRate: number;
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
  darkSrc?: string;
  id: string;
  src: string;
  alt: string;
  href: string;
}

interface GamificationStats {
  totalAchievements: number;
  completedAchievements: number;
  totalPowerUps: number;
  craftedItems: number;
  successRate: number;
}

interface AlchemyPageResponsiveProps {
  powerUps: AlchemyPowerUp[];
  recipes: AlchemyRecipe[];
  loading?: boolean;
  selectedView: AlchemyView;
  onViewChange: (view: AlchemyView) => void;
  onGenerateMockData: () => void;
  craftingContent: React.ReactNode; // Main crafting station content
  // Gamification Dashboard Props
  userLevel?: number;
  currentXP?: number;
  nextLevelXP?: number;
  totalXP?: number;
  achievements?: AlchemyAchievement[];
  activePowerUps?: ActivePowerUp[];
  stats?: GamificationStats;
  // Marketing
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  onTopProfileClick?: (profileId: string) => void;
  // Back button props
  onBackClick?: () => void;
  showBackButton?: boolean;
  className?: string;
}

// Re-export types for convenience
export type { AlchemyAchievement, ActivePowerUp };

export const AlchemyPageResponsive: React.FC<AlchemyPageResponsiveProps> = ({
  powerUps,
  recipes,
  loading = false,
  selectedView,
  onViewChange,
  onGenerateMockData,
  craftingContent,
  userLevel = 1,
  currentXP = 0,
  nextLevelXP = 100,
  totalXP = 0,
  achievements = [],
  activePowerUps = [],
  stats = {
    totalAchievements: 0,
    completedAchievements: 0,
    totalPowerUps: 0,
    craftedItems: 0,
    successRate: 0,
  },
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick = () => {},
  onBackClick,
  showBackButton = false,
  className,
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState(false);
  const [isSidebarSticky, setIsSidebarSticky] = useState(false);

  // Use shared responsive layout hook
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

  // Calculate grid columns based on layout mode
  const getGridColumns = () => {
    if (isTablet) {
      return "minmax(240px, 280px) 1fr";
    }
    if (isUltrawide) {
      return "320px 1fr 400px";
    }
    if (isWide) {
      return "minmax(260px, 300px) 1fr minmax(300px, 360px)";
    }
    return "minmax(240px, 280px) 1fr minmax(280px, 320px)";
  };

  // Get container max-width for wide screens
  const getMaxWidth = () => {
    if (isUltrawide) return "2200px";
    if (isWide) return "1800px";
    return "none";
  };

  // Left Sidebar Component
  const leftSidebar = (
    <AlchemyFilterSidebar
      selectedView={selectedView}
      onViewChange={onViewChange}
      onGenerateMockData={onGenerateMockData}
      powerUpCount={powerUps.length}
      userLevel={userLevel}
      currentXP={currentXP}
      achievementCount={achievements.filter((a) => a.completed).length}
    />
  );

  // Main Content Component - Switch between views
  const mainContent = loading ? (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  ) : selectedView === "dashboard" ? (
    <AlchemyDashboard
      userLevel={userLevel}
      currentXP={currentXP}
      nextLevelXP={nextLevelXP}
      totalXP={totalXP}
      achievements={achievements}
      activePowerUps={activePowerUps}
      stats={stats}
      loading={loading}
    />
  ) : (
    craftingContent
  );

  // Right Sidebar Component
  const rightSidebar = (
    <AlchemyMarketingSidebar
      topProfiles={topProfiles}
      marketingImages={marketingImages}
      onTopProfileClick={onTopProfileClick}
    />
  );

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      {/* Mobile Drawer Backdrop */}
      {(isFilterOpen || isMarketingOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => {
            setIsFilterOpen(false);
            setIsMarketingOpen(false);
          }}
        />
      )}

      {/* Desktop: 3-Column Grid - Unified Scroll Pattern */}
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
          {/* Left Sidebar - Desktop */}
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

          {/* Main Content - Desktop */}
          <div className="min-h-0">
            <div
              className="bg-card rounded-lg border"
              style={{ borderColor: "var(--color-primary)" }}
            >
              {mainContent}
            </div>
          </div>

          {/* Right Sidebar - Desktop - Hidden on tablet */}
          {!isTablet && <div className="self-start">{rightSidebar}</div>}
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden">
        {/* Filter Drawer */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-card border-r border-accent-dim overflow-y-auto transition-transform duration-300 ${
            isFilterOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="p-4 flex justify-between items-center border-b border-accent-dim">
            <h2 className="font-semibold">Filters</h2>
            <button onClick={() => setIsFilterOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          {leftSidebar}
        </div>

        {/* Marketing Drawer */}
        <div
          className={`fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm bg-card border-l border-accent-dim overflow-y-auto transition-transform duration-300 ${
            isMarketingOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-4 flex justify-between items-center border-b border-accent-dim">
            <h2 className="font-semibold">Info</h2>
            <button onClick={() => setIsMarketingOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          {rightSidebar}
        </div>

        {/* Mobile Header */}
        <div className="sticky top-0 z-30 bg-card border-b border-accent-dim p-4 flex justify-between items-center">
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 text-sm font-medium"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <h1 className="font-bold text-lg">Alchemy Lab</h1>
          <button
            onClick={() => setIsMarketingOpen(true)}
            className="flex items-center gap-2 text-sm font-medium"
          >
            Info
          </button>
        </div>

        {/* Mobile Main Content */}
        <div className="p-4">{mainContent}</div>
      </div>
    </div>
  );
};
