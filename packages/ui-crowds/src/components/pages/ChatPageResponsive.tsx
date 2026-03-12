"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChatSidebar } from "../organisms/ChatSidebar";
import { MarketingContainer } from "../organisms/MarketingContainer";
import { Filter, MessageCircle, Pin, PinOff } from "lucide-react";
import type { Chat } from "../organisms/ChatSidebar";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";
import { cn } from "@/lib/utils";

const STICKY_STORAGE_KEY = "crowds-sidebar-sticky";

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
  href?: string;
}

interface ChatPageResponsiveProps {
  chats: Chat[];
  currentUserId: string;
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  onTopProfileClick?: (profileId: string) => void;
  onChatSelect?: (chatId: string) => void;
  className?: string;
  children?: React.ReactNode; // Main chat content area
  mobileTopOffset?: number;
  onSidebarChange?: (position: "left" | "right" | null) => void;
}

export const ChatPageResponsive: React.FC<ChatPageResponsiveProps> = ({
  chats,
  currentUserId,
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick = () => {},
  onChatSelect,
  className,
  children,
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
  const [activeChat, setActiveChat] = useState<string | null>(null);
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

  // Ref for main content to attach native event listeners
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

    // Only allow dragging in the appropriate direction when drawers are closed
    if (!isFilterOpen && !isMarketingOpen) {
      // Check if this is a horizontal gesture (horizontal movement > vertical movement)
      if (absDiffX > absDiffY && absDiffX > 10) {
        // This is a horizontal swipe, activate dragging
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0) {
          // Dragging right - show chat list drawer preview
          e.preventDefault();
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("filter");
        } else if (diffX < 0) {
          // Dragging left - show marketing drawer preview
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

    // Only handle horizontal gestures, allow vertical scrolling
    if (absDiffX > absDiffY && absDiffX > 10) {
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault();

      if (drawer === "filter") {
        // Chat list drawer - allow dragging left to close
        setDragOffset(Math.min(0, diffX));
      } else {
        // Marketing drawer - allow dragging right to close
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

    // Reset drag state
    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  const handleChatSelect = (chatId: string) => {
    setActiveChat(chatId);
    if (isMobile) {
      setIsFilterOpen(false);
    }
    // Call parent's onChatSelect handler if provided
    if (onChatSelect) {
      onChatSelect(chatId);
    }
  };

  // Left Sidebar Component (Chat List)
  const leftSidebar = (
    <ChatSidebar
      chats={chats}
      currentUserId={currentUserId}
      activeChat={activeChat}
      onChatSelect={handleChatSelect}
    />
  );

  // Main Content Component (Chat Messages Area)
  const mainContent = (
    <div className="h-full w-full flex flex-col overflow-hidden bg-card">
      {children || (
        <div className="flex-1 flex items-center justify-center text-nav-accent-dim">
          <div className="text-center">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium text-primary mb-2">
              Select a conversation
            </p>
            <p className="text-sm">
              Choose a chat from the list to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );

  // Right Sidebar Component (Marketing)
  const rightSidebar = (
    <MarketingContainer
      topProfiles={topProfiles}
      marketingImages={marketingImages}
      onTopProfileClick={onTopProfileClick}
    />
  );

  return (
    <div className={`w-full overflow-hidden ${className}`}>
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
          {/* Left Sidebar - Desktop (Chat List) */}
          <div
            className={cn(
              "self-start",
              isSidebarSticky &&
                "sticky top-6 max-h-[calc(100vh-104px)] overflow-y-auto",
            )}
          >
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
          </div>

          {/* Main Content - Desktop (Chat Messages) */}
          <div className="min-h-0">
            <div
              className="bg-card rounded-lg border"
              style={{ borderColor: "var(--color-primary)" }}
            >
              {mainContent}
            </div>
          </div>

          {/* Right Sidebar - Desktop (Marketing) - hidden on tablet */}
          {!isTablet && <div className="self-start">{rightSidebar}</div>}
        </div>
      </div>

      {/* Mobile Layout */}
      <div className={cn("md:hidden", !isMobile && "hidden")}>
        {/* Chat List Drawer - Free floating transparent container */}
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
            <h2 className="text-lg font-semibold text-primary">Chats</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe left to close
            </div>
          </div>
          {/* Content card - chat list needs wrapper */}
          <div
            className="bg-card rounded-xl border shadow-lg"
            style={{
              borderColor: "var(--color-primary)",
              height: "calc(100vh - 180px)",
            }}
          >
            {leftSidebar}
          </div>
        </div>

        {/* Marketing Drawer - Free floating transparent container */}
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
            <h2 className="text-lg font-semibold text-primary">Top Profiles</h2>
            <div className="text-xs text-nav-accent-dim">
              Swipe right to close
            </div>
          </div>
          {/* Marketing content - already free-floating, no wrapper needed */}
          {rightSidebar}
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

        {/* Floating Button to Open Chat List */}
        {!isFilterOpen && !isMarketingOpen && (
          <button
            onClick={() => setIsFilterOpen(true)}
            className="fixed bottom-4 right-4 z-40 bg-primary text-white rounded-full p-4 shadow-lg hover:bg-primary/90 transition-colors"
            aria-label="Open chat list"
          >
            <MessageCircle className="h-6 w-6" />
          </button>
        )}
      </div>
    </div>
  );
};

// Types TopProfile and MarketingImage are exported from organisms/MarketingContainer
