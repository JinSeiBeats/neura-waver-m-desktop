"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import { computeSuggestions, shouldShowQuickStart } from "@mw/shared-lib/guided-flow-utils";
import { GuidedFlowProgress } from "./GuidedFlowProgress";
import { GuidedFlowQuickStart } from "./GuidedFlowQuickStart";
import { GuidedFlowAreaSelect } from "./GuidedFlowAreaSelect";
import { GuidedFlowDestSelect } from "./GuidedFlowDestSelect";
import type { FlowCategory, FlowQuickAction, GuidedFlowTranslations } from "./types";
import type { AdminNavItem } from "@mw/shared-lib/types/admin";

interface GuidedFlowContainerProps {
  categories: FlowCategory[];
  navItems: AdminNavItem[];
  locale: string;
  translations: GuidedFlowTranslations;
  userName?: string;
  quickActions?: FlowQuickAction[];
}

type AnimDirection = "forward" | "backward";

const isEditableTarget = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
};

export function GuidedFlowContainer({
  categories,
  navItems,
  locale,
  translations,
  userName,
  quickActions,
}: GuidedFlowContainerProps) {
  const router = useRouter();
  const { flowSelections, addFlowSelection, addRecentPage, recentPages } = useAdminNavStore();

  const suggestions = computeSuggestions(flowSelections, navItems, recentPages);
  const hasQuickStart = shouldShowQuickStart(flowSelections) && suggestions.length > 0;

  const [step, setStep] = useState(hasQuickStart ? 0 : 1);
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string | null>(null);
  const [animDirection, setAnimDirection] = useState<AnimDirection>("forward");
  const [isAnimating, setIsAnimating] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [filterText, setFilterText] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  const selectedCategory = selectedCategoryKey
    ? categories.find((c) => c.key === selectedCategoryKey) || null
    : null;

  // Reset keyboard state on step change
  useEffect(() => {
    setFocusedIndex(0);
    setFilterText("");
  }, [step]);

  const animateTransition = useCallback(
    (direction: AnimDirection, newStep: number, cb?: () => void) => {
      setAnimDirection(direction);
      setIsAnimating(true);
      requestAnimationFrame(() => {
        setTimeout(() => {
          requestAnimationFrame(() => {
            setStep(newStep);
            cb?.();
            setIsAnimating(false);
          });
        }, 280);
      });
    },
    []
  );

  const handleCategorySelect = useCallback(
    (categoryKey: string) => {
      setSelectedCategoryKey(categoryKey);
      animateTransition("forward", 2);
    },
    [animateTransition]
  );

  const handleDestSelect = useCallback(
    (destKey: string, href: string) => {
      if (selectedCategoryKey) {
        addFlowSelection({ categoryKey: selectedCategoryKey, destKey });
      }

      // Find the nav item to record as recent page
      const item = navItems.find((n) => n.key === destKey);
      if (item) {
        addRecentPage({
          key: item.key,
          href: item.href,
          label: item.label,
          iconName: item.iconName,
          folderLabel: item.folderLabel,
        });
      }

      router.push(href);
    },
    [selectedCategoryKey, addFlowSelection, addRecentPage, navItems, router]
  );

  const handleQuickStartSelect = useCallback(
    (destKey: string, href: string) => {
      // Find which category this destination belongs to
      const category = categories.find((c) =>
        c.items.some((item) => item.key === destKey)
      );
      if (category) {
        addFlowSelection({ categoryKey: category.key, destKey });
      }

      const item = navItems.find((n) => n.key === destKey);
      if (item) {
        addRecentPage({
          key: item.key,
          href: item.href,
          label: item.label,
          iconName: item.iconName,
          folderLabel: item.folderLabel,
        });
      }

      router.push(href);
    },
    [categories, addFlowSelection, addRecentPage, navItems, router]
  );

  const handleBack = useCallback(() => {
    if (step === 2) {
      animateTransition("backward", 1);
      setSelectedCategoryKey(null);
    } else if (step === 1 && hasQuickStart) {
      animateTransition("backward", 0);
    }
  }, [step, hasQuickStart, animateTransition]);

  const handleExploreMore = useCallback(() => {
    animateTransition("forward", 1);
  }, [animateTransition]);

  // Helper: get visible (filtered) items for the current step
  const getVisibleItems = useCallback(() => {
    const q = filterText.toLowerCase();
    if (step === 0) return suggestions;
    if (step === 1) {
      if (!filterText) return categories;
      return categories.filter((cat) =>
        cat.titleKey.toLowerCase().includes(q) ||
        cat.items.some((item) => item.label.toLowerCase().includes(q))
      );
    }
    if (step === 2 && selectedCategory) {
      if (!filterText) return selectedCategory.items;
      return selectedCategory.items.filter((item) =>
        item.label.toLowerCase().includes(q)
      );
    }
    return [];
  }, [step, filterText, suggestions, categories, selectedCategory]);

  // Compute the column count for arrow key grid navigation
  const getColumnCount = useCallback((): number => {
    if (step === 0) return 3; // QuickStart: lg:grid-cols-3
    if (step === 1) return 3; // AreaSelect: lg:grid-cols-3
    if (step === 2) return 2; // DestSelect: sm:grid-cols-2
    return 1;
  }, [step]);

  // Confirm the currently focused item
  const confirmFocusedAt = useCallback((idx: number) => {
    const visible = getVisibleItems();
    if (visible.length === 0 || idx >= visible.length) return;

    if (step === 0) {
      const suggestion = visible[idx] as (typeof suggestions)[number];
      handleQuickStartSelect(suggestion.item.key, suggestion.item.href);
    } else if (step === 1) {
      const cat = visible[idx] as FlowCategory;
      handleCategorySelect(cat.key);
    } else if (step === 2) {
      const item = visible[idx] as AdminNavItem;
      handleDestSelect(item.key, item.href);
    }
  }, [step, getVisibleItems, handleQuickStartSelect, handleCategorySelect, handleDestSelect]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;

      const cols = getColumnCount();
      const visibleCount = getVisibleItems().length;

      switch (e.key) {
        case "ArrowRight": {
          e.preventDefault();
          setFocusedIndex((prev) => Math.min(prev + 1, visibleCount - 1));
          return;
        }
        case "ArrowLeft": {
          e.preventDefault();
          setFocusedIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        case "ArrowDown": {
          e.preventDefault();
          setFocusedIndex((prev) => Math.min(prev + cols, visibleCount - 1));
          return;
        }
        case "ArrowUp": {
          e.preventDefault();
          setFocusedIndex((prev) => Math.max(prev - cols, 0));
          return;
        }
        case "Enter": {
          e.preventDefault();
          confirmFocusedAt(focusedIndex);
          return;
        }
        case "Escape": {
          e.preventDefault();
          if (filterText) {
            setFilterText("");
          } else {
            handleBack();
          }
          return;
        }
        case "Backspace": {
          e.preventDefault();
          if (filterText) {
            setFilterText((prev) => prev.slice(0, -1));
          } else {
            handleBack();
          }
          return;
        }
        case "/": {
          e.preventDefault();
          // Activate filter mode — filterText is already reactive
          return;
        }
      }

      // Number keys 1-9 to directly select Nth visible item
      if (e.key >= "1" && e.key <= "9" && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < visibleCount) {
          e.preventDefault();
          setFocusedIndex(idx);
          // Brief delay so the focus ring is visible before navigation
          setTimeout(() => {
            confirmFocusedAt(idx);
          }, 80);
        }
        return;
      }

      // Alphanumeric type-to-filter (no modifier keys)
      if (
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        /^[a-zA-Z0-9 ]$/.test(e.key)
      ) {
        e.preventDefault();
        setFilterText((prev) => prev + e.key);
        setFocusedIndex(0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    step, filterText, focusedIndex, getVisibleItems, getColumnCount,
    confirmFocusedAt, handleBack,
  ]);

  const greeting = userName
    ? translations.greeting.replace("{name}", userName)
    : translations.greeting.replace(/,?\s*\{name\}/, "").trim();

  // Determine animation CSS class
  const getAnimClass = () => {
    if (!isAnimating) return "";
    return animDirection === "forward"
      ? "flow-step-exit-left"
      : "flow-step-exit-right";
  };

  const getEnterClass = () => {
    return animDirection === "forward"
      ? "flow-step-enter-right"
      : "flow-step-enter-left";
  };

  // The effective step for the progress indicator
  const progressStep = step === 0 ? 0 : step === 1 ? 1 : 2;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-0 py-4" data-zen-onboard="flow">
      <GuidedFlowProgress
        currentStep={progressStep}
        totalSteps={3}
        labels={translations.stepLabels}
      />

      <div
        ref={contentRef}
        className={`relative min-h-[300px] sm:min-h-[400px] ${isAnimating ? getAnimClass() : getEnterClass()}`}
      >
        {filterText && (
          <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-accent-500/10 dark:bg-accent-400/10 text-accent-600 dark:text-accent-400 text-sm font-mono z-10">
            {filterText}<span className="animate-pulse">_</span>
          </div>
        )}

        {step === 0 && (
          <GuidedFlowQuickStart
            suggestions={suggestions}
            greeting={translations.greetingReturn}
            exploreMoreLabel={translations.exploreMore}
            quickActions={quickActions}
            onSelect={handleQuickStartSelect}
            onExploreMore={handleExploreMore}
            focusedIndex={focusedIndex}
            onFocusChange={setFocusedIndex}
          />
        )}

        {step === 1 && (
          <GuidedFlowAreaSelect
            categories={categories}
            title={greeting}
            itemCountLabel={translations.itemCount}
            emptyLabel={translations.noAreasAvailable}
            onSelect={handleCategorySelect}
            focusedIndex={focusedIndex}
            onFocusChange={setFocusedIndex}
            filterText={filterText}
          />
        )}

        {step === 2 && selectedCategory && (
          <GuidedFlowDestSelect
            category={selectedCategory}
            title={translations.whereIn.replace("{area}", selectedCategory.titleKey)}
            backLabel={translations.back}
            emptyLabel={translations.noPagesAvailable}
            onSelect={handleDestSelect}
            onBack={handleBack}
            focusedIndex={focusedIndex}
            onFocusChange={setFocusedIndex}
            filterText={filterText}
          />
        )}
      </div>
    </div>
  );
}
