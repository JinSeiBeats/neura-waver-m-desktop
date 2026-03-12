"use client";

import React, { useState } from "react";
import { Menu, Bell, Sun, Moon } from "lucide-react";
import { cn } from "../..";
import { Logo } from "../atoms";
import { MobileBurgerMenu, MobileBurgerMenuProps } from "./MobileBurgerMenu";

export interface MobileHeaderProps {
  /** User display name */
  userName?: string | null;
  /** User email */
  userEmail?: string | null;
  /** User avatar URL */
  userAvatar?: string | null;
  /** Whether user is admin */
  isAdmin?: boolean;
  /** Whether dark mode is active */
  isDarkMode?: boolean;
  /** Dark mode toggle handler */
  onToggleDarkMode?: () => void;
  /** Sign out handler */
  onSignOut?: () => Promise<void>;
  /** Navigation handler - receives href */
  onNavigate?: (href: string) => void;
  /** Current pathname for active state detection */
  pathname?: string;
  /** Menu items for burger menu */
  menuItems?: MobileBurgerMenuProps["menuItems"];
  /** Secondary items for burger menu */
  secondaryItems?: MobileBurgerMenuProps["secondaryItems"];
  /** Notification count */
  notificationCount?: number;
  /** Notification click handler */
  onNotificationClick?: () => void;
  /** Additional className for container */
  className?: string;
  /** Color theme ID for themed logo */
  colorTheme?: string;
  /** Use themed logo based on colorTheme */
  useThemedLogo?: boolean;
}

/**
 * MobileHeader - CROWDS Design System
 *
 * Free-floating mobile header with:
 * - Logo + burger button on left
 * - Action icons on right (theme, notifications)
 * - Integrated MobileBurgerMenu
 * - Backdrop blur effect
 * - Primary color border accent
 */
export function MobileHeader({
  userName,
  userEmail,
  userAvatar,
  isAdmin = false,
  isDarkMode = false,
  onToggleDarkMode,
  onSignOut,
  onNavigate,
  pathname = "/",
  menuItems,
  secondaryItems,
  notificationCount = 0,
  onNotificationClick,
  className,
  colorTheme = "rose",
  useThemedLogo = false,
}: MobileHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavigation = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
    }
  };

  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
    }
  };

  return (
    <>
      {/* Fixed Header */}
      <header
        className={cn(
          "md:hidden fixed top-0 left-0 right-0 z-40 px-3 pt-3",
          className,
        )}
      >
        <div
          className="bg-card/90 backdrop-blur-xl border rounded-2xl shadow-lg"
          style={{
            borderColor: "var(--color-primary)",
            boxShadow:
              "0 4px 20px rgba(var(--color-primary-rgb, 220, 55, 148), 0.1)",
          }}
        >
          <div className="flex items-center justify-between h-14 px-4">
            {/* Left: Burger + Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMenuOpen(true)}
                className="p-2 hover:bg-accent rounded-full transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Logo
                width={100}
                height={24}
                showIcon={true}
                iconSize={24}
                colorTheme={colorTheme}
                isDarkMode={isDarkMode}
                useThemedLogo={useThemedLogo}
              />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              {/* Dark Mode Toggle */}
              {onToggleDarkMode && (
                <button
                  onClick={onToggleDarkMode}
                  className="p-2 hover:bg-accent rounded-full transition-colors"
                  aria-label={
                    isDarkMode ? "Switch to light mode" : "Switch to dark mode"
                  }
                >
                  {isDarkMode ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
              )}

              {/* Notifications */}
              {onNotificationClick && (
                <button
                  onClick={onNotificationClick}
                  className="p-2 hover:bg-accent rounded-full transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {notificationCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold text-white rounded-full px-1"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    >
                      {notificationCount > 99 ? "99+" : notificationCount}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Burger Menu */}
      <MobileBurgerMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        userName={userName}
        userEmail={userEmail}
        userAvatar={userAvatar}
        isAdmin={isAdmin}
        menuItems={menuItems}
        secondaryItems={secondaryItems}
        onNavigate={handleNavigation}
        onSignOut={handleSignOut}
        pathname={pathname}
      />
    </>
  );
}

export default MobileHeader;
