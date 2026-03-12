"use client";

import { Bell, Search, Moon, Sun, User } from "lucide-react";
import { useThemeStore } from "../../stores/theme-store";

interface TopNavProps {
  showSearch?: boolean;
  showNotifications?: boolean;
}

export function TopNav({ showSearch = true, showNotifications = true }: TopNavProps) {
  const { darkMode, toggleDarkMode } = useThemeStore();

  return (
    <header className="h-16 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between px-6">
      {showSearch && (
        <div className="flex items-center gap-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg px-3 py-2 w-80">
          <Search size={16} className="text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm flex-1 text-[var(--color-text)]"
          />
        </div>
      )}
      {!showSearch && <div />}

      <div className="flex items-center gap-3">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-[var(--color-border)]/50 text-[var(--color-text-muted)]"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {showNotifications && (
          <button className="p-2 rounded-lg hover:bg-[var(--color-border)]/50 text-[var(--color-text-muted)] relative">
            <Bell size={18} />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        )}
        <button className="p-2 rounded-lg hover:bg-[var(--color-border)]/50 text-[var(--color-text-muted)]">
          <User size={18} />
        </button>
      </div>
    </header>
  );
}
