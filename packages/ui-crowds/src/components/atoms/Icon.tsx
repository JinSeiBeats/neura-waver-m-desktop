import React from "react";
import { cn } from "../../lib/utils";

/**
 * Props for Icon
 * @param icon - Icon element to render
 * @param style - Custom style
 * @param className - Custom class for styling
 */
export interface IconProps {
  icon: React.ReactElement;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Atom: Icon
 * Atomic UI design - renders a passed icon element with optional style and className.
 */
export const Icon: React.FC<IconProps> = ({
  icon,
  style = {},
  className = "",
}) => {
  return (
    <span
      className={cn("inline-flex items-center justify-center", className)}
      style={style}
    >
      {icon}
    </span>
  );
};
