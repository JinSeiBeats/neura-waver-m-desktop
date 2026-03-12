"use client";

import React from "react";
import { MarketingContainer } from "./MarketingContainer";
import { CraftingStatsCard } from "./CraftingStatsCard";
import { ProTipsCard } from "./ProTipsCard";
import { RarityGuideCard } from "./RarityGuideCard";
import { AchievementCard } from "./AchievementCard";
import { AlchemyUpgradeBanner } from "./AlchemyUpgradeBanner";

interface AlchemyMarketingSidebarProps {
  topProfiles?: any[];
  marketingImages?: any[];
  onTopProfileClick?: (profileId: string) => void;
  className?: string;
}

export function AlchemyMarketingSidebar({
  topProfiles = [],
  marketingImages = [],
  onTopProfileClick = () => {},
  className,
}: AlchemyMarketingSidebarProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Alchemy-specific cards at the top */}
      <CraftingStatsCard />
      <ProTipsCard />
      <RarityGuideCard />
      <AchievementCard />
      <AlchemyUpgradeBanner />

      {/* Standard marketing container with top profiles */}
      {topProfiles.length > 0 && (
        <MarketingContainer
          topProfiles={topProfiles}
          marketingImages={marketingImages}
          onTopProfileClick={onTopProfileClick}
        />
      )}
    </div>
  );
}
