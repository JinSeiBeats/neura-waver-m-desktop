import { cn } from "@mw/shared-lib/utils";

const paddingStyles = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: keyof typeof paddingStyles;
}

export function Card({ children, className, padding = "lg" }: CardProps) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-primary-800 rounded-xl shadow-sm border border-gray-100 dark:border-primary-700",
        paddingStyles[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-b border-gray-100 dark:border-primary-700",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn("p-6", className)}>{children}</div>;
}

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-t border-gray-100 dark:border-primary-700",
        className
      )}
    >
      {children}
    </div>
  );
}
