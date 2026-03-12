import React from "react";
import { cn } from "../../lib/utils";

/**
 * Props for CustomCard
 * @param children - Content inside the card
 * @param id - HTML id attribute for anchor links and accessibility
 * @param backgroundColor - Card background color
 * @param borderColor - Card border color
 * @param style - Custom style
 * @param className - Custom class
 * @param interactive - Enable hover scale and shadow effects
 */
export interface CustomCardProps {
  children: React.ReactNode;
  id?: string;
  backgroundColor?: string;
  borderColor?: string;
  style?: React.CSSProperties;
  className?: string;
  interactive?: boolean;
}

/**
 * Atom: CustomCard
 * A customizable card component with configurable border and background color.
 * Includes rounded corners by default to match other floating components.
 */
export const CustomCard: React.FC<CustomCardProps> = ({
  children,
  id,
  backgroundColor,
  borderColor,
  style = {},
  className = "",
  interactive = false,
}) => {
  return (
    <div
      id={id}
      className={cn(
        "rounded-lg bg-card",
        interactive &&
          "transition-all duration-300 ease-out hover:scale-[1.02] hover:shadow-lg cursor-pointer",
        className,
      )}
      style={{
        ...(backgroundColor && { backgroundColor }),
        ...(borderColor && { borderColor }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
