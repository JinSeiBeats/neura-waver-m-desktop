"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { SectionHeader, RarityItem } from "../molecules";
import { Award } from "lucide-react";

interface RarityGuideCardProps {
  rarities?: Array<{ name: string; color: string; stars: string }>;
  className?: string;
}

const DEFAULT_RARITIES = [
  { name: "Common", color: "bg-secondary", stars: "1⭐" },
  { name: "Uncommon", color: "bg-green-400", stars: "2⭐" },
  { name: "Rare", color: "bg-blue-400", stars: "3⭐" },
  { name: "Epic", color: "bg-purple-400", stars: "4⭐" },
  { name: "Legendary", color: "bg-yellow-400", stars: "5⭐" },
];

export function RarityGuideCard({
  rarities = DEFAULT_RARITIES,
  className = "",
}: RarityGuideCardProps) {
  return (
    <CustomCard
      className={`p-4 border glow-primary ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <SectionHeader icon={Award} title="Rarity Tiers" className="mb-3" />
      <div className="space-y-2">
        {rarities.map((rarity, index) => (
          <RarityItem
            key={index}
            name={rarity.name}
            color={rarity.color}
            stars={rarity.stars}
          />
        ))}
      </div>
    </CustomCard>
  );
}
