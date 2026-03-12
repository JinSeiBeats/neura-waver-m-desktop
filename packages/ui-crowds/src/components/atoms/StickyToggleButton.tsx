"use client";

import React from "react";
import { Pin, PinOff } from "lucide-react";
import { cn } from "../../lib/utils";

export interface StickyToggleButtonProps {
  /** Whether the sidebar is currently sticky */
  isSticky: boolean;
  /** Callback when the sticky state changes */
  onToggle: () => void;
  /** Additional className */
  className?: string;
  /** Aria label for accessibility */
  ariaLabel?: string;
}

/**
 * A small toggle button for pinning/unpinning sidebars to make them sticky.
 * Displays a pin icon when not sticky, and a pin-off icon when sticky.
 */
export const StickyToggleButton: React.FC<StickyToggleButtonProps> = ({
  isSticky,
  onToggle,
  className,
  ariaLabel = isSticky ? "Unpin sidebar" : "Pin sidebar to header",
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "p-1.5 rounded-md transition-all duration-200",
        "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
        "text-nav-accent-dim hover:text-primary",
        isSticky && "bg-primary/10 text-primary",
        className,
      )}
      aria-label={ariaLabel}
      aria-pressed={isSticky}
      title={isSticky ? "Unpin sidebar" : "Pin sidebar to header"}
    >
      {isSticky ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
    </button>
  );
};

export default StickyToggleButton;
