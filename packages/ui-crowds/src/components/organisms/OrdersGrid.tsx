"use client";

import React, { useState } from "react";
import { Badge } from "../atoms/Badge";
import { CustomButton } from "../atoms/CustomButton";
import { Loader2, Instagram, Star } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { ViewMode, ViewModeToggle } from "../molecules/ViewModeToggle";

interface Order {
  id: string;
  name: string;
  image?: string | null;
  status:
    | "PENDING"
    | "ACCEPTED"
    | "IN_PROGRESS"
    | "REVIEW"
    | "COMPLETED"
    | "CANCELLED"
    | "DISPUTED"
    | "OPEN"
    | "DRAFT"
    | "TEMPLATE"
    | "PUBLISHED"
    | "NEGOTIATION"
    | "ACTIVE";
  creatorName?: string;
  businessName?: string;
  creatorImage?: string | null;
  businessImage?: string | null;
  creatorRating?: number;
  creatorLocation?: string;
  serviceType: string;
  price: number;
  currency?: string;
  dueDate?: string | Date;
  updatedAt?: string | Date;
  items?: any[];
}

interface OrdersGridProps {
  orders: Order[];
  loading?: boolean;
  onOrderClick: (order: Order) => void;
  onEdit?: (orderId: string) => void;
  onDelete?: (orderId: string) => void;
  viewMode?: "creator" | "business";
  showEditDelete?: boolean;
  className?: string;
  customTitle?: React.ReactNode;
}

const placeholderImageUrl = undefined;

