"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export interface OrderStep {
  id: string;
  label: string;
  isCompleted: boolean;
}

export interface OrderStepsSidebarProps {
  steps: OrderStep[];
  onStepClick?: (stepId: string) => void;
  onClearAll?: () => void;
  className?: string;
}

export const OrderStepsSidebar: React.FC<OrderStepsSidebarProps> = ({
  steps,
  onStepClick,
  onClearAll,
  className,
}) => {
  return (
    <div className={cn("p-6 bg-card rounded-lg border h-fit", className)}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-lg">Schritte</h2>
        {onClearAll && (
          <button
            onClick={onClearAll}
            className="text-sm text-nav-accent-dim hover:text-foreground transition-colors"
          >
            alle löschen
          </button>
        )}
      </div>

      <div className="space-y-3">
        {steps.map((step) => (
          <div
            key={step.id}
            onClick={() => onStepClick?.(step.id)}
            className={cn(
              "flex items-center gap-3 p-2 rounded-md transition-colors",
              onStepClick && "cursor-pointer hover:bg-muted/50",
            )}
          >
            <div
              className={cn(
                "flex items-center justify-center w-5 h-5 rounded border-2 flex-shrink-0 transition-all",
                step.isCompleted
                  ? "bg-green-500 border-green-500"
                  : "border-muted-foreground/30",
              )}
            >
              {step.isCompleted && <Check className="w-3 h-3 text-white" />}
            </div>

            <span
              className={cn(
                "text-sm transition-colors",
                step.isCompleted ? "text-nav-accent-dim" : "text-foreground",
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
