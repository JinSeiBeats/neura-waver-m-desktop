"use client";

import React from "react";
import { cn } from "../../lib/utils";

/** Valid HTML elements for polymorphic rendering */
type ValidElement = "div" | "section" | "article" | "aside" | "main" | "nav" | "header" | "footer" | "span";

export interface FloatingContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  /** Padding size: "sm" | "md" | "lg" (default: "md") */
  padding?: "sm" | "md" | "lg";
  /** Gap between children: "sm" | "md" | "lg" (default: "md") */
  gap?: "sm" | "md" | "lg";
  /** HTML element to render as */
  as?: ValidElement;
}

const paddingMap = { sm: "p-2", md: "p-4", lg: "p-6" };
const gapMap = { sm: "gap-2", md: "gap-4", lg: "gap-6" };

/**
 * FloatingContainer - CROWDS Free-Floating Design System
 *
 * A wrapper that provides the floating padding and gap spacing.
 * Use this to create free-floating layouts.
 *
 * @example
 * <FloatingContainer>
 *   <FloatingCard>Card 1</FloatingCard>
 *   <FloatingCard>Card 2</FloatingCard>
 * </FloatingContainer>
 */
export function FloatingContainer({
  children,
  className,
  padding = "md",
  gap = "md",
  as: Component = "div",
  ...props
}: FloatingContainerProps) {
  return (
    <Component
      className={cn(paddingMap[padding], gapMap[gap], "flex flex-col", className)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Component>
  );
}

export default FloatingContainer;
