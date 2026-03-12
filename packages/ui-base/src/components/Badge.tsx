import { cn } from "../lib/utils";

const variantStyles = {
  default:
    "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  success:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  warning:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  error:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  info:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  accent:
    "bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400",
};

const sizeStyles = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-xs",
};

export interface BadgeProps {
  variant?: keyof typeof variantStyles;
  size?: keyof typeof sizeStyles;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = "default",
  size = "md",
  dot = false,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            variant === "success" && "bg-green-500",
            variant === "warning" && "bg-yellow-500",
            variant === "error" && "bg-red-500",
            variant === "info" && "bg-blue-500",
            variant === "accent" && "bg-accent-500",
            variant === "default" && "bg-gray-500"
          )}
        />
      )}
      {children}
    </span>
  );
}
