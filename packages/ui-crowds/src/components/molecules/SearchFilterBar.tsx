"use client";

import React from "react";
import { Search } from "lucide-react";

export interface FilterState {
  categories?: string[];
  location?: string;
  minFollowers?: number;
  maxFollowers?: number;
  platforms?: string[];
  priceRange?: {
    min: number;
    max: number;
  };
}

export interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters?: FilterState;
  onFilterChange?: (filters: FilterState) => void;
  placeholder?: string;
  showAdvancedFilters?: boolean;
  className?: string;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  filters,
  onFilterChange,
  placeholder = "Search creators...",
  showAdvancedFilters = false,
  className = "",
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-nav-accent-dim" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-ring"
        />
      </div>

      {/* Advanced Filters (expandable) */}
      {showAdvancedFilters && filters && onFilterChange && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Categories
            </label>
            <select
              value={filters.categories?.[0] || ""}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  categories: e.target.value ? [e.target.value] : [],
                })
              }
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background"
            >
              <option value="">All Categories</option>
              <option value="Fashion">Fashion</option>
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Tech">Tech</option>
              <option value="Lifestyle">Lifestyle</option>
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Location
            </label>
            <input
              type="text"
              placeholder="City or region"
              value={filters.location || ""}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  location: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background"
            />
          </div>

          {/* Followers Range */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Min Followers
            </label>
            <select
              value={filters.minFollowers || ""}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  minFollowers: e.target.value
                    ? parseInt(e.target.value)
                    : undefined,
                })
              }
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background"
            >
              <option value="">Any</option>
              <option value="1000">1K+</option>
              <option value="10000">10K+</option>
              <option value="50000">50K+</option>
              <option value="100000">100K+</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
