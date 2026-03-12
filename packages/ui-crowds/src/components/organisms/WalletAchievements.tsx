"use client";

import React from "react";
import {
  Trophy,
  Award,
  Star,
  Shield,
  Zap,
  Target,
  Users,
  TrendingUp,
} from "lucide-react";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon:
    | "trophy"
    | "award"
    | "star"
    | "shield"
    | "zap"
    | "target"
    | "users"
    | "trending";
  category: "orders" | "social" | "profile" | "engagement" | "special";
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: "common" | "rare" | "epic" | "legendary";
  xpReward: number;
}

interface WalletAchievementsProps {
  achievements?: Achievement[];
  userLevel?: number;
  currentXP?: number;
  nextLevelXP?: number;
  loading?: boolean;
}

const iconMap = {
  trophy: Trophy,
  award: Award,
  star: Star,
  shield: Shield,
  zap: Zap,
  target: Target,
  users: Users,
  trending: TrendingUp,
};

const rarityColors = {
  common: "border-rarity-common bg-rarity-common",
  rare: "border-rarity-rare bg-rarity-rare",
  epic: "border-rarity-epic bg-rarity-epic",
  legendary: "border-rarity-legendary bg-rarity-legendary",
};

const rarityGlow = {
  common: "shadow-muted",
  rare: "shadow-[0_0_15px_hsl(var(--rarity-rare)/0.3)]",
  epic: "shadow-[0_0_15px_hsl(var(--rarity-epic)/0.3)]",
  legendary: "shadow-[0_0_20px_hsl(var(--rarity-legendary)/0.4)]",
};

export const WalletAchievements: React.FC<WalletAchievementsProps> = ({
  achievements = [],
  userLevel = 1,
  currentXP = 0,
  nextLevelXP = 100,
  loading = false,
}) => {
  const xpPercentage = (currentXP / nextLevelXP) * 100;

  // Group achievements by category
  const groupedAchievements = achievements.reduce(
    (acc, achievement) => {
      if (!acc[achievement.category]) {
        acc[achievement.category] = [];
      }
      acc[achievement.category].push(achievement);
      return acc;
    },
    {} as Record<string, Achievement[]>,
  );

  const categoryLabels: Record<string, string> = {
    orders: "Aufträge",
    social: "Sozial",
    profile: "Profil",
    engagement: "Engagement",
    special: "Spezial",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with Level Progress */}
      <div className="p-6 border-b">
        <h2 className="text-2xl font-semibold mb-4">Erfolge & Badges</h2>

        {/* Level & XP Bar */}
        <div className="bg-card border border-border rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold">Level {userLevel}</span>
            </div>
            <span className="text-sm text-nav-accent-dim">
              {currentXP} / {nextLevelXP} XP
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[hsl(var(--rarity-legendary))] to-[hsl(38_92%_50%)] h-full transition-all duration-500"
              style={{ width: `${xpPercentage}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">
              {achievements.filter((a) => a.unlocked).length}
            </div>
            <div className="text-xs text-nav-accent-dim">Freigeschaltet</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{achievements.length}</div>
            <div className="text-xs text-nav-accent-dim">Gesamt</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">
              {Math.round(
                (achievements.filter((a) => a.unlocked).length /
                  achievements.length) *
                  100,
              )}
              %
            </div>
            <div className="text-xs text-nav-accent-dim">Abschluss</div>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {Object.entries(groupedAchievements).map(
          ([category, categoryAchievements]) => (
            <div key={category}>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                {categoryLabels[category] || category}
                <span className="text-sm text-nav-accent-dim">
                  ({categoryAchievements.filter((a) => a.unlocked).length}/
                  {categoryAchievements.length})
                </span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryAchievements.map((achievement) => {
                  const Icon = iconMap[achievement.icon];
                  const isComplete = achievement.unlocked;

                  return (
                    <div
                      key={achievement.id}
                      className={`
                      relative border-2 rounded-lg p-4 transition-all duration-300
                      ${
                        isComplete
                          ? `${rarityColors[achievement.rarity]} ${rarityGlow[achievement.rarity]} shadow-lg`
                          : "border-muted bg-muted/20 opacity-60"
                      }
                    `}
                    >
                      {/* Rarity Badge */}
                      <div
                        className={`
                      absolute top-2 right-2 px-2 py-1 rounded text-xs font-semibold
                      ${achievement.rarity === "legendary" && "bg-[hsl(var(--rarity-legendary))] text-black"}
                      ${achievement.rarity === "epic" && "bg-[hsl(var(--rarity-epic))] text-primary-foreground"}
                      ${achievement.rarity === "rare" && "bg-[hsl(var(--rarity-rare))] text-primary-foreground"}
                      ${achievement.rarity === "common" && "bg-secondary text-secondary-foreground"}
                    `}
                      >
                        {achievement.rarity.toUpperCase()}
                      </div>

                      {/* Icon */}
                      <div className="mb-3">
                        <div
                          className={`
                        w-12 h-12 rounded-full flex items-center justify-center
                        ${isComplete ? "bg-primary/20" : "bg-muted"}
                      `}
                        >
                          <Icon
                            className={`w-6 h-6 ${isComplete ? "text-primary" : "text-nav-accent-dim"}`}
                          />
                        </div>
                      </div>

                      {/* Content */}
                      <h4 className="font-semibold mb-1">
                        {achievement.title}
                      </h4>
                      <p className="text-xs text-nav-accent-dim mb-3">
                        {achievement.description}
                      </p>

                      {/* Progress Bar (if not complete) */}
                      {!isComplete && achievement.maxProgress > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Fortschritt</span>
                            <span>
                              {achievement.progress}/{achievement.maxProgress}
                            </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-primary h-full transition-all duration-300"
                              style={{
                                width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Unlocked Badge */}
                      {isComplete && (
                        <div className="flex items-center justify-between mt-2 text-xs">
                          <span className="text-green-600 dark:text-green-400 font-semibold flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            Freigeschaltet
                          </span>
                          <span className="text-nav-accent-dim">
                            +{achievement.xpReward} XP
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ),
        )}

        {achievements.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-nav-accent-dim opacity-50" />
            <p className="text-nav-accent-dim">Noch keine Erfolge verfügbar</p>
          </div>
        )}
      </div>
    </div>
  );
};
