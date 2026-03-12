"use client";

import React, { useState, useRef } from "react";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

export interface DiscoveryTemplateProps {
  header: React.ReactNode;
  mainContent: React.ReactNode;
  sidebar: React.ReactNode;
  className?: string;
  mobileTopOffset?: number;
  onSidebarChange?: (position: "left" | "right" | null) => void;
}

export const DiscoveryTemplate: React.FC<DiscoveryTemplateProps> = ({
  header,
  mainContent,
  sidebar,
  className = "",
  mobileTopOffset = 0,
  onSidebarChange,
}) => {
  // Use centralized responsive layout hook
  const { isMobile, isTablet, isWide, isUltrawide } = useResponsiveLayout();

  // State for mobile sidebar drawer
  const [isSidebarOpen, setIsSidebarOpenInternal] = useState(false);

  // Wrapper function for state setter with callback
  const setIsSidebarOpen = (open: boolean) => {
    setIsSidebarOpenInternal(open);
    onSidebarChange?.(open ? "right" : null);
  };

  // Smooth drag state for drawer
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  // Refs for elements
  const mainContentRef = useRef<HTMLDivElement>(null);
  const sidebarDrawerRef = useRef<HTMLDivElement>(null);

  // Calculate grid columns based on layout mode
  const getGridColumns = () => {
    if (isTablet) {
      return "1fr"; // Single column on tablet (hide sidebar)
    }
    if (isUltrawide) {
      return "minmax(500px, 1fr) 400px";
    }
    if (isWide) {
      return "minmax(400px, 1fr) minmax(300px, 360px)";
    }
    // Standard desktop
    return "minmax(320px, 1fr) minmax(280px, 320px)";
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
  };

  const handleMainTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (!isSidebarOpen) {
      // Only allow left swipe to open sidebar
      if (absDiffX > absDiffY && absDiffX > 10 && diffX < 0) {
        if (!isDragging) {
          setIsDragging(true);
        }
        e.preventDefault();
        setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
      }
    }
  };

  const handleMainTouchEnd = () => {
    if (!isMobile || !isDragging) return;

    const threshold = -60;

    if (dragOffset < threshold) {
      setIsSidebarOpen(true);
    }

    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
  };

  // Drag handlers for closing drawer
  const handleDrawerTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false);
  };

  const handleDrawerTouchMove = (e: React.TouchEvent) => {
    if (touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    // Only handle right swipe to close
    if (absDiffX > absDiffY && absDiffX > 10 && diffX > 0) {
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault();
      setDragOffset(Math.max(0, diffX));
    }
  };

  const handleDrawerTouchEnd = () => {
    if (!isDragging) return;

    const threshold = 60;

    if (dragOffset > threshold) {
      setIsSidebarOpen(false);
    }

    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
  };

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${className}`}>
      {/* Header Section */}
      <div className="flex-shrink-0">{header}</div>

      {/* Blur backdrop when sidebar is open - starts below header */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 md:hidden backdrop-blur-sm bg-black/20 transition-all duration-300"
          style={{ top: 0 }}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Desktop/Tablet: Responsive Grid */}
      <div
        className={cn(
          "flex-1 overflow-hidden min-h-0 hidden md:block",
          isMobile && "!hidden",
        )}
      >
        <div
          className="h-full grid overflow-hidden"
          style={{
            gridTemplateColumns: getGridColumns(),
            maxWidth: getMaxWidth(),
            margin: isWide || isUltrawide ? "0 auto" : undefined,
          }}
        >
          {/* Main Content - Scrollable */}
          <div
            className={cn(
              "overflow-y-auto min-h-0",
              isUltrawide ? "p-8" : "p-6",
            )}
          >
            {mainContent}
          </div>

          {/* Right Sidebar - Hidden on tablet */}
          {!isTablet && (
            <div className="border-l border-accent-dim bg-card overflow-y-auto">
              {sidebar}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Layout */}
      <div
        className={cn(
          "flex-1 overflow-hidden min-h-0 md:hidden",
          !isMobile && "hidden",
        )}
      >
        {/* Sidebar Drawer - Free floating transparent container */}
        <div
          ref={sidebarDrawerRef}
          className={cn(
            "fixed z-50 overflow-y-auto",
            "bottom-4 right-4",
            "w-[calc(85%-16px)] max-w-sm",
            !isDragging ? "transition-all duration-300 ease-out" : "",
          )}
          style={{
            top: `calc(5rem + ${mobileTopOffset}px)`,
            transform: isSidebarOpen
              ? `translateX(${isDragging ? dragOffset : 0}px)`
              : `translateX(${isDragging ? dragOffset + window.innerWidth * 0.85 : "calc(100% + 16px)"})`,
            pointerEvents: isSidebarOpen || isDragging ? "auto" : "none",
          }}
          onTouchStart={handleDrawerTouchStart}
          onTouchMove={handleDrawerTouchMove}
          onTouchEnd={handleDrawerTouchEnd}
        >
          {/* Simple header */}
          <div
            className="mb-3 flex items-center justify-between p-4 bg-card rounded-xl border shadow-lg"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h2 className="text-lg font-semibold text-primary">Discover</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe right to close
            </div>
          </div>
          {/* Content card */}
          <div
            className="bg-card rounded-xl border shadow-lg p-4"
            style={{ borderColor: "var(--color-primary)" }}
          >
            {sidebar}
          </div>
        </div>

        {/* Main Content - Mobile with Swipe Gestures - pt-20 (80px) to clear fixed header */}
        <div
          ref={mainContentRef}
          className="h-full overflow-y-auto px-4 pt-20"
          style={{ touchAction: "pan-y pinch-zoom" }}
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          <div
            className="bg-card rounded-xl border shadow-sm min-h-full"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="p-4">{mainContent}</div>
          </div>
        </div>

        {/* Floating button to open sidebar */}
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="fixed bottom-4 right-4 z-40 bg-primary text-white rounded-full p-4 shadow-lg hover:bg-primary/90 transition-colors"
            aria-label="Open sidebar"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>
    </div>
  );
};
