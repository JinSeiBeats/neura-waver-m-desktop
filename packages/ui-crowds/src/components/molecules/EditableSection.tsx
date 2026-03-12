"use client";

import React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

export interface EditableSectionProps {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  disabled?: boolean;
  className?: string;
}

export const EditableSection: React.FC<EditableSectionProps> = ({
  title,
  children,
  collapsible = false,
  defaultExpanded = true,
  disabled = false,
  className,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

  const toggleExpanded = () => {
    if (collapsible && !disabled) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div
      className={cn(
        "rounded-lg border bg-card overflow-hidden",
        disabled && "opacity-60",
        className,
      )}
    >
      <div
        onClick={toggleExpanded}
        className={cn(
          "flex items-center justify-between px-4 py-3 bg-muted/50",
          collapsible &&
            !disabled &&
            "cursor-pointer hover:bg-muted transition-colors",
        )}
      >
        <h3 className="font-semibold text-sm uppercase tracking-wide text-nav-accent-dim">
          {title}
        </h3>
        {collapsible && (
          <div className="text-nav-accent-dim">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
        )}
      </div>

      {isExpanded && <div className="p-4 space-y-4">{children}</div>}
    </div>
  );
};
