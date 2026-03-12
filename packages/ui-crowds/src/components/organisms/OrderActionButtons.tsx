"use client";

import React from "react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface OrderActionButtonsProps {
  onAccept: () => Promise<void>;
  onReject: () => Promise<void>;
  onCounterOffer: () => Promise<void>;
  isLoading?: boolean;
  className?: string;
  viewMode?: "business" | "creator";
  orderStatus?: string;
}

/**
 * OrderActionButtons - Separate component for order action buttons
 * Displays accept/reject/counter-offer buttons for pending orders
 * Only visible when orderStatus is PENDING and user is creator
 */
export const OrderActionButtons: React.FC<OrderActionButtonsProps> = ({
  onAccept,
  onReject,
  onCounterOffer,
  isLoading = false,
  className,
  viewMode = "creator",
  orderStatus = "PENDING",
}) => {
  // Only show for creators viewing pending orders
  if (viewMode !== "creator" || orderStatus !== "PENDING") {
    return null;
  }

  return (
    <div
      className={cn("bg-card rounded-lg border p-6", className)}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Order Response</h3>
          <p className="text-sm text-nav-accent-dim">
            Review the offer and choose your response
          </p>
        </div>

        <div className="flex items-center gap-3">
          <CustomButton
            type="button"
            variant="outline"
            onClick={onReject}
            disabled={isLoading}
            className="flex-1 border-2 border-destructive text-destructive hover:bg-destructive/10"
          >
            Ablehnen
          </CustomButton>
          <CustomButton
            type="button"
            variant="outline"
            onClick={onCounterOffer}
            disabled={isLoading}
            className="flex-1 border-2 border-primary text-primary hover:bg-primary/10"
          >
            Gegenangebot
          </CustomButton>
          <CustomButton
            type="button"
            onClick={onAccept}
            disabled={isLoading}
            className="flex-1 bg-primary text-white hover:bg-primary/90"
          >
            Annehmen
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
