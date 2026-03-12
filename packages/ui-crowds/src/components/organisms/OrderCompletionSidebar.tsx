"use client";

import React from "react";
import { CompletionChecklistItem } from "../molecules/CompletionChecklistItem";
import { cn } from "../../lib/utils";

export interface ChecklistItem {
  id: string;
  label: string;
  isCompleted: boolean;
  isRequired?: boolean;
}

export interface OrderCompletionSidebarProps {
  items: ChecklistItem[];
  onItemClick?: (itemId: string) => void;
  className?: string;
}

export const OrderCompletionSidebar: React.FC<OrderCompletionSidebarProps> = ({
  items,
  onItemClick,
  className,
}) => {
  const totalItems = items.length;
  const completedItems = items.filter((item) => item.isCompleted).length;
  const completionPercentage =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div
      className={cn(
        "h-full overflow-y-auto scrollbar-hide border-l bg-card",
        className,
      )}
    >
      <div className="sticky top-0 bg-card border-b p-4 space-y-3 z-10">
        <h2 className="font-semibold text-lg">Completion Checklist</h2>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-nav-accent-dim">Progress</span>
            <span className="font-medium">
              {completedItems} / {totalItems} ({completionPercentage}%)
            </span>
          </div>

          <div className="relative w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                "absolute left-0 top-0 h-full transition-all duration-300 ease-out",
                completionPercentage === 100 ? "bg-green-500" : "bg-primary",
              )}
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="p-4 space-y-1">
        {items.map((item) => (
          <CompletionChecklistItem
            key={item.id}
            label={item.label}
            isCompleted={item.isCompleted}
            isRequired={item.isRequired}
            onClick={onItemClick ? () => onItemClick(item.id) : undefined}
          />
        ))}

        {items.length === 0 && (
          <div className="text-center py-8 text-nav-accent-dim text-sm">
            No checklist items available
          </div>
        )}
      </div>

      {completionPercentage === 100 && (
        <div className="sticky bottom-0 bg-green-50 dark:bg-green-950/30 border-t border-green-200 dark:border-green-800 p-4">
          <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
            <svg
              className="w-5 h-5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium text-sm">All items completed!</span>
          </div>
        </div>
      )}
    </div>
  );
};
