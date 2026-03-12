"use client";

import React from "react";
import { CustomButton, CustomCard, Badge } from "../atoms";
import {
  Zap,
  Sparkles,
  Shuffle,
  Wand2,
  Beaker,
  Plus,
  Coins,
  LayoutDashboard,
  Trophy,
} from "lucide-react";

type AlchemyView = "dashboard" | "fusion" | "evolution" | "transmutation";

interface AlchemyFilterSidebarProps {
  selectedView: AlchemyView;
  onViewChange: (view: AlchemyView) => void;
  onGenerateMockData: () => void;
  powerUpCount: number;
  userLevel?: number;
  currentXP?: number;
  achievementCount?: number;
}

const VIEWS = [
  {
    id: "dashboard" as AlchemyView,
    label: "Dashboard",
    icon: LayoutDashboard,
    color: "text-primary",
    description: "Overview & Stats",
  },
  {
    id: "fusion" as AlchemyView,
    label: "Fusion",
    icon: Zap,
    color: "text-primary",
    description: "Combine 3 → upgrade tier",
  },
  {
    id: "evolution" as AlchemyView,
    label: "Evolution",
    icon: Sparkles,
    color: "text-primary",
    description: "Add XP → level up",
  },
  {
    id: "transmutation" as AlchemyView,
    label: "Transmutation",
    icon: Shuffle,
    color: "text-primary",
    description: "Convert category",
  },
];

export function AlchemyFilterSidebar({
  selectedView,
  onViewChange,
  onGenerateMockData,
  powerUpCount,
  userLevel = 1,
  currentXP = 0,
  achievementCount = 0,
}: AlchemyFilterSidebarProps) {
  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold mb-1 text-primary">Alchemy Lab</h2>
        <p className="text-sm text-nav-accent-dim">Craft powerful items</p>
      </div>

      <div className="border-t border-accent-dim" />

      {/* User Stats */}
      <div className="space-y-2">
        <CustomCard className="p-3 bg-primary/10">
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Level {userLevel}</span>
          </div>
          <div className="text-lg font-bold">{currentXP} XP</div>
          <p className="text-xs text-nav-accent-dim">
            {achievementCount} achievements
          </p>
        </CustomCard>

        <CustomCard className="p-3 bg-accent/50">
          <div className="flex items-center gap-2 mb-1">
            <Coins className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Inventory</span>
          </div>
          <div className="text-2xl font-bold">{powerUpCount}</div>
          <p className="text-xs text-nav-accent-dim">Power-ups owned</p>
        </CustomCard>
      </div>

      <div className="border-t border-accent-dim" />

      {/* View Selection */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Views</h3>
        <div className="space-y-2">
          {VIEWS.map((view) => {
            const Icon = view.icon;
            const isSelected = selectedView === view.id;

            return (
              <CustomButton
                key={view.id}
                variant={isSelected ? "default" : "ghost"}
                className={`w-full justify-start gap-3 h-auto py-3 ${
                  isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => onViewChange(view.id)}
              >
                <Icon
                  className={`w-5 h-5 ${isSelected ? "text-primary-foreground" : view.color}`}
                />
                <div className="flex-1 text-left">
                  <div
                    className={`font-medium ${isSelected ? "text-primary-foreground" : "text-nav-accent-dim"}`}
                  >
                    {view.label}
                  </div>
                  <div
                    className={`text-xs ${isSelected ? "text-primary-foreground/70" : "text-nav-accent-dim"}`}
                  >
                    {view.description}
                  </div>
                </div>
              </CustomButton>
            );
          })}
        </div>
      </div>

      <div className="border-t border-accent-dim" />

      {/* Testing Tools */}
      <div>
        <h3 className="text-sm font-semibold mb-3">🧪 Testing Tools</h3>
        <CustomButton
          variant="outline"
          className="w-full gap-2"
          onClick={onGenerateMockData}
        >
          <Plus className="w-4 h-4" />
          Generate Test Items
        </CustomButton>
        <p className="text-xs text-nav-accent-dim mt-2">
          Creates random power-ups for testing
        </p>
      </div>

      {/* Quick Guide */}
      <CustomCard className="p-3 bg-muted/50">
        <h4 className="text-xs font-semibold mb-2">Quick Guide</h4>
        <ul className="text-xs text-nav-accent-dim space-y-1">
          <li>• Select a crafting method</li>
          <li>• Pick power-ups from inventory</li>
          <li>• Click craft button</li>
          <li>• See results instantly</li>
        </ul>
      </CustomCard>
    </div>
  );
}
