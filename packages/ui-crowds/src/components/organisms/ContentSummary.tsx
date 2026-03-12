"use client";

import React from "react";
import { Edit2 } from "lucide-react";
import { cn } from "../../lib/utils";
import { ContentSelectionData } from "./ContentSelectionDialog";

export interface ContentSummaryProps {
  contentSelection?: ContentSelectionData;
  onEdit?: () => void;
  className?: string;
}

export const ContentSummary: React.FC<ContentSummaryProps> = ({
  contentSelection,
  onEdit,
  className,
}) => {
  if (!contentSelection) {
    return (
      <div
        className={cn(
          "p-4 border border-dashed border-border rounded-lg",
          className,
        )}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold mb-1">Content</h3>
            <p className="text-sm text-nav-accent-dim">
              No content selected yet
            </p>
          </div>
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-3 py-2 text-sm rounded-md border border-border hover:bg-muted transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Add Content
            </button>
          )}
        </div>
      </div>
    );
  }

  const getContentItems = () => {
    const items: Array<{ label: string; count: number }> = [];

    if (contentSelection.campaignType === "instagram") {
      // Instagram Posts
      if (contentSelection.instagramPosts?.photo) {
        items.push({
          label: "Photo Posts",
          count: contentSelection.instagramPosts.photo,
        });
      }
      if (contentSelection.instagramPosts?.video) {
        items.push({
          label: "Video Posts",
          count: contentSelection.instagramPosts.video,
        });
      }
      if (contentSelection.instagramPosts?.carousel) {
        items.push({
          label: "Carousel Posts",
          count: contentSelection.instagramPosts.carousel,
        });
      }

      // Instagram Reels
      if (contentSelection.instagramReels?.under30sec) {
        items.push({
          label: "Reel <30sec",
          count: contentSelection.instagramReels.under30sec,
        });
      }
      if (contentSelection.instagramReels?.between31And60sec) {
        items.push({
          label: "Reel 31-60sec",
          count: contentSelection.instagramReels.between31And60sec,
        });
      }
      if (contentSelection.instagramReels?.between61And90sec) {
        items.push({
          label: "Reel 61-90sec",
          count: contentSelection.instagramReels.between61And90sec,
        });
      }

      // Instagram Stories
      if (contentSelection.instagramStories?.photo) {
        items.push({
          label: "Story (photo)",
          count: contentSelection.instagramStories.photo,
        });
      }
      if (contentSelection.instagramStories?.video) {
        items.push({
          label: "Story (video)",
          count: contentSelection.instagramStories.video,
        });
      }
      if (contentSelection.instagramStories?.series) {
        items.push({
          label: "Story (series)",
          count: contentSelection.instagramStories.series,
        });
      }
      if (contentSelection.instagramStories?.bildRepost) {
        items.push({
          label: "Story (Bild repost)",
          count: contentSelection.instagramStories.bildRepost,
        });
      }
    } else if (contentSelection.campaignType === "ugc") {
      // UGC
      if (contentSelection.ugcVideos?.video) {
        items.push({
          label: "UGC Video",
          count: contentSelection.ugcVideos.video,
        });
      }
      if (contentSelection.ugcPhotos?.photo) {
        items.push({
          label: "UGC Photo",
          count: contentSelection.ugcPhotos.photo,
        });
      }
    }

    return items;
  };

  const contentItems = getContentItems();
  const campaignTypeLabel =
    contentSelection.campaignType === "instagram" ? "Instagram" : "UGC";

  return (
    <div
      className={cn("p-4 border border-border rounded-lg bg-card", className)}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold">Content</h3>
          <p className="text-xs text-nav-accent-dim mt-1">
            Campaign Type: {campaignTypeLabel}
          </p>
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md border border-border hover:bg-muted transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        )}
      </div>

      {contentItems.length > 0 ? (
        <div className="space-y-2">
          {contentItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-2 px-3 bg-muted/50 rounded-md"
            >
              <span className="text-sm">{item.label}</span>
              <span className="font-semibold text-sm">{item.count}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-nav-accent-dim">
          No specific content items selected
        </p>
      )}
    </div>
  );
};
