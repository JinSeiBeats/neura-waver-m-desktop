"use client";

import React from "react";
import { cn } from "../../lib/utils";

/** Valid HTML elements for polymorphic rendering */
type ValidElement = "div" | "section" | "article" | "aside" | "main" | "nav" | "header" | "footer" | "span";

export interface GlassyContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  blur?: "sm" | "md" | "lg" | "xl";
  opacity?: number;
  useCardBg?: boolean;
  as?: ValidElement;
}

const blurMap = {
  sm: "backdrop-blur-sm",
  md: "backdrop-blur-md",
  lg: "backdrop-blur-lg",
  xl: "backdrop-blur-xl",
};

/**
 * GlassyContainer - Frosted glass effect container
 */
export function GlassyContainer({
  children,
  className,
  blur = "xl",
  opacity = 90,
  useCardBg = true,
  as: Component = "div",
  ...props
}: GlassyContainerProps) {
  const bgOpacity = Math.min(100, Math.max(0, opacity)) / 100;

  return (
    <Component
      className={cn(blurMap[blur], className)}
      style={{
        backgroundColor: useCardBg
          ? `hsl(var(--card) / ${bgOpacity})`
          : `hsl(var(--background) / ${bgOpacity})`,
      }}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Component>
  );
}

export default GlassyContainer;
