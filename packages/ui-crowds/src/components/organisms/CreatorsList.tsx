"use client";

import React from "react";
import { Users, Play, Briefcase } from "lucide-react";
import {
  CreatorCard,
  Creator,
  JobCard,
  JobPosting,
  ViewMode,
} from "../molecules";
import { Separator } from "../atoms";

export interface CreatorsListProps {
  creators: Creator[];
  viewMode: ViewMode;
  loading: boolean;
  onCreatorClick: (creator: Creator) => void;
  onFavoriteToggle: (creatorId: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  resultCount?: number;
  emptyStateMessage?: string;
  className?: string;
  displayType?: "creators" | "jobs"; // New prop to determine what to display
  jobs?: JobPosting[]; // New prop for job postings
  onJobClick?: (job: JobPosting) => void; // New prop for job click handler
  onApply?: (jobId: string) => void; // New prop for job apply action
  showApplyButton?: boolean; // New prop to show Apply button for jobs
}

export const CreatorsList: React.FC<CreatorsListProps> = ({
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
        <p>{emptyStateMessage}</p>
      </div>
    );
  }

  return (
    <div className={`pt-4 ${className}`}>
      {/* Results Section Container */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        {/* Results Header */}
        <div className="px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">Ergebnisse</h1>
          <span className="text-sm text-nav-accent-dim font-bold whitespace-nowrap">
            {resultCount !== undefined ? resultCount : itemCount} Ergebnisse
          </span>
        </div>

        <div className="px-6">
          <Separator />
        </div>

        {/* Results Content */}
        <div className="px-6 py-2">
          {/* Jobs View */}
          {isJobsView && onJobClick && (
            <>
              {viewMode === "gallery" && (
                <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 w-full">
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
                <div className="space-y-3">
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
                <div className="text-center text-nav-accent-dim mt-8">
                  <Play className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
                  <h3 className="text-lg font-medium mb-2">Media View</h3>
                  <p>Coming soon - job media preview functionality</p>
                </div>
              )}
            </>
          )}

          {/* Creators View */}
          {!isJobsView && (
            <>
              {viewMode === "gallery" && (
                <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 w-full">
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
                <div className="space-y-3">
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
                <div className="text-center text-nav-accent-dim mt-8">
                  <Play className="w-12 h-12 mx-auto mb-4 text-nav-accent-dim" />
                  <h3 className="text-lg font-medium mb-2">Clips View</h3>
                  <p>Coming soon - video preview functionality</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
