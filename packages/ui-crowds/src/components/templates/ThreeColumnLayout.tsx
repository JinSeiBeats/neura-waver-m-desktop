"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Filter, X, Pin, PinOff, ChevronLeft } from "lucide-react";
import { cn } from "../..";

const STICKY_STORAGE_KEY = "ui-sidebar-sticky";

export interface ThreeColumnLayoutProps {
  /** Left sidebar content (page-contextual: filters, nav, lists) */
  leftSidebar?: React.ReactNode;
  /** Main content area */
  children: React.ReactNode;
  /** Right sidebar content (status panels, always visible on desktop) */
  rightSidebar?: React.ReactNode;
  /** Grid column widths for desktop - defaults to '288px 1fr 320px' */
  gridColumns?: string;
  /** Whether to show left sidebar by default on mobile */
  leftSidebarDefaultOpen?: boolean;
  /** Whether to hide right sidebar on mobile (defaults to true) */
  hideRightOnMobile?: boolean;
  /** Additional className for container */
  className?: string;
  /** Whether to show filter/menu button on mobile for left sidebar */
  showMobileLeftToggle?: boolean;
  /** Custom left sidebar toggle label */
  leftToggleLabel?: string;
  /** Whether to show sticky toggle button for left sidebar (defaults to true) */
  showStickyToggle?: boolean;
  /** Whether to apply rounded card styling to main content (defaults to true) */
  mainCardStyle?: boolean;
  /** Whether left sidebar should have card styling (defaults to true) */
  leftCardStyle?: boolean;
  /** Whether right sidebar should have card styling (defaults to true) */
  rightCardStyle?: boolean;
  /** Whether to show the hover back button (defaults to false) */
  showBackButton?: boolean;
  /** Custom back button label */
  backButtonLabel?: string;
  /** Custom back button click handler */
  onBackClick?: () => void;
  /** Header height offset for desktop grid (defaults to 88px) */
  headerHeightOffset?: number;
}

/**
 * ThreeColumnLayout - CROWDS Design System
 *
 * Layout structure:
 * - Left sidebar (15% / 288px): Page-contextual content (filters, nav, lists)
 * - Main content (60% / flex): Primary content area with HoverBackButton
 * - Right sidebar (25% / 320px): Status panels (always visible on desktop)
 *
 * Features:
 * - Free-floating card design with primary color borders
 * - Sticky sidebar option with pin toggle
 * - Mobile drawer for left sidebar
 * - Responsive layout with breakpoints
 */