export const OrdersGrid: React.FC<OrdersGridProps> = ({
  orders,
  loading = false,
  onOrderClick,
  onEdit,
  onDelete,
  viewMode = "business",
  showEditDelete = false,
  className,
  customTitle,
}) => {
  const [displayMode, setDisplayMode] = useState<ViewMode>("list");
  const getStatusBadgeClass = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
      case "OPEN":
        return "status-pending";
      case "PUBLISHED":
        return "status-info";
      case "REVIEW":
      case "NEGOTIATION":
        return "status-premium";
      case "ACCEPTED":
      case "IN_PROGRESS":
      case "ACTIVE":
        return "status-info";
      case "COMPLETED":
        return "status-success";
      case "CANCELLED":
      case "DISPUTED":
        return "status-error";
      case "DRAFT":
      case "TEMPLATE":
        return "bg-muted text-nav-accent-dim border-border";
      default:
        return "bg-muted text-nav-accent-dim border-border";
    }
  };

  const getStatusLabel = (status: Order["status"]) => {
    switch (status) {
      case "IN_PROGRESS":
        return "In Progress";
      case "OPEN":
        return "Open";
      case "DRAFT":
        return "Draft";
      case "TEMPLATE":
        return "Template";
      case "PUBLISHED":
        return "Published";
      case "REVIEW":
        return "Review";
      case "NEGOTIATION":
        return "Negotiation";
      case "ACTIVE":
        return "Active";
      case "COMPLETED":
        return "Completed";
      case "CANCELLED":
        return "Cancelled";
      case "DISPUTED":
        return "Disputed";
      default:
        return status.charAt(0) + status.slice(1).toLowerCase();
    }
  };

  const getButtonText = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
      case "OPEN":
        return "Abschließen";
      default:
        return "View details";
    }
  };

  // Get gradient class based on order status
  const getCardGradientClass = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
      case "OPEN":
      case "IN_PROGRESS":
      case "ACTIVE":
        return "gradient-energetic"; // Action required - rose→amber
      case "REVIEW":
      case "NEGOTIATION":
        return "gradient-premium"; // Special attention - pink→purple
      case "COMPLETED":
        return "gradient-fresh"; // Success - emerald→teal
      case "PUBLISHED":
        return "gradient-trust"; // Live/public - cyan→blue
      default:
        return "bg-card"; // Drafts/templates stay neutral
    }
  };

  // Get glow style based on order status - using brand-harmonious colors
  const getCardGlowStyle = (status: Order["status"]) => {
    // All statuses use nav-accent for cohesive look (auto-switches light/dark)
    return {
      borderColor: "hsl(var(--nav-accent) / 0.45)",
      boxShadow: "0 0 20px hsl(var(--nav-accent) / 0.15)",
    };
  };

  // List view renderer (horizontal layout like your design)
  const renderOrderListItem = (order: Order) => {
    const displayName =
      viewMode === "creator" ? order.businessName : order.creatorName;
    const displayImage =
      viewMode === "creator" ? order.businessImage : order.creatorImage;
    const dueDateText = order.dueDate
      ? new Date(order.dueDate).toLocaleDateString("de-DE")
      : "";

    return (
      <div
        key={order.id}
        onClick={() => onOrderClick(order)}
        className={`group ${getCardGradientClass(order.status)} border rounded-lg shadow-sm overflow-hidden cursor-pointer card-interactive p-4`}
        style={getCardGlowStyle(order.status)}
      >
        <div className="flex items-center gap-4">
          {/* Order Image - Square on left */}
          <div
            className={`relative w-32 h-32 flex-shrink-0 bg-muted rounded-lg overflow-hidden ${order.image ? "img-glow-card" : ""}`}
          >
            {order.image ? (
              <img
                src={order.image}
                alt={order.name}
                className="w-full h-full object-cover rounded-md"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-nav-accent-dim text-sm">
                No image
              </div>
            )}
          </div>

          {/* Order Details - Middle section */}
          <div className="flex-1 min-w-0 space-y-2">
            <h3 className="font-semibold text-lg text-foreground">
              {order.name}
            </h3>

            {/* Creator/Business Info */}
            {displayName && (
              <div className="flex items-center gap-2">
                {displayImage && (
                  <img
                    src={displayImage}
                    alt={displayName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                )}
                <span className="text-sm font-medium text-foreground">
                  {displayName}
                </span>
                {order.creatorRating != null && (
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium">
                      {order.creatorRating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {order.creatorLocation && (
              <p className="text-sm text-nav-accent-dim">
                {order.creatorLocation}
              </p>
            )}

            {/* Service Type */}
            <div className="flex items-center gap-2 text-sm text-nav-accent-dim">
              <Instagram className="w-4 h-4" />
              <span>
                {order.items?.length || 1} {order.serviceType}
              </span>
            </div>
          </div>

          {/* Price and Status - Right section */}
          <div className="flex flex-col items-end gap-3 flex-shrink-0">
            <Badge
              variant="outline"
              className={getStatusBadgeClass(order.status)}
            >
              {getStatusLabel(order.status)}
            </Badge>

            <div className="text-right">
              <p className="font-bold text-2xl text-foreground">
                {order.price != null ? order.price.toFixed(0) : "0"}
                {order.currency || "€"}
              </p>
              {dueDateText && (
                <p className="text-xs text-nav-accent-dim mt-1">
                  due in {dueDateText}
                </p>
              )}
            </div>

            {/* Edit/Delete buttons for published orders (business view) */}
            {showEditDelete && order.status === "PUBLISHED" && (
              <div className="flex gap-2">
                {onEdit && (
                  <CustomButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(order.id);
                    }}
                    size="sm"
                    variant="outline"
                    className="min-w-[80px]"
                  >
                    Edit
                  </CustomButton>
                )}
                {onDelete && (
                  <CustomButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(order.id);
                    }}
                    size="sm"
                    variant="destructive"
                    className="min-w-[80px]"
                  >
                    Delete
                  </CustomButton>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Gallery view renderer (original card layout)
  const renderOrderCard = (order: Order) => {
    const displayName =
      viewMode === "creator" ? order.businessName : order.creatorName;
    const dueDateText = order.dueDate
      ? `due in ${new Date(order.dueDate).toLocaleDateString("de-DE")}`
      : "";

    return (
      <div
        key={order.id}
        onClick={() => onOrderClick(order)}
        className={`group ${getCardGradientClass(order.status)} border rounded-lg shadow-sm overflow-hidden cursor-pointer card-interactive`}
        style={getCardGlowStyle(order.status)}
      >
        {/* Order Image */}
        <div
          className={`relative h-32 w-full bg-muted flex items-center justify-center ${order.image ? "img-glow-card" : ""}`}
        >
          {order.image ? (
            <img
              src={order.image}
              alt={order.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-nav-accent-dim text-sm">No image</div>
          )}
        </div>

        {/* Order Details */}
        <div className="p-4 space-y-3">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-semibold text-base line-clamp-1">
              {order.name}
            </h3>
            <Badge
              variant="outline"
              className={getStatusBadgeClass(order.status)}
            >
              {getStatusLabel(order.status)}
            </Badge>
          </div>

          {displayName && (
            <div className="flex items-center gap-1 text-sm text-nav-accent-dim">
              <span>{displayName}</span>
              {order.creatorRating != null && (
                <>
                  <span className="text-amber-500">★</span>
                  <span>{order.creatorRating.toFixed(1)}</span>
                </>
              )}
            </div>
          )}

          <p className="text-xs text-nav-accent-dim">
            {order.items?.length || 1} {order.serviceType}
          </p>

          <div className="flex justify-between items-end pt-2">
            <div className="space-y-0.5">
              <p className="font-semibold text-lg">
                {order.price != null ? order.price.toFixed(0) : "0"}
                {order.currency || "€"}
              </p>
              {dueDateText && (
                <p className="text-xs text-nav-accent-dim">{dueDateText}</p>
              )}
            </div>

            {/* Show Edit/Delete buttons for published orders (business view) */}
            {showEditDelete && order.status === "PUBLISHED" ? (
              <div className="flex gap-2">
                {onEdit && (
                  <CustomButton
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(order.id);
                    }}
                  >
                    Edit
                  </CustomButton>
                )}
                {onDelete && (
                  <CustomButton
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(order.id);
                    }}
                  >
                    Delete
                  </CustomButton>
                )}
              </div>
            ) : (
              <CustomButton
                size="sm"
                variant={
                  order.status === "PENDING" || order.status === "OPEN"
                    ? "primary"
                    : "outline"
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onOrderClick(order);
                }}
              >
                {getButtonText(order.status)}
              </CustomButton>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div
        className={`flex items-center justify-center min-h-[400px] ${className}`}
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Header with View Mode Toggle */}
      <div className="p-6 border-b border-accent-dim flex items-center justify-between">
        <div>
          {customTitle || <h2 className="text-2xl font-semibold">Orders</h2>}
        </div>
        <ViewModeToggle
          currentMode={displayMode}
          onModeChange={setDisplayMode}
        />
      </div>

      {/* Orders Grid/List */}
      <div className="flex-1 overflow-y-auto p-6">
        {orders.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-nav-accent-dim">
              <p className="text-lg font-medium mb-2">No orders found</p>
              <p className="text-sm">
                Orders matching your filters will appear here
              </p>
            </div>
          </div>
        ) : displayMode === "list" ? (
          <div className="space-y-4">{orders.map(renderOrderListItem)}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(renderOrderCard)}
          </div>
        )}
      </div>
    </div>
  );
};

export type { Order };
