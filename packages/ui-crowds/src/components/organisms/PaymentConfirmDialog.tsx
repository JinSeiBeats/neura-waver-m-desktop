"use client";

import React from "react";
import { X, CreditCard, AlertCircle, Loader2 } from "lucide-react";

interface PaymentConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  creatorAmount: number;
  platformFeePercent: number;
  currency?: string;
  isProcessing?: boolean;
}

export const PaymentConfirmDialog: React.FC<PaymentConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  creatorAmount,
  platformFeePercent = 10,
  currency = "EUR",
  isProcessing = false,
}) => {
  if (!isOpen) return null;

  const platformFee = Math.round(creatorAmount * (platformFeePercent / 100));
  const totalCharge = creatorAmount + platformFee;

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md bg-card rounded-lg shadow-xl border border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">
              Confirm Payment
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="text-nav-accent-dim hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Payment Breakdown */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-nav-accent-dim">Order Amount</span>
              <span className="font-medium text-foreground">
                {formatAmount(creatorAmount)}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-nav-accent-dim">
                Platform Fee ({platformFeePercent}%)
              </span>
              <span className="font-medium text-foreground">
                {formatAmount(platformFee)}
              </span>
            </div>

            <div className="h-px bg-border" />

            <div className="flex justify-between items-center">
              <span className="text-base font-semibold text-foreground">
                Total Charge
              </span>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatAmount(totalCharge)}
              </span>
            </div>
          </div>

          {/* Info Banner */}
          <div className="flex gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-sm text-blue-900 dark:text-blue-100">
              <p className="font-medium mb-1">Payment will be held in escrow</p>
              <p className="text-blue-700 dark:text-blue-300">
                The payment will be captured now and held securely. It will be
                transferred to the creator once you mark the order as complete.
              </p>
            </div>
          </div>

          {/* Processing State */}
          {isProcessing && (
            <div className="flex items-center justify-center gap-2 p-4 bg-muted rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-sm text-nav-accent-dim">
                Processing payment...
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-border">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 border border-input rounded-lg text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Confirm Payment
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
