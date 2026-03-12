"use client";

import React from "react";
import { Users, Play, Briefcase } from "lucide-react";
import { CreatorCard, Creator } from "../molecules/CreatorCard";
import { JobCard, JobPosting } from "../molecules/JobCard";
import { ViewModeToggle, ViewMode } from "../molecules/ViewModeToggle";

export interface CreatorsListResponsiveProps {
  creators: Creator[];
  viewMode: ViewMode;
  loading: boolean;
  onCreatorClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  resultCount?: number;
  emptyStateMessage?: string;
  className?: string;
  displayType?: "creators" | "jobs";
  jobs?: JobPosting[];
  onJobClick?: (job: JobPosting) => void;
  onApply?: (jobId: string) => void;
  showApplyButton?: boolean;
}

export const CreatorsListResponsive: React.FC<CreatorsListResponsiveProps> = ({
  creators,
  viewMode,
  loading,
  onCreatorClick,
  onFavoriteToggle,
  onViewModeChange,
  resultCount,
  emptyStateMessage = "No creators found",
  className = "",
  displayType = "creators",
  jobs = [],
  onJobClick,
  onApply,
  showApplyButton = false,
}) => {
  const isJobsView = displayType === "jobs";
  const items = isJobsView ? jobs : creators;
  const itemCount = items.length;

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-64 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (itemCount === 0) {
    const EmptyIcon = isJobsView ? Briefcase : Users;
    const emptyTitle = isJobsView ? "No jobs found" : "No creators found";
    return (
      <div className={`text-center text-nav-accent-dim mt-8 ${className}`}>
        <EmptyIcon className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
        <h3 className="text-lg font-medium mb-2">{emptyTitle}</h3>
        <p className="text-sm">{emptyStateMessage}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* View Mode Header - Mobile optimized */}
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="text-xs md:text-sm text-nav-accent-dim font-medium">
          {resultCount !== undefined
            ? `${resultCount} result${resultCount !== 1 ? "s" : ""}`
            : isJobsView
              ? `${itemCount} job${itemCount !== 1 ? "s" : ""}`
              : `${itemCount} creator${itemCount !== 1 ? "s" : ""}`}
        </div>
        <div className="md:block hidden">
          <ViewModeToggle
            currentMode={viewMode}
            onModeChange={onViewModeChange}
            availableModes={["gallery", "list", "clips"]}
          />
        </div>
      </div>

      {/* Jobs View - Mobile-first grid */}
      {isJobsView && onJobClick && (
        <>
          {viewMode === "gallery" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4 w-full">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  variant="gallery"
                  onJobClick={onJobClick}
                  onFavoriteToggle={onFavoriteToggle}
                  onApply={onApply}
                  showApplyButton={showApplyButton}
                />
              ))}
            </div>
          )}

          {viewMode === "list" && (
            <div className="space-y-2 md:space-y-3">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  variant="list"
                  onJobClick={onJobClick}
                  onFavoriteToggle={onFavoriteToggle}
                  onApply={onApply}
                  showApplyButton={showApplyButton}
                />
              ))}
            </div>
          )}

          {viewMode === "clips" && (
            <div className="text-center text-nav-accent-dim mt-8 px-4">
              <Play className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
              <h3 className="text-lg font-medium mb-2">Media View</h3>
              <p className="text-sm">
                Coming soon - job media preview functionality
              </p>
            </div>
          )}
        </>
      )}

      {/* Creators View - Mobile-first grid */}
      {!isJobsView && (
        <>
          {viewMode === "gallery" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4 w-full">
              {creators.map((creator) => (
                <CreatorCard
                  key={creator.id}
                  creator={creator}
                  variant="gallery"
                  onProfileClick={onCreatorClick}
                  onFavoriteToggle={onFavoriteToggle}
                />
              ))}
            </div>
          )}

          {viewMode === "list" && (
            <div className="space-y-2 md:space-y-3">
              {creators.map((creator) => (
                <CreatorCard
                  key={creator.id}
                  creator={creator}
                  variant="list"
                  onProfileClick={onCreatorClick}
                  onFavoriteToggle={onFavoriteToggle}
                />
              ))}
            </div>
          )}

          {viewMode === "clips" && (
            <div className="text-center text-nav-accent-dim mt-8 px-4">
              <Play className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
              <h3 className="text-lg font-medium mb-2">Clips View</h3>
              <p className="text-sm">Coming soon - creator video previews</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
