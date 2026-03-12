"use client";

import { CreditCard, CheckCircle } from "lucide-react";

interface PaymentMethodBannerProps {
  hasPaymentMethod: boolean;
  onAddPaymentMethod: () => void;
  className?: string;
}

/**
 * Banner component prompting businesses to add a payment method
 * Shows before they can create orders requiring payment
 * Auto-dismisses when payment method is added
 */
export function PaymentMethodBanner({
  hasPaymentMethod,
  onAddPaymentMethod,
  className = "",
}: PaymentMethodBannerProps) {
  // Don't show if payment method exists
  if (hasPaymentMethod) {
    return null;
  }

  return (
    <div
      className={`relative bg-secondary/50 border border-secondary rounded-xl shadow-sm mb-4 ${className}`}
    >
      <div className="px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          {/* Icon - hidden on mobile, shown on desktop */}
          <div className="hidden sm:flex flex-shrink-0">
            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 sm:gap-0 sm:block">
              {/* Icon for mobile */}
              <div className="flex-shrink-0 sm:hidden">
                <CreditCard className="w-5 h-5 text-primary" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-0.5 sm:mb-1">
                  Add a payment method to create orders
                </h3>
                <p className="text-xs sm:text-sm text-nav-accent-dim leading-snug">
                  Set up your payment method now to seamlessly hire creators and
                  manage orders. Quick & secure through Stripe.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 sm:flex-shrink-0">
            <button
              onClick={onAddPaymentMethod}
              className="bg-primary hover:bg-primary/90 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring whitespace-nowrap"
            >
              Add Payment Method
            </button>
          </div>
        </div>

        {/* Additional info */}
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-nav-accent-dim">
            💳 Secured by Stripe • No payment until order is created • Cancel
            anytime
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact version showing payment method status
 */
export function PaymentMethodBannerCompact({
  hasPaymentMethod,
  onAddPaymentMethod,
  className = "",
}: Omit<PaymentMethodBannerProps, "onDismiss">) {
  if (hasPaymentMethod) {
    return (
      <div
        className={`bg-accent/30 border border-accent rounded-lg p-3 ${className}`}
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-sm text-foreground font-medium">
            Payment method added
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-secondary/30 border border-secondary rounded-lg p-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-foreground">
          Add payment to create orders
        </span>
        <button
          onClick={onAddPaymentMethod}
          className="bg-primary hover:bg-primary/90 text-white px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap"
        >
          Add Card
        </button>
      </div>
    </div>
  );
}
