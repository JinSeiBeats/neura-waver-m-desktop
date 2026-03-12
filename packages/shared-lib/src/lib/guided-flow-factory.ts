import type {
  FlowCategory,
  FlowCategoryMapping,
} from "../types/admin-guided-flow";
import type { AdminNavItem } from "../types/admin";

/** Default category mappings shared across all apps */
export const DEFAULT_CATEGORY_MAPPINGS: FlowCategoryMapping[] = [
  {
    key: "content",
    titleKey: "admin.guidedFlow.categories.content",
    descriptionKey: "admin.guidedFlow.categories.content.desc",
    iconName: "FileText",
    color: "blue",
    folderKeys: ["management", "community"],
  },
  {
    key: "email",
    titleKey: "admin.guidedFlow.categories.email",
    descriptionKey: "admin.guidedFlow.categories.email.desc",
    iconName: "Mail",
    color: "indigo",
    folderKeys: ["email"],
  },
  {
    key: "marketing",
    titleKey: "admin.guidedFlow.categories.marketing",
    descriptionKey: "admin.guidedFlow.categories.marketing.desc",
    iconName: "Palette",
    color: "pink",
    folderKeys: ["marketing", "campaigns", "automation", "paidAds"],
  },
  {
    key: "analytics",
    titleKey: "admin.guidedFlow.categories.analytics",
    descriptionKey: "admin.guidedFlow.categories.analytics.desc",
    iconName: "TrendingUp",
    color: "green",
    folderKeys: ["seo"],
  },
  {
    key: "sales",
    titleKey: "admin.guidedFlow.categories.sales",
    descriptionKey: "admin.guidedFlow.categories.sales.desc",
    iconName: "Handshake",
    color: "teal",
    folderKeys: ["sales"],
  },
  {
    key: "security",
    titleKey: "admin.guidedFlow.categories.security",
    descriptionKey: "admin.guidedFlow.categories.security.desc",
    iconName: "Shield",
    color: "red",
    folderKeys: ["security", "compliance"],
  },
  {
    key: "finance",
    titleKey: "admin.guidedFlow.categories.finance",
    descriptionKey: "admin.guidedFlow.categories.finance.desc",
    iconName: "Calculator",
    color: "amber",
    folderKeys: ["accounting", "accountingReports", "accountingOps", "legal"],
  },
  {
    key: "settings",
    titleKey: "admin.guidedFlow.categories.settings",
    descriptionKey: "admin.guidedFlow.categories.settings.desc",
    iconName: "Settings",
    color: "gray",
    folderKeys: ["settings", "devtools"],
  },
];

/**
 * Build flow categories from sidebar nav items.
 * Items are already permission-filtered by the server.
 * Categories with zero items are excluded.
 */
export function createFlowCategories(
  navItems: AdminNavItem[],
  categoryMappings: FlowCategoryMapping[] = DEFAULT_CATEGORY_MAPPINGS
): FlowCategory[] {
  const itemsByFolder = new Map<string, AdminNavItem[]>();
  for (const item of navItems) {
    if (!item.folderKey) continue;
    const existing = itemsByFolder.get(item.folderKey) || [];
    existing.push(item);
    itemsByFolder.set(item.folderKey, existing);
  }

  const categories: FlowCategory[] = [];

  for (const mapping of categoryMappings) {
    const items: AdminNavItem[] = [];
    for (const folderKey of mapping.folderKeys) {
      const folderItems = itemsByFolder.get(folderKey);
      if (folderItems) {
        items.push(...folderItems);
      }
    }

    if (items.length === 0) continue;

    categories.push({
      key: mapping.key,
      titleKey: mapping.titleKey,
      descriptionKey: mapping.descriptionKey,
      iconName: mapping.iconName,
      color: mapping.color,
      folderKeys: mapping.folderKeys,
      items,
    });
  }

  return categories;
}
