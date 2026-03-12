import React from "react";
import { Clock } from "lucide-react";
import { cn } from "../../lib/utils";

export interface ApplicationPendingProps {
  className?: string;
  size?: "sm" | "default" | "lg";
}

/**
 * Atom: ApplicationPending
 * Displays a status indicator for pending job applications
 */
export const ApplicationPending: React.FC<ApplicationPendingProps> = ({
  className = "",
  size = "default",
}) => {
  const sizeClasses = {
    sm: "h-8 px-3 text-xs",
    default: "h-9 px-4 py-2",
    lg: "h-10 px-8",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium",
        "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
        "border border-amber-200 dark:border-amber-800",
        "cursor-default",
        sizeClasses[size],
        className,
      )}
    >
      <Clock className="w-4 h-4" />
      <span>Application Pending</span>
    </div>
  );
};
