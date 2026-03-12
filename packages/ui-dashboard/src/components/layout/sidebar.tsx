"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarProps {
  navItems: NavItem[];
  brandName: string;
  brandColor?: string;
  /** The current pathname, used to highlight the active nav item. */
  currentPath?: string;
  /** Optional custom link component (e.g., Next.js Link). Defaults to <a>. */
  LinkComponent?: React.ComponentType<{ href: string; className?: string; children: React.ReactNode }>;
}

export function Sidebar({ navItems, brandName, brandColor, currentPath, LinkComponent }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const Link = LinkComponent ?? (({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => (
    <a href={href} className={className}>{children}</a>
  ));

  return (
    <aside
      className={cn(
        "h-screen bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-all duration-200 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-[var(--color-border)]">
        {!collapsed && (
          <span className="font-bold text-lg" style={{ color: brandColor ?? "var(--color-primary)" }}>
            {brandName}
          </span>
        )}
      </div>

      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-colors",
                isActive
                  ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-border)]/50"
              )}
            >
              <Icon size={20} />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="h-12 flex items-center justify-center border-t border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
