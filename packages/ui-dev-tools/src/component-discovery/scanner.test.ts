/**
 * Component Scanner Tests
 */
import { describe, it, expect } from "vitest";
import {
  inferCategory,
  toDisplayName,
  createComponentRegistry,
  groupByCategory,
  searchComponents,
  filterByCategory,
  sortByName,
  createMockScanResult,
  createScannerOptions,
} from "./scanner";
import type { ComponentMeta } from "../types";

// Helper to create mock component
function mockComponent(overrides: Partial<ComponentMeta> = {}): ComponentMeta {
  return {
    name: "TestComponent",
    displayName: "Test Component",
    category: "atoms",
    filePath: "src/components/TestComponent.tsx",
    props: [],
    ...overrides,
  };
}

describe("inferCategory", () => {
  it("should detect atoms category", () => {
    expect(inferCategory("src/components/atoms/Button.tsx")).toBe("atoms");
    expect(inferCategory("src\\components\\atoms\\Button.tsx")).toBe("atoms");
  });

  it("should detect molecules category", () => {
    expect(inferCategory("src/components/molecules/FormField.tsx")).toBe("molecules");
    expect(inferCategory("packages\\ui\\molecules\\Card.tsx")).toBe("molecules");
  });

  it("should detect organisms category", () => {
    expect(inferCategory("src/components/organisms/Header.tsx")).toBe("organisms");
  });

  it("should detect templates category", () => {
    expect(inferCategory("src/components/templates/DashboardLayout.tsx")).toBe("templates");
  });

  it("should detect hooks category", () => {
    expect(inferCategory("src/hooks/useTheme.ts")).toBe("hooks");
    expect(inferCategory("packages\\ui\\hooks\\useModal.ts")).toBe("hooks");
  });

  it("should detect utils category", () => {
    expect(inferCategory("src/utils/helpers.ts")).toBe("utils");
    expect(inferCategory("src/lib/cn.ts")).toBe("utils");
  });

  it("should default to atoms for unknown structure", () => {
    expect(inferCategory("src/components/Button.tsx")).toBe("atoms");
    expect(inferCategory("src/MyComponent.tsx")).toBe("atoms");
  });

  it("should be case-insensitive", () => {
    expect(inferCategory("src/ATOMS/Button.tsx")).toBe("atoms");
    expect(inferCategory("src/Molecules/Card.tsx")).toBe("molecules");
  });
});

describe("toDisplayName", () => {
  it("should convert PascalCase to display name", () => {
    expect(toDisplayName("CustomButton")).toBe("Custom Button");
    expect(toDisplayName("FormField")).toBe("Form Field");
    expect(toDisplayName("DataGrid")).toBe("Data Grid");
  });

  it("should handle single word", () => {
    expect(toDisplayName("Button")).toBe("Button");
    expect(toDisplayName("Card")).toBe("Card");
  });

  it("should handle multiple capitals", () => {
    expect(toDisplayName("HTMLElement")).toBe("H T M L Element");
    expect(toDisplayName("UIComponent")).toBe("U I Component");
  });

  it("should capitalize first letter", () => {
    expect(toDisplayName("button")).toBe("Button");
    expect(toDisplayName("customButton")).toBe("Custom Button");
  });
});

describe("createComponentRegistry", () => {
  it("should create map from component array", () => {
    const components = [
      mockComponent({ name: "Button" }),
      mockComponent({ name: "Card" }),
      mockComponent({ name: "Input" }),
    ];
    const registry = createComponentRegistry(components);
    expect(registry.size).toBe(3);
    expect(registry.get("Button")).toBeDefined();
    expect(registry.get("Card")).toBeDefined();
    expect(registry.get("Input")).toBeDefined();
  });

  it("should handle empty array", () => {
    const registry = createComponentRegistry([]);
    expect(registry.size).toBe(0);
  });

  it("should use component name as key", () => {
    const component = mockComponent({ name: "MyComponent", displayName: "My Component" });
    const registry = createComponentRegistry([component]);
    expect(registry.get("MyComponent")).toBe(component);
    expect(registry.get("My Component")).toBeUndefined();
  });
});

describe("groupByCategory", () => {
  it("should group components by category", () => {
    const components = [
      mockComponent({ name: "Button", category: "atoms" }),
      mockComponent({ name: "Input", category: "atoms" }),
      mockComponent({ name: "FormField", category: "molecules" }),
      mockComponent({ name: "Header", category: "organisms" }),
    ];
    const groups = groupByCategory(components);
    expect(groups.atoms).toHaveLength(2);
    expect(groups.molecules).toHaveLength(1);
    expect(groups.organisms).toHaveLength(1);
    expect(groups.templates).toHaveLength(0);
    expect(groups.hooks).toHaveLength(0);
    expect(groups.utils).toHaveLength(0);
  });

  it("should return empty arrays for missing categories", () => {
    const groups = groupByCategory([]);
    expect(groups.atoms).toEqual([]);
    expect(groups.molecules).toEqual([]);
    expect(groups.organisms).toEqual([]);
    expect(groups.templates).toEqual([]);
    expect(groups.hooks).toEqual([]);
    expect(groups.utils).toEqual([]);
  });
});

