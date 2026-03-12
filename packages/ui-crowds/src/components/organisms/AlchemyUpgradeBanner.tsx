"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { Zap } from "lucide-react";

interface AlchemyUpgradeBannerProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onUpgrade?: () => void;
  className?: string;
}

export function AlchemyUpgradeBanner({
  title = "Upgrade to Pro",
  description = "Unlock premium recipes and higher success rates",
  buttonText = "Learn More",
  onUpgrade,
  className = "",
}: AlchemyUpgradeBannerProps) {
  return (
    <CustomCard
      className={`p-4 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950 dark:to-purple-950 border glow-primary-md ${className}`}
      style={{ borderColor: "var(--color-primary)" }}
    >
      <div className="text-center">
        <Zap className="w-8 h-8 text-primary mx-auto mb-2" />
        <h3 className="font-bold mb-1">{title}</h3>
        <p className="text-xs text-nav-accent-dim mb-3">{description}</p>
        <button
          onClick={onUpgrade}
          className="w-full bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          {buttonText}
        </button>
      </div>
    </CustomCard>
  );
}
