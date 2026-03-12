"use client";

import { type ReactNode } from "react";
import { cn } from "../../lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-[var(--color-border)]/30 bg-[var(--color-surface)]/60 shadow-lg backdrop-blur-xl",
        hover && "transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5",
        className,
      )}
    >
      {children}
    </div>
  );
}
