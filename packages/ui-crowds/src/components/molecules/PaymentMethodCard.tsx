import React from "react";
import { cn } from "../../lib/utils";
import { CustomButton } from "../atoms/CustomButton";
import { Badge } from "../atoms/Badge";
import { CreditCard, Trash2, Check } from "lucide-react";

export interface PaymentMethodCardProps {
  /** Payment method ID */
  id: string;
  /** Card type */
  type: "card" | "sepa_debit" | "paypal";
  /** Card brand (visa, mastercard, amex, etc.) */
  brand: string;
  /** Last 4 digits */
  last4: string;
  /** Expiry month (1-12) */
  expiryMonth?: number;
  /** Expiry year */
  expiryYear?: number;
  /** Is this the default payment method */
  isDefault: boolean;
  /** Callback when Set Default is clicked */
  onSetDefault?: () => void;
  /** Callback when Remove is clicked */
  onRemove?: () => void;
  /** Optional className */
  className?: string;
}

const brandConfig: Record<string, { name: string; color: string }> = {
  visa: { name: "Visa", color: "from-blue-600 to-blue-700" },
  mastercard: { name: "Mastercard", color: "from-red-600 to-orange-600" },
  amex: { name: "American Express", color: "from-blue-500 to-cyan-500" },
  discover: { name: "Discover", color: "from-orange-500 to-orange-600" },
  diners: { name: "Diners Club", color: "from-blue-400 to-blue-600" },
  jcb: { name: "JCB", color: "from-green-500 to-emerald-600" },
  unionpay: { name: "UnionPay", color: "from-red-500 to-red-600" },
};

/**
 * PaymentMethodCard - Display payment method with actions
 *
 * Shows payment method details and allows setting as default or removing
 *
 * @example
 * ```tsx
 * <PaymentMethodCard
 *   id="pm_123"
 *   type="card"
 *   brand="visa"
 *   last4="4242"
 *   expiryMonth={12}
 *   expiryYear={2025}
 *   isDefault={true}
 *   onSetDefault={() => {}}
 *   onRemove={() => {}}
 * />
 * ```
 */
export const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({
  id,
  type,
  brand,
  last4,
  expiryMonth,
  expiryYear,
  isDefault,
  onSetDefault,
  onRemove,
  className,
}) => {
  const brandInfo = brandConfig[brand.toLowerCase()] || {
    name: brand.charAt(0).toUpperCase() + brand.slice(1),
    color: "from-muted-foreground to-muted-foreground/80",
  };

  const isExpired =
    expiryMonth && expiryYear
      ? new Date() > new Date(expiryYear, expiryMonth - 1)
      : false;

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-6 transition-all duration-300 ease-out hover:shadow-md hover:scale-[1.01]",
        isExpired && "border-destructive/50 bg-destructive/5",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        {/* Card Icon */}
        <div
          className={cn(
            "flex items-center justify-center h-12 w-16 rounded-lg bg-gradient-to-br shrink-0",
            brandInfo.color,
          )}
        >
          <CreditCard className="h-6 w-6 text-white" />
        </div>

        {/* Card Details */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-sm">{brandInfo.name}</h3>
                <span className="text-sm text-nav-accent-dim">
                  •••• {last4}
                </span>
                {isDefault && (
                  <Badge
                    variant="secondary"
                    className="text-xs flex items-center gap-1"
                  >
                    <Check className="h-3 w-3" />
                    Default
                  </Badge>
                )}
                {isExpired && (
                  <Badge variant="destructive" className="text-xs">
                    Expired
                  </Badge>
                )}
              </div>
              {expiryMonth && expiryYear && (
                <p className="text-xs text-nav-accent-dim">
                  Expires {expiryMonth.toString().padStart(2, "0")}/{expiryYear}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="shrink-0 flex items-center gap-2">
              {!isDefault && (
                <CustomButton
                  variant="outline"
                  size="sm"
                  onClick={onSetDefault}
                >
                  Set Default
                </CustomButton>
              )}
              <CustomButton
                variant="ghost"
                size="sm"
                onClick={onRemove}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </CustomButton>
            </div>
          </div>

          {/* Warning for expired cards */}
          {isExpired && (
            <div className="text-xs text-destructive">
              This payment method has expired. Please update or remove it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
