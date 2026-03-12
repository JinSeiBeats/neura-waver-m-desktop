"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export interface CompletionChecklistItemProps {
  label: string;
  isCompleted: boolean;
  isRequired?: boolean;
  onClick?: () => void;
  className?: string;
}

export const CompletionChecklistItem: React.FC<
  CompletionChecklistItemProps
> = ({ label, isCompleted, isRequired = false, onClick, className }) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 p-2 rounded-md transition-colors",
        onClick && "cursor-pointer hover:bg-muted/50",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-5 h-5 rounded border-2 flex-shrink-0 transition-all",
          isCompleted
            ? "bg-primary border-primary"
            : "border-muted-foreground/30 hover:border-primary",
        )}
      >
        {isCompleted && <Check className="w-3 h-3 text-white" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-sm transition-colors",
              isCompleted
                ? "text-nav-accent-dim line-through"
                : "text-nav-accent-dim",
            )}
          >
            {label}
          </span>
          {isRequired && (
            <span className="text-xs text-destructive font-medium">
              Required
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
