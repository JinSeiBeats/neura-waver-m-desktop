"use client";

import React, { useState, useEffect } from "react";
import { OrderFilterSidebar } from "../organisms/OrderFilterSidebar";
import { OrdersGrid, Order } from "../organisms/OrdersGrid";
import { MarketingContainer } from "../organisms/MarketingContainer";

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

export const OrdersPage: React.FC<OrdersPageProps> = ({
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
}) => {
  const [orderClass, setOrderClass] = useState<OrderClass>(initialFilter);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);

  // Filter orders based on selected class and view mode
  useEffect(() => {
    console.log("[OrdersPage] Filtering orders. Total orders:", orders.length);
    console.log("[OrdersPage] Selected filter:", orderClass);
    console.log("[OrdersPage] View mode:", viewMode);
    console.log(
      "[OrdersPage] All order statuses:",
      orders.map((o) => ({ id: o.id, status: o.status })),
    );

    let filtered: Order[] = [];

    switch (orderClass) {
      case "offers":
        // For both creators and businesses: Show pending/draft offers (Angebote)
        // For creators: Direct offers from businesses
        // For businesses: Offers sent to creators
        filtered = orders.filter(
          (order) => order.status === "PENDING" || order.status === "DRAFT",
        );
        console.log(
          "[OrdersPage] Filtered offers (PENDING/DRAFT):",
          filtered.length,
          filtered.map((o) => ({ id: o.id, status: o.status })),
        );
        break;
      case "published":
        // Show published job postings (Business only)
        filtered = orders.filter((order) => order.status === "OPEN");
        break;
      case "review":
        // Show review/negotiation orders
        filtered = orders.filter(
          (order) =>
            order.status === "REVIEW" || order.status === "NEGOTIATION",
        );
        break;
      case "active":
        // Show accepted and in-progress orders
        filtered = orders.filter(
          (order) =>
            order.status === "ACCEPTED" ||
            order.status === "IN_PROGRESS" ||
            order.status === "ACTIVE",
        );
        break;
      case "past":
        // Show completed, cancelled, or disputed orders
        filtered = orders.filter(
          (order) =>
            order.status === "COMPLETED" ||
            order.status === "CANCELLED" ||
            order.status === "DISPUTED",
        );
        break;
      case "templates":
        // Show template orders
        filtered = orders.filter((order) => order.status === "TEMPLATE");
        break;
      case "applications":
        // Show jobs that creators have applied to
        // For creators: Jobs they've submitted applications for
        // TODO: 'APPLICATION' status not yet in enum - filter by PENDING for now
        filtered = orders.filter((order) => order.status === "PENDING");
        break;
    }

    setFilteredOrders(filtered);
  }, [orderClass, orders, viewMode]);

  // Get title based on order class and view mode
  const getGridTitle = () => {
    switch (orderClass) {
      case "offers":
        return <h2 className="text-2xl font-semibold">Angebote</h2>;
      case "published":
        return <h2 className="text-2xl font-semibold">Veröffentlicht</h2>;
      case "review":
        return <h2 className="text-2xl font-semibold">In Verhandlung</h2>;
      case "active":
        return <h2 className="text-2xl font-semibold">Aktive Aufträge</h2>;
      case "past":
        return <h2 className="text-2xl font-semibold">Vergangene Aufträge</h2>;
      case "templates":
        return <h2 className="text-2xl font-semibold">Vorlagen</h2>;
      case "applications":
        return <h2 className="text-2xl font-semibold">Bewerbungen</h2>;
    }
  };

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      <div
        className="grid w-full overflow-hidden gap-6 p-6 bg-background"
        style={{
          gridTemplateColumns: "20% 55% 25%",
          height: "calc(100vh - 80px)",
          maxWidth: "100vw",
        }}
      >
        {/* Left Sidebar - Order Filters */}
        <div className="bg-card rounded-lg border border-border overflow-y-auto">
          <OrderFilterSidebar
            orderClass={orderClass}
            onOrderClassChange={setOrderClass}
            onCreateNewOrder={onCreateNewOrder}
            viewMode={viewMode}
            className=""
          />
        </div>

        {/* Main Content - Orders Grid */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <OrdersGrid
            orders={filteredOrders}
            loading={loading}
            onOrderClick={onOrderClick}
            viewMode={viewMode}
            className="h-full"
            customTitle={getGridTitle()}
          />
        </div>

        {/* Right Sidebar - Marketing Container */}
        <div className="overflow-y-auto">
          <MarketingContainer
            topProfiles={topProfiles}
            marketingImages={marketingImages}
            onTopProfileClick={onTopProfileClick}
          />
        </div>
      </div>
    </div>
  );
};

export type { Order, OrderClass };
// Types TopProfile and MarketingImage are exported from organisms/MarketingContainer
