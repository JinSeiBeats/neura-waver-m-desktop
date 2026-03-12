"use client";

import React, { useState, useEffect } from "react";
import { TopProfileContainer } from "./TopProfileContainer";

interface MarketingContainerProps {
  topProfiles: TopProfile[];
  marketingImages?: MarketingImage[];
  onTopProfileClick: (profileId: string) => void;
  className?: string;
  /** Current color theme ID for themed marketing images */
  colorTheme?: string;
  /** Whether the UI is currently in dark mode */
  isDarkMode?: boolean;
}

interface TopProfile {
  id: string;
  name: string;
  image: string | null;
  rating: number;
  speciality: string;
  isVerified?: boolean;
}

interface MarketingImage {
  id: string;
  src: string;
  darkSrc?: string;
  alt: string;
  href?: string;
}

/**
 * Get theme-aware marketing image URLs
 * Falls back to original paths if themed images don't exist
 */
function getThemedImagePaths(
  baseImageName: string,
  colorTheme: string = "rose",
  isDarkMode: boolean = false,
): { lightSrc: string; darkSrc: string } {
  const mode = isDarkMode ? "dark" : "light";
  const suffix = isDarkMode ? `-${colorTheme}-dark` : `-${colorTheme}`;

  // Themed paths
  const themedLightSrc = `/marketing/${colorTheme}/light/${baseImageName}-${colorTheme}.png`;
  const themedDarkSrc = `/marketing/${colorTheme}/dark/${baseImageName}-${colorTheme}-dark.png`;

  return {
    lightSrc: themedLightSrc,
    darkSrc: themedDarkSrc,
  };
}

/**
 * Extract base image name from a marketing image path
 * e.g., '/marketing/image1.png' -> 'image1'
 */
function extractImageName(src: string): string {
  const match = src.match(/\/([^/]+?)(?:-[^.]+)?\.png$/i);
  if (match) {
    // Remove any theme suffix like -rose, -dark, etc
    return match[1].replace(
      /-(?:rose|ocean|forest|violet|midnight|ember|sage|lavender|carbon|dark).*$/,
      "",
    );
  }
  return "image1"; // fallback
}

const MarketingImageSlot: React.FC<{
  image?: MarketingImage;
  placeholder?: string;
  className?: string;
  colorTheme?: string;
  isDarkMode?: boolean;
}> = ({
  image,
  placeholder = "Marketing Slot",
  className,
  colorTheme = "rose",
  isDarkMode = false,
}) => {
  // Track load errors per theme to avoid infinite fallback loops
  const [loadError, setLoadError] = useState<Record<string, boolean>>({});

  // Reset error state when colorTheme changes - allows retry with new theme
  useEffect(() => {
    setLoadError({});
  }, [colorTheme]);

  // Render placeholder if no image
  if (!image) {
    return (
      <div
        className={`bg-card rounded-lg border overflow-hidden glow-primary ${className}`}
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="aspect-[3/4] bg-muted flex items-center justify-center">
          <div className="text-center text-nav-accent-dim">
            <div className="w-8 h-8 mx-auto mb-2 bg-muted-foreground/20 rounded"></div>
            <p className="text-xs">{placeholder}</p>
          </div>
        </div>
      </div>
    );
  }

  const baseName = extractImageName(image.src);

  // Generate themed paths for current theme
  const lightSrc = `/marketing/${colorTheme}/light/${baseName}-${colorTheme}.png`;
  const darkSrc = `/marketing/${colorTheme}/dark/${baseName}-${colorTheme}-dark.png`;

  // Cache-busting query param forces browser to fetch fresh image on theme change
  const cacheBuster = `?t=${colorTheme}`;

  // Unique keys including image.id to prevent key collisions between slots
  const lightKey = `${image.id}-light-${colorTheme}`;
  const darkKey = `${image.id}-dark-${colorTheme}`;

  // Error handler that tracks failures per mode+theme combination
  const handleError = (mode: "light" | "dark") => {
    setLoadError((prev) => ({ ...prev, [`${mode}-${colorTheme}`]: true }));
  };

  // Determine final src based on whether themed image failed
  const finalLightSrc = loadError[`light-${colorTheme}`]
    ? image.src
    : `${lightSrc}${cacheBuster}`;
  const finalDarkSrc = loadError[`dark-${colorTheme}`]
    ? image.darkSrc || image.src
    : `${darkSrc}${cacheBuster}`;

  return (
    <div
      className={`bg-card rounded-lg border overflow-hidden glow-primary ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="aspect-[3/4] relative">
        {/* ALWAYS render BOTH images - CSS handles visibility (matches Logo pattern) */}

        {/* Light mode image */}
        <img
          key={lightKey}
          src={finalLightSrc}
          alt={image.alt}
          className="absolute inset-0 w-full h-full object-cover dark:hidden"
          onError={() => handleError("light")}
        />

        {/* Dark mode image */}
        <img
          key={darkKey}
          src={finalDarkSrc}
          alt={image.alt}
          className="absolute inset-0 w-full h-full object-cover hidden dark:block"
          onError={() => handleError("dark")}
        />

        {/* Hover overlay for clickable images */}
        {image.href && (
          <a
            href={image.href}
            className="absolute inset-0 bg-black/20 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100 z-10"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="text-white font-medium text-sm">View</span>
          </a>
        )}
      </div>
    </div>
  );
};

export const MarketingContainer: React.FC<MarketingContainerProps> = ({
  topProfiles,
  marketingImages = [],
  onTopProfileClick,
  className,
  colorTheme = "rose",
  isDarkMode = false,
}) => {
  return (
    <div className={className}>
      <div className="space-y-4">
        {/* Marketing Image Slot 1 */}
        <MarketingImageSlot
          image={marketingImages[0]}
          placeholder="Marketing Slot 1"
          colorTheme={colorTheme}
          isDarkMode={isDarkMode}
        />

        {/* Top Profile Container */}
        <TopProfileContainer
          topProfiles={topProfiles}
          onProfileClick={onTopProfileClick}
        />

        {/* Marketing Image Slot 2 */}
        <MarketingImageSlot
          image={marketingImages[1]}
          placeholder="Marketing Slot 2"
          colorTheme={colorTheme}
          isDarkMode={isDarkMode}
        />

        {/* Marketing Image Slot 3 */}
        <MarketingImageSlot
          image={marketingImages[2]}
          placeholder="Marketing Slot 3"
          colorTheme={colorTheme}
          isDarkMode={isDarkMode}
        />
      </div>
    </div>
  );
};

export type { MarketingImage, TopProfile };
