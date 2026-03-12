/**
 * Shared types for the admin navigation system.
 * Used by CommandPalette, sidebar enhancements, and dashboard components.
 * These types represent permission-filtered, translated entries passed from the server layout.
 */

/** A single admin navigation item (resolved from sidebar-config) */
export interface AdminNavItem {
  /** Unique key from sidebar-config (e.g. "users", "seo-dashboard") */
  key: string;
  /** Resolved absolute href (e.g. "/en/admin/users") */
  href: string;
  /** Lucide icon name (e.g. "Users", "Search") */
  iconName: string;
  /** Translated display label */
  label: string;
  /** Whether to use exact path matching */
  exact?: boolean;
  /** Notification badge count */
  badge?: number;
  /** Parent folder key for grouping (e.g. "management", "security") */
  folderKey?: string;
  /** Parent folder translated label (e.g. "Management", "Security") */
  folderLabel?: string;
}

/** A folder grouping of admin nav items */
export interface AdminNavFolder {
  /** Unique folder key */
  key: string;
  /** Translated folder label */
  label: string;
  /** Lucide icon name */
  iconName: string;
  /** Items within this folder */
  items: AdminNavItem[];
}

/** Union type for sidebar entries */
export type AdminNavEntry =
  | { type: "item"; item: AdminNavItem }
  | { type: "folder"; folder: AdminNavFolder };

/** A quick action available in the command palette */
export interface CommandAction {
  /** Unique action key */
  key: string;
  /** Translated display label */
  label: string;
  /** Lucide icon name */
  iconName: string;
  /** Keyboard shortcut display (e.g. "Ctrl+U") */
  shortcut?: string;
  /** Grouping label (e.g. "Quick Actions") */
  group: string;
  /** Callback when action is selected */
  onSelect: () => void;
}
