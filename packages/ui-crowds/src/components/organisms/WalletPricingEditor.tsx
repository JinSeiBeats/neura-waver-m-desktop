"use client";

import React, { useState } from "react";
import { CustomButton } from "../atoms/CustomButton";
import { cn } from "../../lib/utils";
import { NumberField } from "../atoms/NumberField";

export interface PricingData {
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

export interface WalletPricingEditorProps {
  onSave: (pricing: PricingData) => void;
  initialData?: PricingData;
  className?: string;
}

export const WalletPricingEditor: React.FC<WalletPricingEditorProps> = ({
  onSave,
  initialData,
  className,
}) => {
  const [campaignType, setCampaignType] = useState<"instagram" | "ugc">(
    initialData?.campaignType || "instagram",
  );

  // Instagram Posts state
  const [photoPrice, setPhotoPrice] = useState(
    initialData?.instagramPosts?.photo || 0,
  );
  const [videoPrice, setVideoPrice] = useState(
    initialData?.instagramPosts?.video || 0,
  );
  const [carouselPrice, setCarouselPrice] = useState(
    initialData?.instagramPosts?.carousel || 0,
  );

  // Instagram Reels state
  const [reel30Price, setReel30Price] = useState(
    initialData?.instagramReels?.under30sec || 0,
  );
  const [reel60Price, setReel60Price] = useState(
    initialData?.instagramReels?.between31And60sec || 0,
  );
  const [reel90Price, setReel90Price] = useState(
    initialData?.instagramReels?.between61And90sec || 0,
  );

  // Instagram Stories state
  const [storyPhotoPrice, setStoryPhotoPrice] = useState(
    initialData?.instagramStories?.photo || 0,
  );
  const [storyVideoPrice, setStoryVideoPrice] = useState(
    initialData?.instagramStories?.video || 0,
  );
  const [storySeriesPrice, setStorySeriesPrice] = useState(
    initialData?.instagramStories?.series || 0,
  );
  const [storyRepostPrice, setStoryRepostPrice] = useState(
    initialData?.instagramStories?.bildRepost || 0,
  );

  // UGC state
  const [ugcVideoPrice, setUgcVideoPrice] = useState(
    initialData?.ugcVideos?.video || 0,
  );
  const [ugcPhotoPrice, setUgcPhotoPrice] = useState(
    initialData?.ugcPhotos?.photo || 0,
  );

  const handleSave = () => {
    const pricingData: PricingData = {
      campaignType,
      ...(campaignType === "instagram" && {
        instagramPosts: {
          ...(photoPrice > 0 && { photo: photoPrice }),
          ...(videoPrice > 0 && { video: videoPrice }),
          ...(carouselPrice > 0 && { carousel: carouselPrice }),
        },
        instagramReels: {
          ...(reel30Price > 0 && { under30sec: reel30Price }),
          ...(reel60Price > 0 && { between31And60sec: reel60Price }),
          ...(reel90Price > 0 && { between61And90sec: reel90Price }),
        },
        instagramStories: {
          ...(storyPhotoPrice > 0 && { photo: storyPhotoPrice }),
          ...(storyVideoPrice > 0 && { video: storyVideoPrice }),
          ...(storySeriesPrice > 0 && { series: storySeriesPrice }),
          ...(storyRepostPrice > 0 && { bildRepost: storyRepostPrice }),
        },
      }),
      ...(campaignType === "ugc" && {
        ugcVideos: {
          ...(ugcVideoPrice > 0 && { video: ugcVideoPrice }),
        },
        ugcPhotos: {
          ...(ugcPhotoPrice > 0 && { photo: ugcPhotoPrice }),
        },
      }),
    };

    onSave(pricingData);
  };

  const PriceControl = ({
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
      <div className="flex items-center gap-2">
        <NumberField
          value={String(value)}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-24 text-right"
          min={0}
          step={0.01}
        />
        <span className="text-sm text-nav-accent-dim">€</span>
      </div>
    </div>
  );

  return (
    <div className={cn("w-full", className)}>
      {/* Campaign Type Selection */}
      <div
        className="mb-6 p-4 border border-dashed rounded-lg bg-card"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h3 className="font-semibold mb-3">Kampagnentyp</h3>
        <div className="flex gap-4">
          <label className="flex-1 cursor-pointer">
            <div
              className={cn(
                "p-4 border-2 rounded-lg transition-colors",
                campaignType === "instagram"
                  ? "border-primary bg-primary/10"
                  : "border-accent-dim",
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
                Mindestpreise für Instagram Content
              </p>
            </div>
          </label>
          <label className="flex-1 cursor-pointer">
            <div
              className={cn(
                "p-4 border-2 rounded-lg transition-colors",
                campaignType === "ugc"
                  ? "border-primary bg-primary/10"
                  : "border-accent-dim",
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
                Mindestpreise für UGC Content
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Instagram Content */}
      {campaignType === "instagram" && (
        <div className="space-y-6">
          {/* Instagram Posts */}
          <div
            className="p-4 border rounded-lg bg-card"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-lg">📷</span> Instagram Posts
            </h3>
            <PriceControl
              value={photoPrice}
              onChange={setPhotoPrice}
              label="Photo Posts"
            />
            <PriceControl
              value={videoPrice}
              onChange={setVideoPrice}
              label="Video Posts"
            />
            <PriceControl
              value={carouselPrice}
              onChange={setCarouselPrice}
              label="Carousel Posts"
            />
          </div>

          {/* Instagram Reels */}
          <div
            className="p-4 border rounded-lg bg-card"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-lg">🎬</span> Instagram Reels
            </h3>
            <PriceControl
              value={reel30Price}
              onChange={setReel30Price}
              label="Reel <30sec"
            />
            <PriceControl
              value={reel60Price}
              onChange={setReel60Price}
              label="Reel 31-60sec"
            />
            <PriceControl
              value={reel90Price}
              onChange={setReel90Price}
              label="Reel 61-90sec"
            />
          </div>

          {/* Instagram Stories */}
          <div
            className="p-4 border rounded-lg bg-card"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-lg">📱</span> Instagram Stories
            </h3>
            <PriceControl
              value={storyPhotoPrice}
              onChange={setStoryPhotoPrice}
              label="Story (photo)"
            />
            <PriceControl
              value={storyVideoPrice}
              onChange={setStoryVideoPrice}
              label="Story (video)"
            />
            <PriceControl
              value={storySeriesPrice}
              onChange={setStorySeriesPrice}
              label="Story (series)"
            />
            <PriceControl
              value={storyRepostPrice}
              onChange={setStoryRepostPrice}
              label="Story (Bild repost)"
            />
          </div>
        </div>
      )}

      {/* UGC Content */}
      {campaignType === "ugc" && (
        <div className="space-y-6">
          <div
            className="p-4 border rounded-lg bg-card"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-lg">🎥</span> UGC Videos
            </h3>
            <PriceControl
              value={ugcVideoPrice}
              onChange={setUgcVideoPrice}
              label="Video"
            />
          </div>

          <div
            className="p-4 border rounded-lg bg-card"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-lg">📸</span> UGC Photos
            </h3>
            <PriceControl
              value={ugcPhotoPrice}
              onChange={setUgcPhotoPrice}
              label="Photo"
            />
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <CustomButton onClick={handleSave} variant="primary">
          Preise speichern
        </CustomButton>
      </div>
    </div>
  );
};
