"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  PanelLeftOpen,
  Search,
  EyeOff,
  ExternalLink,
  Star,
  Users,
  Mail,
  BarChart3,
  Shield,
  Settings,
  Palette,
  DollarSign,
  Code,
  FileText,
  Bell,
  Globe,
  Megaphone,
  Target,
  Scale,
  Calculator,
  Bug,
  Zap,
  LayoutDashboard,
  Database,
  Lock,
  Eye,
  Layers,
  FolderOpen,
  type LucideIcon,
} from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import type { AdminNavItem } from "@mw/shared-lib/types/admin";

// ── Icon map for resolving iconName strings ──────────────────────────
const iconMap: Record<string, LucideIcon> = {
  Users,
  Mail,
  BarChart3,
  Shield,
  Settings,
  Palette,
  DollarSign,
  Code,
  FileText,
  Bell,
  Globe,
  Megaphone,
  Target,
  Scale,
  Calculator,
  Bug,
  Zap,
  Search,
  Star,
  LayoutDashboard,
  Database,
  Lock,
  Eye,
  Layers,
  FolderOpen,
  ExternalLink,
  EyeOff,
  PanelLeftOpen,
};

// ── Time-ago helper ──────────────────────────────────────────────────
function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// ── Props ────────────────────────────────────────────────────────────
interface SidebarRailProps {
  navItems: AdminNavItem[];
  locale: string;
  translations: {
    expandSidebar: string;
    search: string;
    hideSidebar: string;
    backToSite: string;
  };
}

// ── Shared button classes ────────────────────────────────────────────
const btnClass =
  "w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-primary-700 hover:text-gray-700 dark:hover:text-gray-200 transition-colors";

const dividerClass = "w-6 h-px bg-gray-200 dark:bg-primary-700 my-1";

// ── Icon renderer ────────────────────────────────────────────────────
function NavIcon({
  iconName,
  label,
  size = 16,
}: {
  iconName: string;
  label: string;
  size?: number;
}) {
  const Icon = iconMap[iconName];
  if (Icon) return <Icon size={size} />;
  // Fallback: circle with first letter
  return (
    <span
      className="flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 dark:bg-primary-700 text-[10px] font-medium leading-none"
      aria-hidden="true"
    >
      {label.charAt(0).toUpperCase()}
    </span>
  );
}

// ── Component ────────────────────────────────────────────────────────
export function SidebarRail({
  navItems,
  locale,
  translations,
}: SidebarRailProps) {
  const router = useRouter();
  const {
    favoriteKeys,
    recentPages,
    setSidebarMode,
    toggleCommandPalette,
  } = useAdminNavStore();

  // Build a lookup map: key → AdminNavItem
  const navMap = useMemo(() => {
    const map = new Map<string, AdminNavItem>();
    for (const item of navItems) {
      map.set(item.key, item);
    }
    return map;
  }, [navItems]);

  // Resolve favorites (max 8)
  const resolvedFavorites = useMemo(() => {
    const items: AdminNavItem[] = [];
    for (const key of favoriteKeys) {
      const item = navMap.get(key);
      if (item) items.push(item);
      if (items.length >= 8) break;
    }
    return items;
  }, [favoriteKeys, navMap]);

  const overflowCount = Math.max(0, favoriteKeys.length - 8);

  // Resolve recent pages (max 3)
  const resolvedRecents = useMemo(() => {
    const items: Array<AdminNavItem & { visitedAt: number }> = [];
    for (const rp of recentPages) {
      const item = navMap.get(rp.key);
      if (item) {
        items.push({ ...item, visitedAt: rp.visitedAt });
      }
      if (items.length >= 3) break;
    }
    return items;
  }, [recentPages, navMap]);

  const isRecentWithinHour = (visitedAt: number) =>
    Date.now() - visitedAt < 3600000;

  return (
    <aside className="hidden lg:flex w-12 flex-col items-center py-3 gap-1 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-primary-700 h-[calc(100vh-64px)]">
      {/* 1. Expand sidebar button */}
      <button
        type="button"
        className={btnClass}
        onClick={() => setSidebarMode("full")}
        title={translations.expandSidebar}
        aria-label={translations.expandSidebar}
      >
        <PanelLeftOpen size={16} />
      </button>

      {/* 2. Divider */}
      <div className={dividerClass} />

      {/* 3. Favorite icons */}
      {resolvedFavorites.map((item) => (
        <button
          key={item.key}
          type="button"
          className={btnClass}
          onClick={() => router.push(item.href)}
          title={item.label}
          aria-label={item.label}
        >
          <NavIcon iconName={item.iconName} label={item.label} />
        </button>
      ))}

      {/* Overflow indicator → opens command palette */}
      {overflowCount > 0 && (
        <button
          type="button"
          className={btnClass}
          onClick={() => toggleCommandPalette()}
          title={`+${overflowCount} more`}
          aria-label={`+${overflowCount} more favorites`}
        >
          <span className="text-[10px] font-semibold leading-none">
            +{overflowCount}
          </span>
        </button>
      )}

      {/* 4. Divider (only if favorites exist) */}
      {resolvedFavorites.length > 0 && <div className={dividerClass} />}

      {/* 5. Recent pages */}
      {resolvedRecents.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`${btnClass} relative`}
          onClick={() => router.push(item.href)}
          title={`${item.label} - ${formatTimeAgo(item.visitedAt)}`}
          aria-label={`${item.label} - ${formatTimeAgo(item.visitedAt)}`}
        >
          <NavIcon iconName={item.iconName} label={item.label} />
          {isRecentWithinHour(item.visitedAt) && (
            <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-green-500 ring-1 ring-white dark:ring-gray-900" />
          )}
        </button>
      ))}

      {/* 6. Divider */}
      {resolvedRecents.length > 0 && <div className={dividerClass} />}

      {/* 7. Search button */}
      <button
        type="button"
        className={btnClass}
        onClick={() => toggleCommandPalette()}
        title={`${translations.search} (Ctrl+K)`}
        aria-label={`${translations.search} (Ctrl+K)`}
      >
        <Search size={16} />
      </button>

      {/* 8. Spacer */}
      <div className="flex-grow" />

      {/* 9. Full-zen button */}
      <button
        type="button"
        className={btnClass}
        onClick={() => setSidebarMode("hidden")}
        title={translations.hideSidebar}
        aria-label={translations.hideSidebar}
      >
        <EyeOff size={16} />
      </button>

      {/* 10. Back to site */}
      <a
        href={`/${locale}`}
        className={btnClass}
        title={translations.backToSite}
        aria-label={translations.backToSite}
      >
        <ExternalLink size={16} />
      </a>
    </aside>
  );
}
