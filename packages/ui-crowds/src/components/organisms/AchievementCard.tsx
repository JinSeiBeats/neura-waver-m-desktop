"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { SectionHeader, AlchemyProgressBar } from "../molecules";
import { Star } from "lucide-react";

interface AchievementCardProps {
  title?: string;
  description?: string;
  progress?: { current: number; total: number };
  className?: string;
}

export function AchievementCard({
  title = "Next Achievement",
  description = "Master Alchemist",
  progress = { current: 65, total: 100 },
  className = "",
}: AchievementCardProps) {
  return (
    <CustomCard
      className={`p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950 border glow-primary-md ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <SectionHeader
        icon={Star}
        title={title}
        iconClassName="w-5 h-5 text-yellow-500"
        className="mb-2"
      />
      <p className="text-sm text-nav-accent-dim mb-2">{description}</p>
      <AlchemyProgressBar
        current={progress.current}
        total={progress.total}
        textFormat={(curr, tot) => `Craft ${tot} items (${curr}/${tot})`}
      />
    </CustomCard>
  );
}
