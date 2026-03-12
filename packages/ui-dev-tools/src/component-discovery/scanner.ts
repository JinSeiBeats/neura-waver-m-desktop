/**
 * Component Scanner
 *
 * Scans a package for React components and extracts metadata.
 */

import type {
  ComponentMeta,
  ComponentCategory,
  PackageScanResult,
} from "../types";
import type { ScannerOptions } from "./types";

/**
 * Default file patterns for component discovery
 */
const DEFAULT_INCLUDE = [
  "**/components/**/*.tsx",
  "**/components/**/*.jsx",
  "**/*.tsx",
];

const DEFAULT_EXCLUDE = [
  "**/node_modules/**",
  "**/*.test.*",
  "**/*.spec.*",
  "**/*.stories.*",
  "**/dist/**",
  "**/__tests__/**",
];

/**
 * Infer component category from file path
 */
export function inferCategory(filePath: string): ComponentCategory {
  const lowerPath = filePath.toLowerCase();

  if (lowerPath.includes("/atoms/") || lowerPath.includes("\\atoms\\")) {
    return "atoms";
  }
  if (lowerPath.includes("/molecules/") || lowerPath.includes("\\molecules\\")) {
    return "molecules";
  }
  if (lowerPath.includes("/organisms/") || lowerPath.includes("\\organisms\\")) {
    return "organisms";
  }
  if (lowerPath.includes("/templates/") || lowerPath.includes("\\templates\\")) {
    return "templates";
  }
  if (lowerPath.includes("/hooks/") || lowerPath.includes("\\hooks\\")) {
    return "hooks";
  }
  if (lowerPath.includes("/utils/") || lowerPath.includes("\\utils\\") || lowerPath.includes("/lib/") || lowerPath.includes("\\lib\\")) {
    return "utils";
  }

  // Default to atoms for unknown structure
  return "atoms";
}

/**
 * Convert component name to display name
 * e.g., "CustomButton" -> "Custom Button"
 */
export function toDisplayName(name: string): string {
  return name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Create a component registry from discovered components
 */
export function createComponentRegistry(
  components: ComponentMeta[]
): Map<string, ComponentMeta> {
  const registry = new Map<string, ComponentMeta>();

  for (const component of components) {
    registry.set(component.name, component);
  }

  return registry;
}

/**
 * Group components by category
 */
export function groupByCategory(
  components: ComponentMeta[]
): Record<ComponentCategory, ComponentMeta[]> {
  const groups: Record<ComponentCategory, ComponentMeta[]> = {
    atoms: [],
    molecules: [],
    organisms: [],
    templates: [],
    hooks: [],
    utils: [],
  };

  for (const component of components) {
    groups[component.category].push(component);
  }

  return groups;
}

/**
 * Search components by query
 */
export function searchComponents(
  components: ComponentMeta[],
  query: string
): ComponentMeta[] {
  const lowerQuery = query.toLowerCase();

  return components.filter((component) => {
    // Search by name
    if (component.name.toLowerCase().includes(lowerQuery)) {
      return true;
    }

    // Search by display name
    if (component.displayName.toLowerCase().includes(lowerQuery)) {
      return true;
    }

    // Search by description
    if (component.description?.toLowerCase().includes(lowerQuery)) {
      return true;
    }

    // Search by tags
    if (component.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery))) {
      return true;
    }

    return false;
  });
}

/**
 * Filter components by category
 */
export function filterByCategory(
  components: ComponentMeta[],
  categories: ComponentCategory[]
): ComponentMeta[] {
  if (categories.length === 0) {
    return components;
  }

  return components.filter((component) =>
    categories.includes(component.category)
  );
}

/**
 * Sort components by name
 */
export function sortByName(components: ComponentMeta[]): ComponentMeta[] {
  return [...components].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Create a mock scan result for development
 * This is useful when TypeScript compiler API is not available
 */
export function createMockScanResult(
  packageName: string,
  componentNames: string[]
): PackageScanResult {
  const components: ComponentMeta[] = componentNames.map((name) => ({
    name,
    displayName: toDisplayName(name),
    category: "atoms" as ComponentCategory,
    filePath: `src/components/${name}.tsx`,
    props: [],
  }));

  return {
    packageName,
    version: "0.0.0",
    components,
    scannedAt: new Date(),
  };
}

/**
 * Scan options builder
 */
export function createScannerOptions(
  packageName: string,
  packagePath: string,
  overrides?: Partial<ScannerOptions>
): ScannerOptions {
  return {
    packageName,
    packagePath,
    include: DEFAULT_INCLUDE,
    exclude: DEFAULT_EXCLUDE,
    extractProps: true,
    extractVariants: true,
    ...overrides,
  };
}
