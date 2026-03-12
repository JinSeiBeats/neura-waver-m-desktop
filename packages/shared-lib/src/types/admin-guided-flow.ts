import type { AdminNavItem } from "./admin";

/** A flow category groups sidebar folders into high-level areas */
export interface FlowCategory {
  /** Unique category key */
  key: string;
  /** Translation key for category title */
  titleKey: string;
  /** Translation key for category description */
  descriptionKey: string;
  /** Lucide icon name */
  iconName: string;
  /** Tailwind color for the category (e.g. "blue", "teal") */
  color: string;
  /** Sidebar folder keys that belong to this category */
  folderKeys: string[];
  /** Permission-filtered nav items in this category (populated at runtime) */
  items: AdminNavItem[];
}

/** A recorded user selection in the guided flow */
export interface FlowSelection {
  categoryKey: string;
  destKey: string;
  timestamp: number;
}

/** Scored suggestion for quick-start */
export interface FlowSuggestion {
  item: AdminNavItem;
  score: number;
  lastVisitedAt?: number;
}

/** Quick action button for the guided flow quick-start screen */
export interface FlowQuickAction {
  key: string;
  label: string;
  iconName: string;
  href: string;
}

/** Category mapping config -- provided per app */
export interface FlowCategoryMapping {
  key: string;
  titleKey: string;
  descriptionKey: string;
  iconName: string;
  color: string;
  folderKeys: string[];
}

/** Translations needed by the guided flow components */
export interface GuidedFlowTranslations {
  greeting: string;
  greetingReturn: string;
  quickStart: string;
  exploreMore: string;
  whereIn: string;
  back: string;
  itemCount: string;
  stepLabels: string[];
  noAreasAvailable: string;
  noPagesAvailable: string;
}
