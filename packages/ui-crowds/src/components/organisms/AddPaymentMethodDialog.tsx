"use client";

import { useState, useEffect } from "react";
import { loadStripe, StripeCardElement } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { X, CreditCard, Loader2 } from "lucide-react";

interface AddPaymentMethodDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  stripePublishableKey: string;
  clientSecret: string;
}

const stripePromise = (publishableKey: string) => loadStripe(publishableKey);

/**
 * Secure payment method collection form using Stripe Elements
 * Card data NEVER touches your servers - goes directly to Stripe
 */
function PaymentMethodForm({
  clientSecret,
  onSuccess,
  onClose,
}: {
  clientSecret: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const cardElement = elements.getElement(
        CardElement,
      ) as StripeCardElement | null;

      if (!cardElement) {
        throw new Error("Card element not found");
      }

      // Confirm card setup - card data goes DIRECTLY to Stripe
      const { error: setupError } = await stripe.confirmCardSetup(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        },
      );

      if (setupError) {
        setError(setupError.message || "Failed to save payment method");
        setLoading(false);
        return;
      }

      // Success! Card is now saved in Stripe's secure vault
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Stripe Card Element (Secure iframe) */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Card Information
        </label>
        <div className="border border-input rounded-lg p-3 bg-background">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "hsl(var(--foreground))",
                  "::placeholder": {
                    color: "hsl(var(--muted-foreground))",
                  },
                },
                invalid: {
                  color: "hsl(var(--destructive))",
                },
              },
            }}
          />
        </div>
        <p className="text-xs text-nav-accent-dim mt-2">
          🔒 Your card details are encrypted and securely stored by Stripe. We
          never see or store your card number.
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="flex-1 px-4 py-2 border border-input rounded-lg text-sm font-medium text-nav-accent-dim hover:bg-accent transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || loading}
          className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              Add Card
            </>
          )}
        </button>
      </div>
    </form>
  );
}

/**
 * Modal dialog for adding payment methods
 * Uses Stripe Elements for PCI-compliant card collection
 */
export function AddPaymentMethodDialog({
  isOpen,
  onClose,
  onSuccess,
  stripePublishableKey,
  clientSecret,
}: AddPaymentMethodDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background border border-border rounded-xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              Add Payment Method
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-nav-accent-dim hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <Elements stripe={stripePromise(stripePublishableKey)}>
            <PaymentMethodForm
              clientSecret={clientSecret}
              onSuccess={onSuccess}
              onClose={onClose}
            />
          </Elements>
        </div>
      </div>
    </div>
  );
}