describe("searchComponents", () => {
  const components = [
    mockComponent({ name: "Button", displayName: "Button", description: "A clickable button" }),
    mockComponent({ name: "IconButton", displayName: "Icon Button", tags: ["icon", "action"] }),
    mockComponent({ name: "Card", displayName: "Card", description: "Content container" }),
    mockComponent({ name: "FormField", displayName: "Form Field" }),
  ];

  it("should search by name", () => {
    const results = searchComponents(components, "Button");
    expect(results).toHaveLength(2);
    expect(results.map((c) => c.name)).toContain("Button");
    expect(results.map((c) => c.name)).toContain("IconButton");
  });

  it("should search by display name", () => {
    const results = searchComponents(components, "Icon Button");
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("IconButton");
  });

  it("should search by description", () => {
    const results = searchComponents(components, "clickable");
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("Button");
  });

  it("should search by tags", () => {
    const results = searchComponents(components, "icon");
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("IconButton");
  });

  it("should be case-insensitive", () => {
    const results = searchComponents(components, "BUTTON");
    expect(results).toHaveLength(2);
  });

  it("should return empty array for no matches", () => {
    const results = searchComponents(components, "xyz123");
    expect(results).toHaveLength(0);
  });
});

describe("filterByCategory", () => {
  const components = [
    mockComponent({ name: "Button", category: "atoms" }),
    mockComponent({ name: "Input", category: "atoms" }),
    mockComponent({ name: "FormField", category: "molecules" }),
    mockComponent({ name: "Header", category: "organisms" }),
  ];

  it("should filter by single category", () => {
    const results = filterByCategory(components, ["atoms"]);
    expect(results).toHaveLength(2);
    results.forEach((c) => expect(c.category).toBe("atoms"));
  });

  it("should filter by multiple categories", () => {
    const results = filterByCategory(components, ["atoms", "molecules"]);
    expect(results).toHaveLength(3);
  });

  it("should return all components when categories is empty", () => {
    const results = filterByCategory(components, []);
    expect(results).toHaveLength(4);
  });

  it("should return empty array when no matches", () => {
    const results = filterByCategory(components, ["templates"]);
    expect(results).toHaveLength(0);
  });
});

describe("sortByName", () => {
  it("should sort components alphabetically by name", () => {
    const components = [
      mockComponent({ name: "Zebra" }),
      mockComponent({ name: "Apple" }),
      mockComponent({ name: "Mango" }),
    ];
    const sorted = sortByName(components);
    expect(sorted[0].name).toBe("Apple");
    expect(sorted[1].name).toBe("Mango");
    expect(sorted[2].name).toBe("Zebra");
  });

  it("should not mutate original array", () => {
    const components = [
      mockComponent({ name: "Zebra" }),
      mockComponent({ name: "Apple" }),
    ];
    const sorted = sortByName(components);
    expect(components[0].name).toBe("Zebra");
    expect(sorted[0].name).toBe("Apple");
  });

  it("should handle empty array", () => {
    const sorted = sortByName([]);
    expect(sorted).toEqual([]);
  });
});

describe("createMockScanResult", () => {
  it("should create mock scan result with correct structure", () => {
    const result = createMockScanResult("@mw/ui", ["Button", "Card", "Input"]);
    expect(result.packageName).toBe("@mw/ui");
    expect(result.version).toBe("0.0.0");
    expect(result.components).toHaveLength(3);
    expect(result.scannedAt).toBeInstanceOf(Date);
  });

  it("should create components with correct metadata", () => {
    const result = createMockScanResult("@mw/ui", ["CustomButton"]);
    const component = result.components[0];
    expect(component.name).toBe("CustomButton");
    expect(component.displayName).toBe("Custom Button");
    expect(component.category).toBe("atoms");
    expect(component.filePath).toBe("src/components/CustomButton.tsx");
    expect(component.props).toEqual([]);
  });
});

describe("createScannerOptions", () => {
  it("should create options with defaults", () => {
    const options = createScannerOptions("@mw/ui", "/path/to/package");
    expect(options.packageName).toBe("@mw/ui");
    expect(options.packagePath).toBe("/path/to/package");
    expect(options.include).toContain("**/components/**/*.tsx");
    expect(options.exclude).toContain("**/node_modules/**");
    expect(options.extractProps).toBe(true);
    expect(options.extractVariants).toBe(true);
  });

  it("should allow overriding defaults", () => {
    const options = createScannerOptions("@mw/ui", "/path", {
      include: ["custom/**/*.tsx"],
      extractProps: false,
    });
    expect(options.include).toEqual(["custom/**/*.tsx"]);
    expect(options.extractProps).toBe(false);
    expect(options.extractVariants).toBe(true); // Not overridden
  });
});
