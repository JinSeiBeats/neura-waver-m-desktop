import React from "react";
import { cn } from "../../lib/utils";
import { CustomButton } from "../atoms/CustomButton";
import { Badge } from "../atoms/Badge";
import { ProgressBar } from "../atoms/ProgressBar";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { StripeConnectStatus } from "./StripeConnectBanner";

export interface StripeConnectStatusCardProps {
  /** Current Stripe Connect status */
  status: StripeConnectStatus;
  /** Stripe Connect account ID */
  accountId?: string;
  /** Account completion percentage (for PENDING status) */
  completionPercentage?: number;
  /** Available balance */
  availableBalance?: {
    amount: number;
    currency: string;
  };
  /** Pending balance */
  pendingBalance?: {
    amount: number;
    currency: string;
  };
  /** Next payout information */
  nextPayout?: {
    amount: number;
    currency: string;
    arrivalDate: Date;
  };
  /** Callback to start Stripe onboarding */
  onStartOnboarding?: () => void;
  /** Callback to continue Stripe onboarding */
  onContinueOnboarding?: () => void;
  /** Callback to open Stripe Express Dashboard */
  onOpenDashboard?: () => void;
  /** Optional className */
  className?: string;
}

/**
 * StripeConnectStatusCard - Display Stripe Connect account status for creators
 *
 * Shows connection status, balances, and payout information
 *
 * @example
 * ```tsx
 * <StripeConnectStatusCard
 *   status="ENABLED"
 *   availableBalance={{ amount: 1250.50, currency: 'EUR' }}
 *   nextPayout={{ amount: 1250.50, currency: 'EUR', arrivalDate: new Date() }}
 *   onOpenDashboard={() => window.open('...')}
 * />
 * ```
 */
export const StripeConnectStatusCard: React.FC<
  StripeConnectStatusCardProps
> = ({
  status,
  accountId,
  completionPercentage = 0,
  availableBalance,
  pendingBalance,
  nextPayout,
  onStartOnboarding,
  onContinueOnboarding,
  onOpenDashboard,
  className,
}) => {
  const formatCurrency = (amount: number, currency: string = "EUR") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  // NOT_STARTED - Empty state
  if (status === "NOT_STARTED") {
    return (
      <div
        className={cn(
          "rounded-lg border bg-card p-8 text-center space-y-6",
          className,
        )}
      >
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <TrendingUp className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Set up your payout account</h3>
          <p className="text-sm text-nav-accent-dim max-w-md mx-auto">
            Connect your bank account to receive payments from completed orders.
            We use Stripe to ensure secure, fast payouts directly to your
            account.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <CustomButton onClick={onStartOnboarding} size="lg">
            Get Started
          </CustomButton>
          <p className="text-xs text-nav-accent-dim">
            Powered by{" "}
            <span className="font-semibold text-foreground">Stripe</span>
          </p>
        </div>
      </div>
    );
  }

  // PENDING - Onboarding incomplete
  if (status === "PENDING") {
    return (
      <div
        className={cn(
          "rounded-lg border border-semantic-pending bg-semantic-pending-light p-6 space-y-4",
          className,
        )}
      >
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-semantic-pending/20 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6 text-semantic-pending" />
          </div>

          <div className="flex-1 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">Complete your payout setup</h3>
                <Badge
                  variant="outline"
                  className="border-semantic-pending text-semantic-pending-dark"
                >
                  Pending
                </Badge>
              </div>
              <p className="text-sm text-nav-accent-dim">
                Your Stripe account setup is incomplete. Complete it to receive
                payouts.
              </p>
            </div>

            {completionPercentage > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-nav-accent-dim">Setup Progress</span>
                  <span className="font-semibold">{completionPercentage}%</span>
                </div>
                <ProgressBar
                  percentage={completionPercentage}
                  className="h-2"
                />
              </div>
            )}

            <CustomButton
              onClick={onContinueOnboarding}
              className="w-full sm:w-auto"
            >
              Continue Setup
            </CustomButton>
          </div>
        </div>
      </div>
    );
  }

  // DISABLED - Account restricted
  if (status === "DISABLED") {
    return (
      <div
        className={cn(
          "rounded-lg border border-destructive/50 bg-destructive/5 p-6 space-y-4",
          className,
        )}
      >
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
            <XCircle className="h-6 w-6 text-destructive" />
          </div>

          <div className="flex-1 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-destructive">
                  Payout account restricted
                </h3>
                <Badge variant="destructive">Disabled</Badge>
              </div>
              <p className="text-sm text-nav-accent-dim">
                Your Stripe account requires attention. Please resolve any
                issues to continue receiving payouts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <CustomButton
                onClick={onOpenDashboard}
                variant="destructive"
                className="w-full sm:w-auto"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Resolve Issues
              </CustomButton>
              <CustomButton
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() =>
                  window.open("https://support.stripe.com", "_blank")
                }
              >
                Get Help
              </CustomButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ENABLED - Active payout account
  return (
    <div className={cn("rounded-lg border bg-card space-y-6", className)}>
      {/* Header */}
      <div className="p-6 pb-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-semantic-success/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5 text-semantic-success" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">Payout Account</h3>
              <Badge
                variant="secondary"
                className="bg-semantic-success-light text-semantic-success-dark border-semantic-success"
              >
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Active
              </Badge>
            </div>
            {accountId && (
              <p className="text-xs text-nav-accent-dim mt-1">
                Account ID: {accountId.slice(0, 20)}...
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Balances */}
      <div className="px-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Available Balance */}
        {availableBalance && (
          <div className="rounded-lg bg-accent/50 p-4 space-y-1">
            <p className="text-xs text-nav-accent-dim">Available Balance</p>
            <p className="text-2xl font-bold">
              {formatCurrency(
                availableBalance.amount,
                availableBalance.currency,
              )}
            </p>
          </div>
        )}

        {/* Pending Balance */}
        {pendingBalance && (
          <div className="rounded-lg bg-accent/50 p-4 space-y-1">
            <p className="text-xs text-nav-accent-dim">Pending Balance</p>
            <p className="text-2xl font-bold">
              {formatCurrency(pendingBalance.amount, pendingBalance.currency)}
            </p>
          </div>
        )}
      </div>

      {/* Next Payout */}
      {nextPayout && (
        <div className="px-6">
          <div className="rounded-lg border bg-background p-4 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-nav-accent-dim">Next Payout</p>
              <p className="text-lg font-semibold">
                {formatCurrency(nextPayout.amount, nextPayout.currency)}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-nav-accent-dim">
                <Calendar className="h-3 w-3" />
                <span>Arriving {formatDate(nextPayout.arrivalDate)}</span>
              </div>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-6 pb-6 flex flex-col sm:flex-row gap-2">
        <CustomButton
          variant="outline"
          className="flex-1"
          onClick={onOpenDashboard}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Manage Payout Account
        </CustomButton>
        <CustomButton variant="ghost" onClick={() => {}}>
          <RefreshCw className="h-4 w-4 mr-2" />
          View History
        </CustomButton>
      </div>
    </div>
  );
};
