"use client";

import React, { useState, useEffect, useRef } from "react";
import { OrderFilterSidebar } from "../organisms/OrderFilterSidebar";
import { OrdersGrid, Order } from "../organisms/OrdersGrid";
import { MarketingContainer } from "../organisms/MarketingContainer";
import {
  CompletedOrderCard,
  CompletedOrder,
} from "../organisms/CompletedOrderCard";
import { Filter, X, TrendingUp } from "lucide-react";

interface OrdersPageProps {
  orders: Order[];
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  loading?: boolean;
  onOrderClick: (order: Order) => void;
  onTopProfileClick?: (profileId: string) => void;
  onCreateNewOrder?: () => void;
  viewMode?: "creator" | "business";
  initialFilter?: OrderClass;
  className?: string;
  completedOrders?: CompletedOrder[];
  onReviewSubmit?: (
    orderId: string,
    data: { rating: number; content: string },
  ) => Promise<void>;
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

type OrderClass =
  | "offers"
  | "active"
  | "past"
  | "templates"
  | "published"
  | "review"
  | "applications";

export const OrdersPageResponsive: React.FC<OrdersPageProps> = ({
  orders,
  topProfiles = [],
  marketingImages = [],
  loading = false,
  onOrderClick,
  onTopProfileClick = () => {},
  onCreateNewOrder,
  viewMode = "business",
  initialFilter = "offers",
  className,
  completedOrders = [],
  onReviewSubmit,
}) => {
  const [orderClass, setOrderClass] = useState<OrderClass>(initialFilter);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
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

  // Ref for main content to attach native event listeners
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

    if (!isFilterOpen && !isMarketingOpen) {
      // Check if this is a horizontal gesture (horizontal movement > vertical movement)
      if (absDiffX > absDiffY && absDiffX > 10) {
        // This is a horizontal swipe, activate dragging
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0) {
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("filter");
        } else if (diffX < 0) {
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
        setDragOffset(Math.min(0, diffX));
      } else {
        setDragOffset(Math.max(0, diffX));
      }
    }
    // If vertical movement > horizontal, do nothing (allow normal scroll)
  };

  const handleDrawerTouchEnd = (drawer: "filter" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60; // Reduced from -100px for more forgiving gesture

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

  // Filter orders based on selected class and view mode
  useEffect(() => {
    let filtered: Order[] = [];

    switch (orderClass) {
      case "offers":
        filtered = orders.filter(
          (order) => order.status === "PENDING" || order.status === "DRAFT",
        );
        break;
      case "published":
        // Show orders currently in marketplace (published but not yet accepted by a creator)
        // Once a creator application is accepted or order withdrawn, it leaves this tab
        filtered = orders.filter((order) => order.status === "PUBLISHED");
        break;
      case "review":
        filtered = orders.filter(
          (order) =>
            order.status === "REVIEW" || order.status === "NEGOTIATION",
        );
        break;
      case "active":
        filtered = orders.filter(
          (order) =>
            order.status === "ACCEPTED" ||
            order.status === "IN_PROGRESS" ||
            order.status === "ACTIVE",
        );
        break;
      case "past":
        filtered = orders.filter(
          (order) =>
            order.status === "COMPLETED" ||
            order.status === "CANCELLED" ||
            order.status === "DISPUTED",
        );
        break;
      case "templates":
        filtered = orders.filter((order) => order.status === "TEMPLATE");
        break;
      case "applications":
        // Creator applications are orders in PENDING status awaiting response
        filtered = orders.filter((order) => order.status === "PENDING");
        break;
    }

    setFilteredOrders(filtered);
    if (isMobile) setIsFilterOpen(false); // Close drawer after filter selection
  }, [orderClass, orders, viewMode, isMobile]);

  // Get title based on order class
  const getGridTitle = () => {
    switch (orderClass) {
      case "offers":
        return "Angebote";
      case "published":
        return "Veröffentlicht";
      case "review":
        return "In Verhandlung";
      case "active":
        return "Aktive Aufträge";
      case "past":
        return "Vergangene Aufträge";
      case "templates":
        return "Vorlagen";
      case "applications":
        return "Bewerbungen";
    }
  };

  // Left Sidebar Component
  const leftSidebar = (
    <OrderFilterSidebar
      orderClass={orderClass}
      onOrderClassChange={setOrderClass}
      onCreateNewOrder={onCreateNewOrder}
      viewMode={viewMode}
      className=""
    />
  );

  // Main Content Component - Use CompletedOrderCard for past orders
  const mainContent =
    orderClass === "past" && completedOrders.length > 0 && onReviewSubmit ? (
      <div className="h-full flex flex-col">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-semibold">{getGridTitle()}</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : completedOrders.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-muted-foreground">
                <p className="text-lg font-medium mb-2">
                  Keine abgeschlossenen Aufträge
                </p>
                <p className="text-sm">
                  Abgeschlossene Aufträge werden hier angezeigt
                </p>
              </div>
            </div>
          ) : (
            completedOrders.map((order) => (
              <CompletedOrderCard
                key={order.id}
                order={order}
                onReviewSubmit={onReviewSubmit}
              />
            ))
          )}
        </div>
      </div>
    ) : (
      <OrdersGrid
        orders={filteredOrders}
        loading={loading}
        onOrderClick={onOrderClick}
        customTitle={getGridTitle()}
        viewMode={viewMode}
        className="h-full"
      />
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
            <h2 className="text-lg font-semibold">Order Filters</h2>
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

export type { Order, OrderClass };
