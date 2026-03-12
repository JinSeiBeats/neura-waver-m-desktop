"use client";

import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface ProfileTemplateProps {
  leftSidebar: React.ReactNode;
  mainContent: React.ReactNode;
  rightSidebar: React.ReactNode;
  adminHeader?: React.ReactNode; // Optional admin header for admin profile editor
  showSidebars?: boolean;
  className?: string;
}

export const ProfileTemplate: React.FC<ProfileTemplateProps> = ({
  leftSidebar,
  mainContent,
  rightSidebar,
  adminHeader,
  showSidebars = true,
  className = "",
}) => {
  const [isMobile, setIsMobile] = useState(false);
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

  // Ref for main content to attach native event listeners
  const mainContentRef = useRef<HTMLDivElement>(null);
  const attributesDrawerRef = useRef<HTMLDivElement>(null);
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
        if ((diff > 0 || diff < 0) && showSidebars) {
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
    showSidebars,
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

      // If horizontal movement is greater than vertical, it's a swipe gesture
      // Prevent browser back gesture for horizontal swipes
      if (diffX > diffY && diffX > 10) {
        e.preventDefault();
      }
    };

    if (attributesElement && showSidebars) {
      attributesElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      attributesElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }
    if (marketingElement && showSidebars) {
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
  }, [isMobile, showSidebars]);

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

    if (!isAttributesOpen && !isMarketingOpen) {
      // Check if this is a horizontal gesture (horizontal movement > vertical movement)
      if (absDiffX > absDiffY && absDiffX > 10) {
        // This is a horizontal swipe, activate dragging
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0 && showSidebars) {
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("attributes");
        } else if (diffX < 0 && showSidebars) {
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

    const threshold = 60; // Reduced from 100px for more forgiving gesture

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
    setIsDragging(false); // Don't set dragging until we know it's horizontal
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

    // Only handle horizontal gestures, allow vertical scrolling
    if (absDiffX > absDiffY && absDiffX > 10) {
      // This is a horizontal swipe
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault(); // Prevent browser back gesture

      if (drawer === "attributes") {
        setDragOffset(Math.min(0, diffX));
      } else {
        setDragOffset(Math.max(0, diffX));
      }
    }
    // If vertical movement > horizontal, do nothing (allow normal scroll)
  };

  const handleDrawerTouchEnd = (drawer: "attributes" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60; // Reduced from -100px for more forgiving gesture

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

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      {/* Optional Admin Header */}
      {adminHeader && (
        <div className="bg-card border-b border-border">{adminHeader}</div>
      )}

      {/* Desktop: 3-Column Grid - ALWAYS VISIBLE ON DESKTOP */}
      <div
        className="hidden md:grid w-full overflow-hidden gap-6 p-6 bg-background"
        style={{
          gridTemplateColumns: showSidebars ? "280px 1fr 320px" : "1fr",
          height: adminHeader ? "calc(100vh - 160px)" : "calc(100vh - 80px)",
          maxWidth: "100vw",
        }}
      >
        {/* Left Sidebar - User Attributes */}
        {showSidebars && (
          <div className="bg-green-super-light rounded-lg border border-border overflow-y-auto">
            {leftSidebar}
          </div>
        )}

        {/* Main Content */}
        <div className="bg-card rounded-lg border border-border p-6 overflow-y-auto">
          {mainContent}
        </div>

        {/* Right Sidebar - Marketing */}
        {showSidebars && <div className="overflow-y-auto">{rightSidebar}</div>}
      </div>

      {/* Mobile Layout - ONLY ON MOBILE */}
      <div className="md:hidden bg-background">
        {/* Mobile Drawer Backdrop */}
        {isMobile && (isAttributesOpen || isMarketingOpen) && (
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => {
              setIsAttributesOpen(false);
              setIsMarketingOpen(false);
            }}
          />
        )}

        {/* Attributes Drawer */}
        {showSidebars && (
          <div
            ref={attributesDrawerRef}
            className={`fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-green-super-light border-r border-border overflow-y-auto ${
              !isDragging || draggingDrawer !== "attributes"
                ? "transition-transform duration-300 ease-out"
                : ""
            }`}
            style={{
              transform: isAttributesOpen
                ? `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset : 0}px)`
                : `translateX(${isDragging && draggingDrawer === "attributes" ? dragOffset - window.innerWidth * 0.85 : "-100%"})`,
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
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-green-super-light border-b border-border">
              <h2 className="text-lg font-semibold">Profile Info</h2>
              <div className="text-xs text-muted-foreground">
                Swipe left to close
              </div>
            </div>
            <div className="p-4">{leftSidebar}</div>
          </div>
        )}

        {/* Marketing Drawer */}
        {showSidebars && (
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
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card border-b border-border">
              <h2 className="text-lg font-semibold">Top Profiles</h2>
              <div className="text-xs text-muted-foreground">
                Swipe right to close
              </div>
            </div>
            <div className="p-4">{rightSidebar}</div>
          </div>
        )}

        {/* Main Content - Mobile with Swipe Gestures */}
        <div
          ref={mainContentRef}
          className="w-full min-h-screen"
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          <div className="bg-card p-4">{mainContent}</div>
        </div>
      </div>
    </div>
  );
};
