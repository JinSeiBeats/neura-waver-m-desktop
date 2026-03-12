import React from "react";
import { cn } from "./utils";

export interface ErrorMessageProps {
  message: string;
  darkMode?: boolean;
  className?: string;
}

export function ErrorMessage({
  message,
  darkMode = false,
  className = "",
}: ErrorMessageProps) {
  if (!message) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-2 mt-1 text-sm",
        darkMode ? "text-red-400" : "text-red-600",
        className,
      )}
    >
      <span>{"\u26A0\uFE0F"}</span>
      <span>{message}</span>
    </div>
  );
}

export default ErrorMessage;
