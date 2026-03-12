"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { SectionHeader, StatRow } from "../molecules";
import { Sparkles } from "lucide-react";

interface CraftingStatsCardProps {
  successRate?: number;
  itemsCrafted?: number;
  recipesUnlocked?: { current: number; total: number };
  className?: string;
}

export function CraftingStatsCard({
  successRate = 85,
  itemsCrafted = 24,
  recipesUnlocked = { current: 8, total: 20 },
  className = "",
}: CraftingStatsCardProps) {
  return (
    <CustomCard
      className={`p-4 bg-gradient-to-br from-primary/10 to-accent/10 border glow-primary-md ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <SectionHeader icon={Sparkles} title="Crafting Power" className="mb-3" />
      <div className="space-y-3">
        <StatRow
          label="Success Rate"
          value={`${successRate}%`}
          valueClassName="text-sm font-bold text-primary"
        />
        <StatRow label="Items Crafted" value={itemsCrafted} />
        <StatRow
          label="Recipes Unlocked"
          value={`${recipesUnlocked.current}/${recipesUnlocked.total}`}
        />
      </div>
    </CustomCard>
  );
}
