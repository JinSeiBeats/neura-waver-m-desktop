"use client";

import { useState } from "react";

interface Component {
  name: string;
  category: "atoms" | "molecules" | "organisms" | "templates";
}

interface ComponentTreeProps {
  /** List of components */
  components: Component[];
  /** Currently selected component name */
  selectedComponent: string;
  /** Callback when component is selected */
  onSelectComponent: (name: string) => void;
  /** Initial expanded categories */
  initialExpanded?: string[];
}

const CATEGORY_LABELS = {
  atoms: "Atoms",
  molecules: "Molecules",
  organisms: "Organisms",
  templates: "Templates",
};

/**
 * Tree navigation for components organized by category
 */
export function ComponentTree({
  components,
  selectedComponent,
  onSelectComponent,
  initialExpanded = ["atoms", "molecules"],
}: ComponentTreeProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(initialExpanded)
  );

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  // Group components by category
  const grouped = components.reduce(
    (acc, component) => {
      if (!acc[component.category]) {
        acc[component.category] = [];
      }
      acc[component.category].push(component);
      return acc;
    },
    {} as Record<string, Component[]>
  );

  return (
    <nav className="py-2">
      {(["atoms", "molecules", "organisms", "templates"] as const).map(
        (category) => {
          const categoryComponents = grouped[category] || [];
          if (categoryComponents.length === 0) return null;

          const isExpanded = expandedCategories.has(category);

          return (
            <div key={category}>
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
              >
                <span>{isExpanded ? "▼" : "▶"}</span>
                <span>{CATEGORY_LABELS[category]}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {categoryComponents.length}
                </span>
              </button>

              {isExpanded && (
                <div className="ml-4">
                  {categoryComponents.map((component) => (
                    <button
                      key={component.name}
                      onClick={() => onSelectComponent(component.name)}
                      className={`w-full text-left px-4 py-1.5 text-sm transition-colors ${
                        selectedComponent === component.name
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent"
                      }`}
                    >
                      {component.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        }
      )}
    </nav>
  );
}
