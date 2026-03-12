"use client";

import React from "react";
import { cn } from "../..";

export interface MobileNavItem {
  /** Icon component to display */
  icon: React.ReactNode;
  /** Label text below icon */
  label: string;
  /** Navigation href */
  href: string;
  /** Whether this item is currently active */
  isActive: boolean;
}

export interface MobileBottomNavProps {
  /** Navigation items to display */
  items: MobileNavItem[];
  /** Navigation handler - receives href */
  onNavigate: (href: string) => void;
  /** Additional className for container */
  className?: string;
}

/**
 * MobileBottomNav - CROWDS Design System
 *
 * Free-floating bottom navigation with:
 * - Backdrop blur effect
 * - Primary color border accent
 * - Active state indicator
 * - Rounded card design
 */
export function MobileBottomNav({
  items,
  onNavigate,
  className,
}: MobileBottomNavProps) {
  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 px-3 pb-3 md:hidden",
        className,
      )}
    >
      <div
        className="bg-card/90 backdrop-blur-xl border rounded-2xl shadow-lg"
        style={{
          borderColor: "var(--color-primary)",
          boxShadow:
            "0 -4px 20px rgba(var(--color-primary-rgb, 220, 55, 148), 0.1)",
        }}
      >
        <div className="flex items-center justify-around h-16 px-2">
          {items.map((item) => (
            <button
              key={item.href}
              onClick={() => onNavigate(item.href)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors relative",
                item.isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary",
              )}
            >
              {item.icon}
              <span className="text-[10px] font-medium">{item.label}</span>
              {item.isActive && (
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full"
                  style={{ backgroundColor: "var(--color-primary)" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default MobileBottomNav;