export function ThreeColumnLayout({
  leftSidebar,
  children,
  rightSidebar,
  gridColumns = "288px 1fr 320px",
  leftSidebarDefaultOpen = false,
  hideRightOnMobile = true,
  className,
  showMobileLeftToggle = true,
  leftToggleLabel = "Menu",
  showStickyToggle = true,
  mainCardStyle = true,
  leftCardStyle = true,
  rightCardStyle = true,
  showBackButton = false,
  backButtonLabel = "Back",
  onBackClick,
  headerHeightOffset = 88,
}: ThreeColumnLayoutProps) {
  const [isLeftOpen, setIsLeftOpen] = useState(leftSidebarDefaultOpen);
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarSticky, setIsSidebarSticky] = useState(false);
  const [isBackButtonVisible, setIsBackButtonVisible] = useState(false);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleBackClick = useCallback(() => {
    if (onBackClick) {
      onBackClick();
    }
  }, [onBackClick]);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const handleBackButtonMouseEnter = useCallback(() => {
    clearHideTimer();
    setIsBackButtonVisible(true);
  }, [clearHideTimer]);

  const handleBackButtonMouseLeave = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setIsBackButtonVisible(false);
    }, 800);
  }, [clearHideTimer]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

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

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close drawer when switching to desktop
  useEffect(() => {
    if (!isMobile) {
      setIsLeftOpen(false);
    }
  }, [isMobile]);

  // Determine grid columns based on what's provided
  const getGridColumns = () => {
    if (leftSidebar && rightSidebar) {
      return gridColumns;
    } else if (leftSidebar) {
      return "288px 1fr";
    } else if (rightSidebar) {
      return "1fr 320px";
    }
    return "1fr";
  };

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      {/* Mobile Left Sidebar Toggle Button - Fixed FAB */}
      {showMobileLeftToggle && leftSidebar && isMobile && (
        <button
          onClick={() => setIsLeftOpen(true)}
          className="fixed bottom-20 right-4 z-40 flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all md:hidden"
          aria-label={`Open ${leftToggleLabel}`}
        >
          <Filter className="w-5 h-5" />
          <span className="font-medium">{leftToggleLabel}</span>
        </button>
      )}

      {/* Mobile Drawer Backdrop */}
      {isMobile && isLeftOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setIsLeftOpen(false)}
        />
      )}

      {/* Desktop: 3-Column Grid */}
      <div
        className={cn(
          "w-full",
          "hidden md:grid md:gap-4 md:p-4",
          "md:max-w-full",
        )}
        style={{
          gridTemplateColumns: getGridColumns(),
          height: `calc(100vh - ${headerHeightOffset}px)`,
        }}
      >
        {/* Left Sidebar - Desktop */}
        {leftSidebar && (
          <div
            className={cn(
              "hidden md:block overflow-y-auto relative",
              leftCardStyle &&
                "bg-card/90 backdrop-blur-xl rounded-2xl border shadow-lg",
              isSidebarSticky && "sticky top-4 self-start",
            )}
            style={{
              borderColor: leftCardStyle ? "var(--color-primary)" : undefined,
              maxHeight: isSidebarSticky
                ? `calc(100vh - ${headerHeightOffset + 16}px)`
                : undefined,
            }}
          >
            {/* Sticky Toggle Button */}
            {showStickyToggle && (
              <button
                type="button"
                onClick={toggleStickyState}
                className={cn(
                  "absolute top-2 right-2 z-10 p-1.5 rounded-md transition-all duration-200",
                  "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                  "text-muted-foreground hover:text-primary",
                  isSidebarSticky && "bg-primary/10 text-primary",
                )}
                aria-label={isSidebarSticky ? "Unpin sidebar" : "Pin sidebar"}
                aria-pressed={isSidebarSticky}
                title={isSidebarSticky ? "Unpin sidebar" : "Pin sidebar"}
              >
                {isSidebarSticky ? (
                  <PinOff className="w-4 h-4" />
                ) : (
                  <Pin className="w-4 h-4" />
                )}
              </button>
            )}
            {leftSidebar}
          </div>
        )}

        {/* Main Content - Desktop */}
        <div
          className={cn(
            "overflow-hidden relative",
            mainCardStyle &&
              "bg-card/90 backdrop-blur-xl rounded-2xl border shadow-lg",
          )}
          style={
            mainCardStyle ? { borderColor: "var(--color-primary)" } : undefined
          }
        >
          {/* HoverBackButton - slides in from top on hover */}
          {showBackButton && onBackClick && (
            <div className="hidden md:block relative">
              {/* Hover trigger zone - small area at top */}
              <div
                className="absolute top-0 left-0 right-0 z-10 cursor-pointer"
                style={{
                  height: "48px",
                  pointerEvents: isBackButtonVisible ? "none" : "auto",
                }}
                onMouseEnter={handleBackButtonMouseEnter}
                onMouseLeave={handleBackButtonMouseLeave}
              />

              {/* Back button container */}
              <div
                className="overflow-hidden transition-all duration-500 ease-out absolute top-0 left-0 right-0 z-20"
                style={{
                  marginTop: isBackButtonVisible ? "0px" : "-48px",
                }}
                onMouseEnter={handleBackButtonMouseEnter}
                onMouseLeave={handleBackButtonMouseLeave}
              >
                <div
                  className="h-12 flex items-center px-4 transition-transform duration-500 ease-out"
                  style={{
                    transform: isBackButtonVisible
                      ? "translateY(0)"
                      : "translateY(-100%)",
                  }}
                >
                  <button
                    onClick={handleBackClick}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg",
                      "bg-card shadow-sm border",
                      "text-muted-foreground hover:bg-accent hover:text-foreground",
                      "transition-colors duration-200 font-medium text-sm",
                    )}
                    style={{ borderColor: "var(--color-primary)" }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {backButtonLabel}
                  </button>
                </div>
              </div>
            </div>
          )}
          {children}
        </div>

        {/* Right Sidebar - Desktop (always visible per design) */}
        {rightSidebar && (
          <div
            className={cn(
              "hidden md:flex md:flex-col gap-4 overflow-y-auto",
              rightCardStyle &&
                "bg-card/90 backdrop-blur-xl rounded-2xl border shadow-lg p-4",
            )}
            style={
              rightCardStyle
                ? { borderColor: "var(--color-primary)" }
                : undefined
            }
          >
            {rightSidebar}
          </div>
        )}
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden min-h-screen">
        {/* Left Sidebar - Mobile Drawer */}
        {leftSidebar && (
          <div
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-card border-r transition-transform duration-300 ease-in-out md:hidden overflow-y-auto",
              isLeftOpen ? "translate-x-0" : "-translate-x-full",
            )}
            style={{ borderColor: "var(--color-primary)" }}
          >
            {/* Drawer Header */}
            <div
              className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card/95 backdrop-blur-xl border-b"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h2 className="text-lg font-semibold">{leftToggleLabel}</h2>
              <button
                onClick={() => setIsLeftOpen(false)}
                className="p-2 hover:bg-accent rounded-full transition-colors"
                aria-label={`Close ${leftToggleLabel}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-4">{leftSidebar}</div>
          </div>
        )}

        {/* Main Content - Mobile (full width) */}
        <div className="w-full">{children}</div>

        {/* Right Sidebar - Mobile (optional, hidden by default) */}
        {rightSidebar && !hideRightOnMobile && (
          <div
            className="w-full p-4 border-t"
            style={{ borderColor: "var(--color-primary)" }}
          >
            {rightSidebar}
          </div>
        )}
      </div>
    </div>
  );
}

export default ThreeColumnLayout;
