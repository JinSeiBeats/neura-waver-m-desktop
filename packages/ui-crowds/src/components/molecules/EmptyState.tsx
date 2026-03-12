"use client";

import React from "react";
import { type LucideIcon } from "lucide-react";
import { Text, CustomButton as Button } from "../atoms";
import { cn } from "../../lib/utils";

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  darkMode?: boolean;
  className?: string;
}

export function EmptyState({
  icon: IconComponent,
  title,
  description,
  actionLabel,
  onAction,
  darkMode = false,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "text-center py-12",
        darkMode ? "text-gray-400" : "text-gray-500",
        className,
      )}
    >
      <div className="flex justify-center mb-4">
        <IconComponent
          size={48}
          className={darkMode ? "text-gray-600" : "text-gray-400"}
        />
      </div>
      <Text variant="h3" weight="medium" darkMode={darkMode} className="mb-2">
        {title}
      </Text>
      {description && (
        <Text variant="body" darkMode={darkMode}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
