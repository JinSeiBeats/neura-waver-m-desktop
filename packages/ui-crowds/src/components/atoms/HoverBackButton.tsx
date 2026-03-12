import React, { useState, useRef, useCallback } from "react";
import { cn } from "../../lib/utils";

export interface HoverBackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
  /** Delay in ms before hiding after mouse leaves (default: 800) */
  hideDelay?: number;
  /** Whether the button is currently visible (controlled externally) */
  isVisible?: boolean;
  /** Callback when visibility changes */
  onVisibilityChange?: (visible: boolean) => void;
  /** Content to render below the back button (sidebar content - NOT part of hover zone) */
  children?: React.ReactNode;
  /** Height of the hover trigger zone in pixels (default: 48) */
  triggerZoneHeight?: number;
}

/**
 * Atom: HoverBackButton
 * A back button that appears on hover with smooth slide-down animation.
 *
 * IMPORTANT: The hover trigger zone is ONLY a small area at the top (under the logo),
 * NOT the entire sidebar. This provides a more precise and intentional interaction.
 *
 * Animation: Pure movement - NO opacity changes.
 * - Button slides DOWN from behind navbar when appearing
 * - Button slides UP behind navbar when disappearing
 * - Children content (sidebar) is positioned below but NOT part of hover zone
 */
export const HoverBackButton: React.FC<HoverBackButtonProps> = ({
  onClick,
  label = "Back",
  className,
  hideDelay = 800,
  isVisible: controlledVisible,
  onVisibilityChange,
  children,
  triggerZoneHeight = 48,
}) => {
  const [internalVisible, setInternalVisible] = useState(false);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Support both controlled and uncontrolled modes
  const isVisible =
    controlledVisible !== undefined ? controlledVisible : internalVisible;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const setVisible = useCallback(
    (visible: boolean) => {
      if (controlledVisible === undefined) {
        setInternalVisible(visible);
      }
      onVisibilityChange?.(visible);
    },
    [controlledVisible, onVisibilityChange],
  );

  const handleMouseEnter = useCallback(() => {
    clearHideTimer();
    setVisible(true);
  }, [clearHideTimer, setVisible]);

  const handleMouseLeave = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, hideDelay);
  }, [clearHideTimer, hideDelay, setVisible]);

  // Cleanup timer on unmount
  React.useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  // Height of the back button area
  const buttonHeight = 48; // px

  return (
    <div className={cn("hidden md:block relative", className)}>
      {/* Hover trigger zone - small area at top only (under logo) */}
      {/* When button is visible, disable pointer events so button can be clicked */}
      <div
        className="absolute top-0 left-0 right-0 z-10 cursor-pointer"
        style={{
          height: `${triggerZoneHeight}px`,
          pointerEvents: isVisible ? "none" : "auto",
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      {/* Back button container - uses negative margin when hidden, 0 when visible */}
      <div
        className="overflow-hidden transition-all duration-500 ease-out"
        style={{
          marginTop: isVisible ? "0px" : `-${buttonHeight}px`,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Back button - slides down from behind navbar */}
        <div
          className="h-12 flex items-center transition-transform duration-500 ease-out"
          style={{
            transform: isVisible ? "translateY(0)" : `translateY(-100%)`,
          }}
        >
          <button
            onClick={onClick}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg",
              "bg-card shadow-sm border",
              "text-nav-accent-dim hover:bg-accent hover:text-foreground",
              "transition-colors duration-200 font-medium text-sm",
            )}
            style={{ borderColor: "var(--color-primary)" }}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            {label}
          </button>
        </div>
      </div>

      {/* Children content (sidebar) - NOT part of hover zone */}
      {children}
    </div>
  );
};
