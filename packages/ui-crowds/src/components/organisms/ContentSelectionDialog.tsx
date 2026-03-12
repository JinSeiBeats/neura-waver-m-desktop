"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";

export interface ContentSelectionData {
  campaignType: "instagram" | "ugc";
  instagramPosts?: {
    photo?: number;
    video?: number;
    carousel?: number;
  };
  instagramReels?: {
    under30sec?: number;
    between31And60sec?: number;
    between61And90sec?: number;
  };
  instagramStories?: {
    photo?: number;
    video?: number;
    series?: number;
    bildRepost?: number;
  };
  ugcVideos?: {
    video?: number;
  };
  ugcPhotos?: {
    photo?: number;
  };
}

export interface ContentSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (content: ContentSelectionData) => void;
  initialData?: ContentSelectionData;
  className?: string;
}

export const ContentSelectionDialog: React.FC<ContentSelectionDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  className,
}) => {
  const [campaignType, setCampaignType] = useState<"instagram" | "ugc">(
    initialData?.campaignType || "instagram",
  );

  // Instagram Posts state
  const [photoCount, setPhotoCount] = useState(
    initialData?.instagramPosts?.photo || 0,
  );
  const [videoCount, setVideoCount] = useState(
    initialData?.instagramPosts?.video || 0,
  );
  const [carouselCount, setCarouselCount] = useState(
    initialData?.instagramPosts?.carousel || 0,
  );

  // Instagram Reels state
  const [reel30Count, setReel30Count] = useState(
    initialData?.instagramReels?.under30sec || 0,
  );
  const [reel60Count, setReel60Count] = useState(
    initialData?.instagramReels?.between31And60sec || 0,
  );
  const [reel90Count, setReel90Count] = useState(
    initialData?.instagramReels?.between61And90sec || 0,
  );

  // Instagram Stories state
  const [storyPhotoCount, setStoryPhotoCount] = useState(
    initialData?.instagramStories?.photo || 0,
  );
  const [storyVideoCount, setStoryVideoCount] = useState(
    initialData?.instagramStories?.video || 0,
  );
  const [storySeriesCount, setStorySeriesCount] = useState(
    initialData?.instagramStories?.series || 0,
  );
  const [storyRepostCount, setStoryRepostCount] = useState(
    initialData?.instagramStories?.bildRepost || 0,
  );

  // UGC state
  const [ugcVideoCount, setUgcVideoCount] = useState(
    initialData?.ugcVideos?.video || 0,
  );
  const [ugcPhotoCount, setUgcPhotoCount] = useState(
    initialData?.ugcPhotos?.photo || 0,
  );

  const handleSave = () => {
    const contentData: ContentSelectionData = {
      campaignType,
      ...(campaignType === "instagram" && {
        instagramPosts: {
          ...(photoCount > 0 && { photo: photoCount }),
          ...(videoCount > 0 && { video: videoCount }),
          ...(carouselCount > 0 && { carousel: carouselCount }),
        },
        instagramReels: {
          ...(reel30Count > 0 && { under30sec: reel30Count }),
          ...(reel60Count > 0 && { between31And60sec: reel60Count }),
          ...(reel90Count > 0 && { between61And90sec: reel90Count }),
        },
        instagramStories: {
          ...(storyPhotoCount > 0 && { photo: storyPhotoCount }),
          ...(storyVideoCount > 0 && { video: storyVideoCount }),
          ...(storySeriesCount > 0 && { series: storySeriesCount }),
          ...(storyRepostCount > 0 && { bildRepost: storyRepostCount }),
        },
      }),
      ...(campaignType === "ugc" && {
        ugcVideos: {
          ...(ugcVideoCount > 0 && { video: ugcVideoCount }),
        },
        ugcPhotos: {
          ...(ugcPhotoCount > 0 && { photo: ugcPhotoCount }),
        },
      }),
    };

    onSave(contentData);
    onClose();
  };

  const CounterControl = ({
    value,
    onChange,
    label,
  }: {
    value: number;
    onChange: (val: number) => void;
    label: string;
  }) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-8 h-8 flex items-center justify-center border border-border rounded hover:bg-muted"
        >
          −
        </button>
        <span className="w-8 text-center">{value}</span>
        <button
          onClick={() => onChange(value + 1)}
          className="w-8 h-8 flex items-center justify-center border border-border rounded hover:bg-muted"
        >
          +
        </button>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        className,
      )}
    >
      {/* Backdrop - force rebuild */}
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      {/* Dialog */}
      <div
        className="relative bg-card rounded-lg shadow-lg w-full max-w-2xl flex flex-col border-2 border-secondary"
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold">Content</h2>
            <p className="text-sm text-nav-accent-dim">
              Wonach suchst du in deiner Kampagne?
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-nav-accent-dim hover:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4" style={{ minHeight: 0 }}>
          {/* Campaign Type Selection */}
          <div className="mb-6 p-4 border border-dashed border-border rounded-lg">
            <h3 className="font-semibold mb-3">Kampagnentyp</h3>
            <div className="flex gap-4">
              <label className="flex-1 cursor-pointer">
                <div
                  className={cn(
                    "p-4 border-2 rounded-lg transition-colors",
                    campaignType === "instagram"
                      ? "border-primary bg-primary/10"
                      : "border-border",
                  )}
                >
                  <input
                    type="radio"
                    checked={campaignType === "instagram"}
                    onChange={() => setCampaignType("instagram")}
                    className="mr-2"
                  />
                  <span className="font-medium">Instagram</span>
                  <p className="text-xs text-nav-accent-dim mt-1">
                    Online only - no creator visit required
                  </p>
                </div>
              </label>
              <label className="flex-1 cursor-pointer">
                <div
                  className={cn(
                    "p-4 border-2 rounded-lg transition-colors",
                    campaignType === "ugc"
                      ? "border-primary bg-primary/10"
                      : "border-border",
                  )}
                >
                  <input
                    type="radio"
                    checked={campaignType === "ugc"}
                    onChange={() => setCampaignType("ugc")}
                    className="mr-2"
                  />
                  <span className="font-medium">UGC</span>
                  <p className="text-xs text-nav-accent-dim mt-1">
                    Online only - no creator visit required
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Instagram Content */}
          {campaignType === "instagram" && (
            <div className="space-y-6">
              {/* Instagram Posts */}
              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">📷</span> Instagram Posts
                </h3>
                <CounterControl
                  value={photoCount}
                  onChange={setPhotoCount}
                  label="Photo Posts"
                />
                <CounterControl
                  value={videoCount}
                  onChange={setVideoCount}
                  label="Video Posts"
                />
                <CounterControl
                  value={carouselCount}
                  onChange={setCarouselCount}
                  label="Carousel Posts"
                />
              </div>

              {/* Instagram Reels */}
              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">🎬</span> Instagram Reels
                </h3>
                <CounterControl
                  value={reel30Count}
                  onChange={setReel30Count}
                  label="Reel <30sec"
                />
                <CounterControl
                  value={reel60Count}
                  onChange={setReel60Count}
                  label="Reel 31-60sec"
                />
                <CounterControl
                  value={reel90Count}
                  onChange={setReel90Count}
                  label="Reel 61-90sec"
                />
              </div>

              {/* Instagram Stories */}
              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">📱</span> Instagram Stories
                </h3>
                <CounterControl
                  value={storyPhotoCount}
                  onChange={setStoryPhotoCount}
                  label="Story (photo)"
                />
                <CounterControl
                  value={storyVideoCount}
                  onChange={setStoryVideoCount}
                  label="Story (video)"
                />
                <CounterControl
                  value={storySeriesCount}
                  onChange={setStorySeriesCount}
                  label="Story (series)"
                />
                <CounterControl
                  value={storyRepostCount}
                  onChange={setStoryRepostCount}
                  label="Story (Bild repost)"
                />
              </div>
            </div>
          )}

          {/* UGC Content */}
          {campaignType === "ugc" && (
            <div className="space-y-6">
              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">🎥</span> UGC Videos
                </h3>
                <CounterControl
                  value={ugcVideoCount}
                  onChange={setUgcVideoCount}
                  label="Video"
                />
              </div>

              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-lg">📸</span> UGC Photos
                </h3>
                <CounterControl
                  value={ugcPhotoCount}
                  onChange={setUgcPhotoCount}
                  label="Photo"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-border flex-shrink-0">
          <CustomButton onClick={onClose} variant="outline">
            Cancel
          </CustomButton>
          <CustomButton onClick={handleSave} variant="primary">
            Weiter
          </CustomButton>
        </div>
      </div>
    </div>
  );
};
