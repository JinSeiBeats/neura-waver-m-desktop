"use client";

import React from "react";
import {
  SearchFilterBar,
  FilterState,
  ViewModeToggle,
  ViewMode,
} from "../molecules";

export interface DiscoveryControlsProps {
  searchQuery: string;
  filters?: FilterState;
  resultCount: number;
  showSearchBar?: boolean;
  onSearchChange: (query: string) => void;
  onFilterChange?: (filters: FilterState) => void;
  showAdvancedFilters?: boolean;
  title?: string;
  subtitle?: string;
  customToggle?: React.ReactNode;
  className?: string;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
}

export const DiscoveryControls: React.FC<DiscoveryControlsProps> = ({
  searchQuery,
  filters,
  resultCount,
  showSearchBar = true,
  onSearchChange,
  onFilterChange,
  showAdvancedFilters = false,
  title = "Discovery",
  subtitle,
  customToggle,
  className = "",
  viewMode = "gallery",
  onViewModeChange,
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {/* Top Section - Discovery Header */}
      <div className="bg-card border border-border rounded-lg p-sm flex items-center">
        <h2 className="text-xl font-semibold text-foreground flex-1">
          {title}
        </h2>
        <div className="flex-2">
          {onViewModeChange && (
            <ViewModeToggle
              currentMode={viewMode}
              onModeChange={onViewModeChange}
              availableModes={["gallery", "list", "clips"]}
            />
          )}
        </div>
      </div>

      {/* Search Section */}
      {showSearchBar && (
        <div className="bg-card border border-border rounded-lg p-xs flex items-center">
          <div className="px-0 w-100">
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              filters={filters}
              onFilterChange={onFilterChange}
              showAdvancedFilters={showAdvancedFilters}
              placeholder="Search creators..."
            />
          </div>
        </div>
      )}
    </div>
  );
};
