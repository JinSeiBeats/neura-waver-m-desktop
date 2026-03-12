"use client";

import React from "react";
import { GalleryHorizontalEnd, List, Play } from "lucide-react";
import { Label } from "../atoms";

export type ViewMode = "gallery" | "list" | "clips";

export interface ViewModeToggleProps {
  currentMode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  availableModes?: ViewMode[];
  className?: string;
}

export const ViewModeToggle: React.FC<ViewModeToggleProps> = ({
  currentMode,
  onModeChange,
  availableModes = ["gallery", "list", "clips"],
  className = "",
}) => {
  const modeConfig = {
    gallery: { icon: GalleryHorizontalEnd, label: "Gallery" },
    list: { icon: List, label: "List" },
    clips: { icon: Play, label: "Clips" },
  };

  return (
    <div
      className={`flex items-center gap-1 p-1 border border-nav-accent/65 rounded-lg transition-all duration-300 ${className}`}
    >
      {availableModes.map((mode) => {
        const { icon: Icon, label } = modeConfig[mode];
        const isActive = currentMode === mode;

        return (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-primary text-white shadow-sm"
                : "text-nav-accent/65 hover:text-nav-accent"
            }`}
            title={label}
          >
            <Icon className="w-4 h-4" />
            <Label>{label}</Label>
          </button>
        );
      })}
    </div>
  );
};
