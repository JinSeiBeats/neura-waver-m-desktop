"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, SkipForward } from "lucide-react";

interface SpotlightOverlayProps {
  /** CSS selector for the element to highlight */
  targetSelector: string;
  /** Tooltip content */
  children: React.ReactNode;
  /** Tooltip position relative to target */
  position?: "top" | "bottom" | "left" | "right";
  /** Current step number (1-based for display) */
  step: number;
  /** Total number of steps */
  totalSteps: number;
  /** Translations */
  translations: {
    next: string;
    previous: string;
    skip: string;
    stepOf: string; // e.g. "Step {step} of {total}"
  };
  /** Callbacks */
  onNext?: () => void;
  onPrevious?: () => void;
  onDismiss?: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function SpotlightOverlay({
  targetSelector,
  children,
  position = "bottom",
  step,
  totalSteps,
  translations,
  onNext,
  onPrevious,
  onDismiss,
}: SpotlightOverlayProps) {
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Find and measure target element
  const updateTargetRect = useCallback(() => {
    const target = document.querySelector(targetSelector);
    if (!target) return;

    const rect = target.getBoundingClientRect();
    setTargetRect({
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height,
    });
  }, [targetSelector]);

  useEffect(() => {
    updateTargetRect();
    window.addEventListener("resize", updateTargetRect);
    window.addEventListener("scroll", updateTargetRect);
    return () => {
      window.removeEventListener("resize", updateTargetRect);
      window.removeEventListener("scroll", updateTargetRect);
    };
  }, [updateTargetRect]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          onDismiss?.();
          break;
        case "ArrowRight":
          e.preventDefault();
          onNext?.();
          break;
        case "ArrowLeft":
          e.preventDefault();
          onPrevious?.();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onNext, onPrevious, onDismiss]);

  if (!targetRect) return null;

  const padding = 8;
  const cutout = {
    top: targetRect.top - padding,
    left: targetRect.left - padding,
    width: targetRect.width + padding * 2,
    height: targetRect.height + padding * 2,
  };

  // Calculate tooltip position
  const getTooltipStyle = (): React.CSSProperties => {
    const gap = 12;
    switch (position) {
      case "top":
        return {
          bottom: `calc(100% - ${cutout.top}px + ${gap}px)`,
          left: cutout.left + cutout.width / 2,
          transform: "translateX(-50%)",
        };
      case "bottom":
        return {
          top: cutout.top + cutout.height + gap,
          left: cutout.left + cutout.width / 2,
          transform: "translateX(-50%)",
        };
      case "left":
        return {
          top: cutout.top + cutout.height / 2,
          right: `calc(100% - ${cutout.left}px + ${gap}px)`,
          transform: "translateY(-50%)",
        };
      case "right":
        return {
          top: cutout.top + cutout.height / 2,
          left: cutout.left + cutout.width + gap,
          transform: "translateY(-50%)",
        };
    }
  };

  return (
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal="true">
      {/* Overlay with cutout using box-shadow */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: `0 0 0 9999px rgba(0, 0, 0, 0.6)`,
          top: cutout.top,
          left: cutout.left,
          width: cutout.width,
          height: cutout.height,
          borderRadius: "8px",
          pointerEvents: "none",
        }}
      />

      {/* Click blocker (except cutout area) */}
      <div
        className="absolute inset-0"
        onClick={onDismiss}
        style={{
          clipPath: `polygon(
            0 0, 100% 0, 100% 100%, 0 100%,
            0 ${cutout.top}px,
            ${cutout.left}px ${cutout.top}px,
            ${cutout.left}px ${cutout.top + cutout.height}px,
            ${cutout.left + cutout.width}px ${cutout.top + cutout.height}px,
            ${cutout.left + cutout.width}px ${cutout.top}px,
            0 ${cutout.top}px
          )`,
        }}
      />

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="absolute w-80 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4 flow-scale-in"
        style={getTooltipStyle()}
      >
        {/* Close button */}
        <button
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="pr-6">{children}</div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
          {/* Step indicator */}
          <span className="text-xs text-gray-400">
            {translations.stepOf
              .replace("{step}", String(step))
              .replace("{total}", String(totalSteps))}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onDismiss}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              {translations.skip}
            </button>
            {step > 1 && (
              <button
                onClick={onPrevious}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <ChevronLeft className="w-3 h-3" />
                {translations.previous}
              </button>
            )}
            {step < totalSteps && (
              <button
                onClick={onNext}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-white bg-accent-500 rounded-lg hover:bg-accent-600 transition-colors"
              >
                {translations.next}
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
