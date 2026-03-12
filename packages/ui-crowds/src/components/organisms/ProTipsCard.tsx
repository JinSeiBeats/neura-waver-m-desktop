"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { SectionHeader, TipItem } from "../molecules";
import { TrendingUp } from "lucide-react";

interface ProTipsCardProps {
  tips?: Array<{ emoji: string; text: string }>;
  className?: string;
}

const DEFAULT_TIPS = [
  {
    emoji: "⚡",
    text: "Fusion: Combine 3 same rarity + category to upgrade tier",
  },
  {
    emoji: "✨",
    text: "Evolution: Earn XP from activity to level up effects (1.5x per tier)",
  },
  {
    emoji: "🔄",
    text: "Transmutation: Convert categories with rare catalysts (100% success)",
  },
  { emoji: "🎯", text: "Focus Discovery Boosts early for better visibility" },
  { emoji: "💰", text: "Save Economic Benefits for high-value projects" },
];

export function ProTipsCard({
  tips = DEFAULT_TIPS,
  className = "",
}: ProTipsCardProps) {
  return (
    <CustomCard
      className={`p-4 border glow-primary ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <SectionHeader icon={TrendingUp} title="Pro Tips" className="mb-3" />
      <ul className="space-y-2 text-sm text-nav-accent-dim">
        {tips.map((tip, index) => (
          <TipItem key={index} emoji={tip.emoji} text={tip.text} />
        ))}
      </ul>
    </CustomCard>
  );
}
