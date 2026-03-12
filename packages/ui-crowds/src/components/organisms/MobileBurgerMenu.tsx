"use client";

import React, { useEffect } from "react";
import { User, Settings, LogOut, X } from "lucide-react";
import { cn } from "../..";

export interface MobileMenuItem {
  /** Icon component to display */
  icon: React.ReactNode;
  /** Menu item label */
  label: string;
  /** Navigation href */
  href: string;
}

export interface MobileBurgerMenuProps {
  /** Whether the menu is open */
  isOpen: boolean;
  /** Close handler */
  onClose: () => void;
  /** User display name */
  userName?: string | null;
  /** User email */
  userEmail?: string | null;
  /** User avatar URL */
  userAvatar?: string | null;
  /** Whether user is admin */
  isAdmin?: boolean;
  /** Primary menu items */
  menuItems?: MobileMenuItem[];
  /** Secondary menu items (Profile, Settings, etc) */
  secondaryItems?: MobileMenuItem[];
  /** Navigation handler - receives href */
  onNavigate?: (href: string) => void;
  /** Sign out handler */
  onSignOut?: () => Promise<void>;
  /** Current pathname for active state detection */
  pathname?: string;
  /** Additional className for container */
  className?: string;
}

/**
 * MobileBurgerMenu - CROWDS Design System
 *
 * Slide-down burger menu with:
 * - Free-floating card design
 * - Primary color border accent
 * - User profile section
 * - Navigation items
 * - Sign out functionality
 */
export function MobileBurgerMenu({
  isOpen,
  onClose,
  userName,
  userEmail,
  userAvatar,
  isAdmin = false,
  menuItems = [],
  secondaryItems,
  onNavigate,
  onSignOut,
  pathname = "/",
  className,
}: MobileBurgerMenuProps) {
  // Close menu on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Check if item is active based on pathname
  const isItemActive = (href: string): boolean => {
    if (href === "/") {
      return pathname === "/" || pathname.startsWith("/chat");
    }
    return pathname.startsWith(href);
  };

  // Default secondary items if not provided
  const defaultSecondaryItems: MobileMenuItem[] = [
    {
      icon: <User className="w-5 h-5" />,
      label: "Profile",
      href: "/profile",
    },
    {
      icon: <Settings className="w-5 h-5" />,
      label: "Settings",
      href: "/settings",
    },
  ];

  const finalSecondaryItems = secondaryItems ?? defaultSecondaryItems;

  const handleNavigation = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
    }
    onClose();
  };

  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
    }
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden backdrop-blur-sm bg-black/20 transition-all duration-300"
          onClick={onClose}
        />
      )}

      {/* Menu */}
      <aside
        className={cn(
          "fixed top-20 left-3 right-3 bg-card border rounded-xl z-50 md:hidden shadow-lg overflow-hidden",
          "transition-all duration-300 ease-out",
          isOpen
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-4 pointer-events-none",
          className,
        )}
        style={{
          borderColor: "var(--color-primary)",
          boxShadow:
            "0 4px 20px rgba(var(--color-primary-rgb, 220, 55, 148), 0.15)",
        }}
      >
        {/* Header with close button */}
        <div
          className="flex items-center justify-between h-14 px-4 border-b"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <h2 className="text-lg font-bold">Menu</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-accent rounded-full transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Section */}
        <div
          className="px-4 py-3 border-b"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <div className="flex items-center gap-3">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName || "User"}
                className="w-10 h-10 rounded-full border-2"
                style={{ borderColor: "var(--color-primary)" }}
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: "var(--color-primary)" }}
              >
                {userName?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{userName || "User"}</p>
              <p className="text-sm text-muted-foreground truncate">
                {userEmail || ""}
              </p>
            </div>
          </div>
        </div>

        {/* Primary Navigation Items */}
        <nav className="p-3">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.href}>
                <button
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left",
                    isItemActive(item.href)
                      ? "bg-accent text-primary font-medium"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-primary",
                  )}
                >
                  {item.icon}
                  <span className="text-base">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Secondary Items */}
        <div
          className="px-3 pb-3 pt-2 border-t"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <ul className="space-y-1">
            {finalSecondaryItems.map((item) => (
              <li key={item.href}>
                <button
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm",
                    isItemActive(item.href)
                      ? "bg-accent text-primary font-medium"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-primary",
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}

            {/* Sign Out */}
            {onSignOut && (
              <li>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </aside>
    </>
  );
}

export default MobileBurgerMenu;
