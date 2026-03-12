import React from "react";
import { cn } from "./utils";

/**
 * Props for Separator
 * @param className - Custom class names
 * @param orientation - Orientation of the separator (horizontal or vertical)
 */
export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  orientation?: "horizontal" | "vertical";
}

/**
 * Atom: Separator
 * A simple separator/divider component with customizable orientation.
 */
export const Separator: React.FC<SeparatorProps> = ({
  className = "",
  orientation = "horizontal",
  ...rest
}) => {
  const baseClasses =
    orientation === "horizontal"
      ? "border-t border-border my-1"
      : "border-l border-border mx-1 h-full";

  return (
    <div
      className={cn(baseClasses, className)}
      role="separator"
      aria-orientation={orientation}
      {...rest}
    />
  );
};
