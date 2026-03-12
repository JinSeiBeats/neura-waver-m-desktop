"use client";

import { CheckCircle, Clock, AlertCircle } from "lucide-react";

export type StripeConnectStatus =
  | "NOT_STARTED"
  | "PENDING"
  | "ENABLED"
  | "DISABLED";

interface StripeConnectBannerProps {
  status: StripeConnectStatus;
  pendingOrdersCount?: number;
  onConnect: () => void;
  className?: string;
}

/**
 * Banner component prompting creators to connect their Stripe account
 * Shows contextual messaging based on connection status and pending orders
 * Auto-dismisses when status is ENABLED
 */
export function StripeConnectBanner({
  status,
  pendingOrdersCount = 0,
  onConnect,
  className = "",
}: StripeConnectBannerProps) {
  // Don't show if already connected
  if (status === "ENABLED") {
    return null;
  }

  const getContent = () => {
    switch (status) {
      case "PENDING":
        return {
          icon: (
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
          ),
          title: "Stripe account verification in progress",
          description:
            "Your account is being reviewed. This usually takes 1-2 business days.",
          actionText: "Check Status",
          bgColor:
            "bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800",
          actionColor: "bg-blue-600 hover:bg-blue-700 text-white",
        };

      case "DISABLED":
        return {
          icon: (
            <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-destructive" />
          ),
          title: "Stripe account needs attention",
          description:
            "There was an issue with your Stripe account. Please reconnect to continue receiving payments.",
          actionText: "Reconnect Stripe",
          bgColor: "bg-destructive/10 border-destructive/30",
          actionColor:
            "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
        };

      default: // NOT_STARTED
        if (pendingOrdersCount > 0) {
          return {
            icon: <span className="text-xl sm:text-2xl">⚡</span>,
            title: `You have ${pendingOrdersCount} pending ${pendingOrdersCount === 1 ? "order" : "orders"}!`,
            description:
              "Connect Stripe now to get paid automatically when you deliver.",
            actionText: "Connect Now",
            bgColor: "bg-accent/50 border-accent",
            actionColor: "bg-primary hover:bg-primary/90 text-white",
          };
        }

        return {
          icon: <span className="text-xl sm:text-2xl">💰</span>,
          title: "Get ready to receive payments",
          description:
            "Connect Stripe to receive automatic payouts when you complete orders. Quick & secure setup.",
          actionText: "Connect Stripe",
          bgColor: "bg-secondary/50 border-secondary",
          actionColor: "bg-primary hover:bg-primary/90 text-white",
        };
    }
  };

  const content = getContent();

  return (
    <div
      className={`relative ${content.bgColor} border rounded-xl shadow-sm mb-4 ${className}`}
    >
      <div className="px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          {/* Icon - hidden on mobile, shown on desktop */}
          <div className="hidden sm:flex flex-shrink-0">{content.icon}</div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 sm:gap-0 sm:block">
              {/* Icon for mobile */}
              <div className="flex-shrink-0 sm:hidden">{content.icon}</div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-0.5 sm:mb-1">
                  {content.title}
                </h3>
                <p className="text-xs sm:text-sm text-nav-accent-dim leading-snug">
                  {content.description}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 sm:flex-shrink-0">
            <button
              onClick={onConnect}
              className={`${content.actionColor} text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 whitespace-nowrap`}
            >
              {content.actionText}
            </button>
          </div>
        </div>

        {/* Additional info for pending status */}
        {status === "PENDING" && (
          <div className="mt-3 pt-3 border-t border-accent-dim">
            <p className="text-xs text-nav-accent-dim">
              You'll receive an email from Stripe once your account is verified.
              In the meantime, you can continue managing your orders.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Compact version for mobile or sidebar placement
 */
export function StripeConnectBannerCompact({
  status,
  onConnect,
  className = "",
}: Omit<StripeConnectBannerProps, "pendingOrdersCount" | "onDismiss">) {
  if (status === "ENABLED") {
    return (
      <div
        className={`bg-accent/30 border border-accent rounded-lg p-3 ${className}`}
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-sm text-foreground font-medium">
            Stripe Connected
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
          Connect Stripe to get paid
        </span>
        <button
          onClick={onConnect}
          className="bg-primary hover:bg-primary/90 text-white px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap"
        >
          Connect
        </button>
      </div>
    </div>
  );
}
