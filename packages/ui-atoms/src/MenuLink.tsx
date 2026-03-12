import React from "react";
import { cn } from "./utils";

export interface MenuLinkProps {
  children: React.ReactNode;
  isSelected?: boolean;
  isHovered?: boolean;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const MenuLink: React.FC<MenuLinkProps> = ({
  children,
  isSelected = false,
  isHovered = false,
  className,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center gap-2 px-0 py-2 pb-3 cursor-pointer group",
        className,
      )}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <span
        className={cn(
          "text-base leading-none tracking-[-0.01em] text-left transition-colors duration-200 ease-out",
          isSelected
            ? "font-semibold text-nav-accent"
            : isHovered
              ? "font-medium text-nav-accent"
              : "font-medium text-nav-accent/65 hover:text-nav-accent",
        )}
      >
        {children}
      </span>
      {/* Reactive underline - animates on hover and selected */}
      <div
        className={cn(
          "absolute bottom-0 left-0 h-0.5 bg-nav-accent transition-all duration-300 ease-out",
          isSelected
            ? "w-full opacity-100"
            : isHovered
              ? "w-full opacity-70"
              : "w-0 opacity-0",
        )}
      />
    </div>
  );
};
