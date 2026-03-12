"use client";

import React from "react";
import { cn } from "../../lib/utils";

export interface FloatingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card content */
  children: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Whether to show the primary color border (default: true) */
  showBorder?: boolean;
  /** Whether to apply glassy backdrop blur effect (default: true) */
  glassy?: boolean;
  /** Custom border color (CSS color or hsl value) */
  borderColor?: string;
  /** Padding size: "none" | "sm" | "md" | "lg" (default: "md") */
  padding?: "none" | "sm" | "md" | "lg";
  /** Whether this card is interactive (hover effects) */
  interactive?: boolean;
}

const paddingMap = {
  none: "",
  sm: "p-2",
  md: "p-4",
  lg: "p-6",
};

/**
 * FloatingCard - CROWDS Free-Floating Design System
 *
 * A card component with the signature CROWDS floating design:
 * - Rounded corners (rounded-2xl)
 * - Backdrop blur (glassy effect)
 * - Primary color border
 * - Subtle shadow with primary color tint
 *
 * @example
 * ```tsx
 * <FloatingCard>
 *   <h2>Card Title</h2>
 *   <p>Card content goes here</p>
 * </FloatingCard>
 *
 * // Without border
 * <FloatingCard showBorder={false}>
 *   Content
 * </FloatingCard>
 *
 * // Interactive card
 * <FloatingCard interactive onClick={() => {}}>
 *   Clickable content
 * </FloatingCard>
 * ```
 */
export function FloatingCard({
  children,
  className,
  showBorder = true,
  glassy = true,
  borderColor,
  padding = "md",
  interactive = false,
  ...props
}: FloatingCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl shadow-lg",
        glassy ? "bg-card/90 backdrop-blur-xl" : "bg-card",
        showBorder && "border",
        paddingMap[padding],
        interactive && "cursor-pointer transition-all hover:shadow-xl hover:scale-[1.01]",
        className
      )}
      style={{
        borderColor: showBorder ? (borderColor || "hsl(var(--primary))") : undefined,
        boxShadow: "var(--floating-shadow)",
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export default FloatingCard;
