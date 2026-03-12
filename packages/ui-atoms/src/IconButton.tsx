import React from "react";
import { cn } from "./utils";

/**
 * Props for IconButton
 * @param icon - Icon element to render
 * @param onClick - Click handler
 * @param ariaLabel - Accessible label for screen readers
 * @param style - Custom style
 * @param className - Custom class
 * @param disableFocusRing - Disable focus ring
 * @param isSelected - Whether the icon is in selected/active state
 */
export interface IconButtonProps {
  icon: React.ReactElement;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
  style?: React.CSSProperties;
  className?: string;
  disableFocusRing?: boolean;
  isSelected?: boolean;
}

/**
 * Atom: IconButton
 * A minimal, accessible button for icons, with hover/focus effect and customizable style.
 */
export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  ariaLabel = "Icon button",
  style = {},
  className = "",
  disableFocusRing = false,
  isSelected = false,
}) => {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center rounded-full",
        "transition-all duration-200 ease-out",
        "hover:scale-110 active:scale-95",
        isSelected
          ? "text-nav-accent"
          : "text-nav-accent/65 hover:text-nav-accent",
        disableFocusRing
          ? "focus:outline-none"
          : "focus:outline-none focus:ring-2 focus:ring-nav-accent",
        className,
      )}
      style={{ width: 32, height: 32, ...style }}
    >
      {icon}
    </button>
  );
};
