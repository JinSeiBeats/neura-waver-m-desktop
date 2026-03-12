"use client";

import React from "react";
import { CustomCard } from "../atoms";
import { Trophy, Sparkles, Zap, Target, Clock, TrendingUp } from "lucide-react";

export interface AlchemyAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  maxProgress: number;
  xpReward: number;
  completed: boolean;
  unlockedAt?: string;
}

export interface ActivePowerUp {
  id: string;
  name: string;
  icon: string;
  rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";
  effect: string;
  remainingTime?: number; // in seconds
  activatedAt?: string;
}

interface AlchemyDashboardProps {
  userLevel: number;
  currentXP: number;
  nextLevelXP: number;
  totalXP: number;
  achievements: AlchemyAchievement[];
  activePowerUps: ActivePowerUp[];
  stats: {
    totalAchievements: number;
    completedAchievements: number;
    totalPowerUps: number;
    craftedItems: number;
    successRate: number;
  };
  loading?: boolean;
}

const RARITY_COLORS = {
  COMMON: "border-rarity-common bg-rarity-common",
  UNCOMMON: "border-rarity-uncommon bg-rarity-uncommon",
  RARE: "border-rarity-rare bg-rarity-rare",
  EPIC: "border-rarity-epic bg-rarity-epic",
  LEGENDARY: "border-rarity-legendary bg-rarity-legendary",
};

export const AlchemyDashboard: React.FC<AlchemyDashboardProps> = ({
  userLevel,
  currentXP,
  nextLevelXP,
  totalXP,
  achievements,
  activePowerUps,
  stats,
  loading = false,
}) => {
  const xpProgress = (currentXP / nextLevelXP) * 100;
  const recentAchievements = achievements
    .filter((a) => a.completed)
    .sort((a, b) => {
      const dateA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
      const dateB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 3);

  const inProgressAchievements = achievements
    .filter((a) => !a.completed && a.progress > 0)
    .sort((a, b) => {
      const progressA = (a.progress / a.maxProgress) * 100;
      const progressB = (b.progress / b.maxProgress) * 100;
      return progressB - progressA;
    })
    .slice(0, 3);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2 text-primary">
          Gamification Dashboard
        </h1>
        <p className="text-nav-accent-dim">
          Track your progress, achievements, and active power-ups
        </p>
      </div>

      {/* XP Progress Card */}
      <CustomCard className="p-6 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Level {userLevel}</h2>
              <p className="text-sm text-nav-accent-dim">
                {currentXP} / {nextLevelXP} XP
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-nav-accent-dim">Total XP</p>
            <p className="text-xl font-bold">{totalXP.toLocaleString()}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative w-full h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-accent transition-all duration-500"
            style={{ width: `${Math.min(xpProgress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-nav-accent-dim mt-2 text-center">
          {Math.round(xpProgress)}% to next level
        </p>
      </CustomCard>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <CustomCard className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-xs text-nav-accent-dim">Achievements</span>
          </div>
          <p className="text-2xl font-bold text-nav-accent-dim">
            {stats.completedAchievements}/{stats.totalAchievements}
          </p>
        </CustomCard>

        <CustomCard className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs text-nav-accent-dim">Power-ups</span>
          </div>
          <p className="text-2xl font-bold text-nav-accent-dim">
            {stats.totalPowerUps}
          </p>
        </CustomCard>

        <CustomCard className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-xs text-nav-accent-dim">Crafted</span>
          </div>
          <p className="text-2xl font-bold text-nav-accent-dim">
            {stats.craftedItems}
          </p>
        </CustomCard>

        <CustomCard className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs text-nav-accent-dim">Success Rate</span>
          </div>
          <p className="text-2xl font-bold text-nav-accent-dim">
            {stats.successRate}%
          </p>
        </CustomCard>
      </div>

      {/* Active Power-ups */}
      {activePowerUps.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Active Power-ups
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activePowerUps.map((powerUp) => (
              <CustomCard
                key={powerUp.id}
                className={`p-4 border-2 ${RARITY_COLORS[powerUp.rarity]}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{powerUp.icon}</span>
                    <div>
                      <h4 className="font-semibold">{powerUp.name}</h4>
                      <p className="text-xs text-nav-accent-dim">
                        {powerUp.rarity}
                      </p>
                    </div>
                  </div>
                  {powerUp.remainingTime && (
                    <div className="flex items-center gap-1 text-xs text-nav-accent-dim">
                      <Clock className="w-3 h-3" />
                      {formatTime(powerUp.remainingTime)}
                    </div>
                  )}
                </div>
                <p className="text-sm text-nav-accent-dim">{powerUp.effect}</p>
              </CustomCard>
            ))}
          </div>
        </div>
      )}

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Recent Achievements
          </h3>
          <div className="space-y-3">
            {recentAchievements.map((achievement) => (
              <CustomCard
                key={achievement.id}
                className="p-4 bg-semantic-success-light border border-semantic-success"
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{achievement.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{achievement.title}</h4>
                        <p className="text-sm text-nav-accent-dim">
                          {achievement.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-semantic-success">
                          +{achievement.xpReward} XP
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CustomCard>
            ))}
          </div>
        </div>
      )}

      {/* In-Progress Achievements */}
      {inProgressAchievements.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            In Progress
          </h3>
          <div className="space-y-3">
            {inProgressAchievements.map((achievement) => {
              const progress =
                (achievement.progress / achievement.maxProgress) * 100;
              return (
                <CustomCard key={achievement.id} className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-3xl">{achievement.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{achievement.title}</h4>
                          <p className="text-sm text-nav-accent-dim">
                            {achievement.description}
                          </p>
                        </div>
                        <p className="text-sm text-nav-accent-dim">
                          +{achievement.xpReward} XP
                        </p>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-nav-accent-dim mb-1">
                          <span>Progress</span>
                          <span>
                            {achievement.progress}/{achievement.maxProgress}
                          </span>
                        </div>
                        <div className="relative w-full h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CustomCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {recentAchievements.length === 0 &&
        inProgressAchievements.length === 0 &&
        activePowerUps.length === 0 && (
          <CustomCard className="p-8 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-nav-accent-dim" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Start Your Journey!</h3>
            <p className="text-nav-accent-dim">
              Complete tasks, craft items, and unlock achievements to see them
              here.
            </p>
          </CustomCard>
        )}
    </div>
  );
};
