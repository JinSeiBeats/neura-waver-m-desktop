"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { TextArea } from "../atoms/TextArea";
import { cn } from "../../lib/utils";

export interface OrderReviewFormProps {
  orderId: string;
  creatorId: string;
  creatorName: string;
  onSubmit: (data: { rating: number; content: string }) => Promise<void>;
  onCancel?: () => void;
  className?: string;
  existingReview?: {
    rating: number;
    content: string;
  };
}

export const OrderReviewForm: React.FC<OrderReviewFormProps> = ({
  orderId,
  creatorId,
  creatorName,
  onSubmit,
  onCancel,
  className,
  existingReview,
}) => {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [content, setContent] = useState(existingReview?.content || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError("Bitte wähle eine Bewertung aus");
      return;
    }

    if (!content.trim()) {
      setError("Bitte schreibe eine Bewertung");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({ rating, content: content.trim() });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Fehler beim Absenden der Bewertung",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || rating;

  return (
    <div
      className={cn("bg-card rounded-lg border p-6 space-y-6", className)}
      style={{ borderColor: "var(--color-primary)" }}
    >
      {existingReview ? (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            Deine Bewertung
          </h3>
          <p className="text-sm text-nav-accent-dim">
            Du hast diesen Auftrag bereits bewertet
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            Bewerte {creatorName}
          </h3>
          <p className="text-sm text-nav-accent-dim">
            Wie war deine Erfahrung mit diesem Auftrag?
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Star Rating */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Bewertung {existingReview ? "" : "*"}
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={!!existingReview}
                onClick={() => !existingReview && setRating(star)}
                onMouseEnter={() => !existingReview && setHoveredRating(star)}
                onMouseLeave={() => !existingReview && setHoveredRating(0)}
                className={cn(
                  "transition-all",
                  existingReview
                    ? "cursor-default"
                    : "cursor-pointer hover:scale-110",
                )}
              >
                <Star
                  className={cn(
                    "w-8 h-8 transition-colors",
                    star <= displayRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-nav-accent-dim",
                  )}
                />
              </button>
            ))}
            {displayRating > 0 && (
              <span className="ml-2 text-sm text-nav-accent-dim">
                {displayRating} von 5 Sternen
              </span>
            )}
          </div>
        </div>

        {/* Review Content */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Deine Bewertung {existingReview ? "" : "*"}
          </label>
          <TextArea
            value={content}
            onChange={(e) => !existingReview && setContent(e.target.value)}
            placeholder="Teile deine Erfahrung mit diesem Creator..."
            disabled={!!existingReview}
            rows={5}
            className="w-full resize-none"
          />
          <p className="text-xs text-nav-accent-dim">
            Minimum 10 Zeichen ({content.length}/500)
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        {!existingReview && (
          <div className="flex items-center justify-end gap-3">
            {onCancel && (
              <CustomButton
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Abbrechen
              </CustomButton>
            )}
            <CustomButton
              type="submit"
              disabled={isSubmitting || rating === 0 || !content.trim()}
            >
              {isSubmitting ? "Wird gesendet..." : "Bewertung absenden"}
            </CustomButton>
          </div>
        )}
      </form>

      {/* Display Only Message for Existing Review */}
      {existingReview && (
        <div className="p-3 rounded-lg bg-muted border border-accent-dim">
          <p className="text-sm text-nav-accent-dim">
            Bewertungen können nach dem Absenden nicht mehr bearbeitet werden.
          </p>
        </div>
      )}
    </div>
  );
};
