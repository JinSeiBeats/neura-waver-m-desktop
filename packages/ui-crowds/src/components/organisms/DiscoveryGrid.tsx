"use client";

import React, { useState } from "react";
import { Creator, ViewMode, FilterState } from "../molecules";
import { JobPosting } from "../molecules/JobCard";
import { DiscoveryControls } from "./DiscoveryControls";
import { CreatorsList } from "./CreatorsList";

export interface DiscoveryGridProps {
  creators: Creator[];
  loading?: boolean;
  onCreatorClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  className?: string;
  customToggle?: React.ReactNode;
  title?: string;
  showAdvancedFilters?: boolean;
  displayType?: "creators" | "jobs";
  jobs?: JobPosting[];
  onJobClick?: (job: JobPosting) => void;
  onApply?: (jobId: string) => void;
  showApplyButton?: boolean;
}

export const DiscoveryGrid: React.FC<DiscoveryGridProps> = ({
  creators,
  loading = false,
  onCreatorClick,
  onFavoriteToggle,
  className = "",
  customToggle,
  title = "Discovery",
  showAdvancedFilters = false,
  displayType = "creators",
  jobs = [],
  onJobClick,
  onApply,
  showApplyButton = false,
}) => {
  // Local state for view controls
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({});

  // Filter creators based on search and filters
  const filteredCreators = creators.filter((creator) => {
    // Search filter
    const matchesSearch =
      !searchQuery ||
      creator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creator.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creator.categories.some((cat) =>
        cat.toLowerCase().includes(searchQuery.toLowerCase()),
      );

    // Category filter
    const matchesCategory =
      !filters.categories?.length ||
      filters.categories.some((cat) => creator.categories.includes(cat));

    // Location filter
    const matchesLocation =
      !filters.location ||
      creator.city.toLowerCase().includes(filters.location.toLowerCase());

    // Followers filter
    const matchesFollowers =
      (!filters.minFollowers || creator.followers >= filters.minFollowers) &&
      (!filters.maxFollowers || creator.followers <= filters.maxFollowers);

    return (
      matchesSearch && matchesCategory && matchesLocation && matchesFollowers
    );
  });

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${className}`}>
      {/* Discovery Controls - Now includes Discovery header, search, results header, and view mode toggle */}
      <div className="flex-shrink-0 px-6 pt-6">
        <DiscoveryControls
          searchQuery={searchQuery}
          filters={filters}
          resultCount={filteredCreators.length}
          showSearchBar={false}
          onSearchChange={setSearchQuery}
          onFilterChange={setFilters}
          showAdvancedFilters={showAdvancedFilters}
          title={title}
          customToggle={customToggle}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </div>

      {/* Creators List Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <CreatorsList
          creators={filteredCreators}
          viewMode={viewMode}
          loading={loading}
          onCreatorClick={onCreatorClick}
          onFavoriteToggle={onFavoriteToggle}
          onViewModeChange={setViewMode}
          resultCount={filteredCreators.length}
          displayType={displayType}
          jobs={jobs}
          onJobClick={onJobClick}
          onApply={onApply}
          showApplyButton={showApplyButton}
        />
      </div>
    </div>
  );
};
