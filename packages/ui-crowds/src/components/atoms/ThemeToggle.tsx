import React from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "./IconButton";

export interface ThemeToggleProps {
  isDark?: boolean;
  onToggle?: (theme: "light" | "dark" | "system") => void;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  isDark = false,
  onToggle,
  className,
}) => {
  const handleToggle = () => {
    if (onToggle) {
      // For now, just toggle between light and dark
      onToggle(isDark ? "light" : "dark");
    }
  };

  return (
    <IconButton
      icon={isDark ? <Sun /> : <Moon />}
      onClick={handleToggle}
      ariaLabel={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={className}
    />
  );
};
