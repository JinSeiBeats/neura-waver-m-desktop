"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
import { Badge } from "../atoms/Badge";
import { OrderReviewForm } from "./OrderReviewForm";
import { cn } from "../../lib/utils";

export interface CompletedOrder {
  id: string;
  name: string;
  image?: string | null;
  status: "COMPLETED" | "CANCELLED" | "DISPUTED";
  creatorName?: string;
  creatorId?: string;
  creatorImage?: string | null;
  creatorRating?: number;
  serviceType: string;
  price: number;
  currency?: string;
  completedAt?: string | Date;
  description?: string;
  deliveryDate?: string | Date;
  requirements?: string[];
  hashtags?: string[];
  links?: string[];
  existingReview?: {
    rating: number;
    content: string;
  };
}

export interface CompletedOrderCardProps {
  order: CompletedOrder;
  onReviewSubmit: (
    orderId: string,
    data: { rating: number; content: string },
  ) => Promise<void>;
  className?: string;
}

export const CompletedOrderCard: React.FC<CompletedOrderCardProps> = ({
  order,
  onReviewSubmit,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const getStatusBadgeClass = (status: CompletedOrder["status"]) => {
    switch (status) {
      case "COMPLETED":
        return "status-success";
      case "CANCELLED":
        return "status-error";
      case "DISPUTED":
        return "status-warning";
    }
  };

  const getStatusLabel = (status: CompletedOrder["status"]) => {
    switch (status) {
      case "COMPLETED":
        return "Abgeschlossen";
      case "CANCELLED":
        return "Abgebrochen";
      case "DISPUTED":
        return "Umstritten";
    }
  };

  const formatDate = (date?: string | Date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleReviewSubmit = async (data: {
    rating: number;
    content: string;
  }) => {
    await onReviewSubmit(order.id, data);
    setShowReviewForm(false);
  };

  return (
    <div
      className={cn(
        "bg-card border rounded-lg shadow-sm overflow-hidden transition-all duration-300 ease-out hover:shadow-md",
        className,
      )}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {/* Collapsed Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/50 transition-colors"
      >
        {/* Order Image */}
        <div className="relative w-20 h-20 flex-shrink-0 bg-muted rounded-lg overflow-hidden">
          {order.image ? (
            <img
              src={order.image}
              alt={order.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-nav-accent-dim text-xs">
              No image
            </div>
          )}
        </div>

        {/* Order Info */}
        <div className="flex-1 min-w-0 space-y-1">
          <h3 className="font-semibold text-base text-nav-accent-dim truncate">
            {order.name}
          </h3>

          {order.creatorName && (
            <div className="flex items-center gap-2">
              {order.creatorImage && (
                <img
                  src={order.creatorImage}
                  alt={order.creatorName}
                  className="w-5 h-5 rounded-full object-cover"
                />
              )}
              <span className="text-sm font-medium text-nav-accent-dim">
                {order.creatorName}
              </span>
              {order.creatorRating != null && (
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span className="font-medium">
                    {order.creatorRating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-nav-accent-dim">
            {order.serviceType} • Abgeschlossen am{" "}
            {formatDate(order.completedAt)}
          </p>
        </div>

        {/* Status and Price */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <Badge
            variant="outline"
            className={getStatusBadgeClass(order.status)}
          >
            {getStatusLabel(order.status)}
          </Badge>

          <p className="font-bold text-lg text-nav-accent-dim">
            {order.price.toFixed(0)}
            {order.currency || "€"}
          </p>

          {order.existingReview && (
            <div className="flex items-center gap-1 text-xs text-nav-accent-dim">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>Bewertet</span>
            </div>
          )}
        </div>

        {/* Expand Icon */}
        <div className="flex-shrink-0">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-nav-accent-dim" />
          ) : (
            <ChevronDown className="w-5 h-5 text-nav-accent-dim" />
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-accent-dim p-6 space-y-6 bg-muted/20">
          {/* Order Details */}
          <div className="space-y-4">
            {order.description && (
              <div>
                <h4 className="text-sm font-semibold text-secondary-accent mb-2">
                  Beschreibung
                </h4>
                <p className="text-sm text-nav-accent-dim whitespace-pre-wrap">
                  {order.description}
                </p>
              </div>
            )}

            {order.requirements && order.requirements.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-secondary-accent mb-2">
                  Anforderungen
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  {order.requirements.map((req, idx) => (
                    <li key={idx} className="text-sm text-nav-accent-dim">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {order.hashtags && order.hashtags.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-secondary-accent mb-2">
                  Hashtags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {order.hashtags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-primary/10 text-primary rounded-md text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {order.links && order.links.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-secondary-accent mb-2">
                  Links
                </h4>
                <div className="space-y-1">
                  {order.links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline block"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {order.deliveryDate && (
              <div>
                <h4 className="text-sm font-semibold text-secondary-accent mb-2">
                  Liefertermin
                </h4>
                <p className="text-sm text-nav-accent-dim">
                  {formatDate(order.deliveryDate)}
                </p>
              </div>
            )}
          </div>

          {/* Review Section - Only for COMPLETED orders */}
          {order.status === "COMPLETED" &&
            order.creatorId &&
            order.creatorName && (
              <div className="pt-4 border-t border-accent-dim">
                {order.existingReview ? (
                  <OrderReviewForm
                    orderId={order.id}
                    creatorId={order.creatorId}
                    creatorName={order.creatorName}
                    onSubmit={handleReviewSubmit}
                    existingReview={order.existingReview}
                  />
                ) : showReviewForm ? (
                  <OrderReviewForm
                    orderId={order.id}
                    creatorId={order.creatorId}
                    creatorName={order.creatorName}
                    onSubmit={handleReviewSubmit}
                    onCancel={() => setShowReviewForm(false)}
                  />
                ) : (
                  <div className="flex items-center justify-between p-4 bg-card rounded-lg border border-accent-dim">
                    <div>
                      <h4 className="text-sm font-semibold text-secondary-accent">
                        Bewerte deine Erfahrung
                      </h4>
                      <p className="text-xs text-nav-accent-dim mt-1">
                        Teile deine Meinung über die Zusammenarbeit mit{" "}
                        {order.creatorName}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowReviewForm(true)}
                      className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] text-sm font-medium"
                    >
                      Bewertung schreiben
                    </button>
                  </div>
                )}
              </div>
            )}
        </div>
      )}
    </div>
  );
};
