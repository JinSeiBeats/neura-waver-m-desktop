import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "./utils";

export interface TagListProps {
  tags: string[];
  label?: string;
  icon?: LucideIcon;
  variant?: "default" | "secondary" | "outline";
  size?: "sm" | "md";
  maxDisplay?: number;
  className?: string;
}

/**
 * Atom: TagList
 * Displays a list of tags with optional label and icon
 */
export const TagList: React.FC<TagListProps> = ({
  tags,
  label,
  icon: Icon,
  variant = "default",
  size = "sm",
  maxDisplay,
  className,
}) => {
  const displayTags = maxDisplay ? tags.slice(0, maxDisplay) : tags;
  const remainingCount =
    maxDisplay && tags.length > maxDisplay ? tags.length - maxDisplay : 0;

  const getVariantClasses = () => {
    switch (variant) {
      case "secondary":
        return "bg-secondary text-secondary-foreground hover:bg-secondary/80";
      case "outline":
        return "border border-border bg-background text-foreground hover:bg-accent";
      default:
        return "bg-primary/10 text-primary hover:bg-primary/20";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "md":
        return "px-3 py-1.5 text-sm";
      default:
        return "px-2 py-1 text-xs";
    }
  };

  if (!tags || tags.length === 0) return null;

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          {Icon && <Icon className="w-4 h-4" />}
          {label}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {displayTags.map((tag, index) => (
          <span
            key={index}
            className={cn(
              "inline-flex items-center rounded-full font-medium transition-colors",
              getVariantClasses(),
              getSizeClasses(),
            )}
          >
            {tag}
          </span>
        ))}
        {remainingCount > 0 && (
          <span
            className={cn(
              "inline-flex items-center rounded-full font-medium text-nav-accent-dim",
              getSizeClasses(),
            )}
          >
            +{remainingCount} more
          </span>
        )}
      </div>
    </div>
  );
};
