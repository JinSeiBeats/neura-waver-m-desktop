import React from "react";
import { cn } from "../../lib/utils";

export interface TextProps {
  variant?: "h1" | "h2" | "h3" | "body" | "caption" | "label";
  weight?: "normal" | "medium" | "bold";
  gradient?: boolean;
  darkMode?: boolean;
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "label";
  style?: React.CSSProperties;
}

const variantStyles = {
  h1: "text-3xl",
  h2: "text-2xl",
  h3: "text-xl",
  body: "text-base",
  caption: "text-sm",
  label: "text-sm",
};

const weightStyles = {
  normal: "font-normal",
  medium: "font-medium",
  bold: "font-bold",
};

export function Text({
  variant = "body",
  weight = "normal",
  gradient = false,
  darkMode = false,
  children,
  className = "",
  as,
  style,
}: TextProps) {
  const Component =
    as || (variant.startsWith("h") ? (variant as "h1" | "h2" | "h3") : "p");

  const colorClass = gradient
    ? "bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent"
    : darkMode
      ? "text-gray-100"
      : "text-gray-900";

  return (
    <Component
      className={cn(
        variantStyles[variant],
        weightStyles[weight],
        colorClass,
        className,
      )}
      style={style}
    >
      {children}
    </Component>
  );
}

export default Text;
