"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Flame,
  Droplet,
  Zap,
  Shield,
  Star,
  Plus,
  ArrowRight,
  BookOpen,
} from "lucide-react";

export interface PowerUp {
  id: string;
  name: string;
  description: string;
  effect: string;
  icon: "sparkles" | "flame" | "droplet" | "zap" | "shield" | "star";
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  quantity: number;
  duration?: number; // in minutes
  cooldown?: number; // in hours
}

export interface Recipe {
  id: string;
  name: string;
  result: PowerUp;
  ingredients: {
    powerUpId: string;
    quantity: number;
  }[];
  unlocked: boolean;
}

interface WalletPowerUpsProps {
  powerUps?: PowerUp[];
  recipes?: Recipe[];
  onCraftPowerUp?: (recipeId: string) => void;
  onUsePowerUp?: (powerUpId: string) => void;
  loading?: boolean;
}

const iconMap = {
  sparkles: Sparkles,
  flame: Flame,
  droplet: Droplet,
  zap: Zap,
  shield: Shield,
  star: Star,
};

const rarityColors = {
  common: {
    bg: "bg-muted",
    border: "border-border",
    text: "text-foreground",
    glow: "shadow-muted",
  },
  uncommon: {
    bg: "bg-green-100 dark:bg-green-950",
    border: "border-green-400",
    text: "text-green-700 dark:text-green-300",
    glow: "shadow-green-300 dark:shadow-green-700",
  },
  rare: {
    bg: "bg-blue-100 dark:bg-blue-950",
    border: "border-blue-400",
    text: "text-blue-700 dark:text-blue-300",
    glow: "shadow-blue-300 dark:shadow-blue-700",
  },
  epic: {
    bg: "bg-purple-100 dark:bg-purple-950",
    border: "border-purple-400",
    text: "text-purple-700 dark:text-purple-300",
    glow: "shadow-purple-300 dark:shadow-purple-700",
  },
  legendary: {
    bg: "bg-yellow-100 dark:bg-yellow-950",
    border: "border-yellow-400",
    text: "text-yellow-700 dark:text-yellow-300",
    glow: "shadow-yellow-300 dark:shadow-yellow-700",
  },
};

export const WalletPowerUps: React.FC<WalletPowerUpsProps> = ({
  powerUps = [],
  recipes = [],
  onCraftPowerUp = () => {},
  onUsePowerUp = () => {},
  loading = false,
}) => {
  const [selectedTab, setSelectedTab] = useState<"inventory" | "cookbook">(
    "inventory",
  );
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [craftingRecipeId, setCraftingRecipeId] = useState<string | null>(null);
  const [usingPowerUpId, setUsingPowerUpId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const canCraftRecipe = (recipe: Recipe): boolean => {
    return recipe.ingredients.every((ingredient) => {
      const powerUp = powerUps.find((p) => p.id === ingredient.powerUpId);
      return powerUp && powerUp.quantity >= ingredient.quantity;
    });
  };

  const handleCraft = async (recipeId: string) => {
    setCraftingRecipeId(recipeId);
    // Add delay for animation
    setTimeout(() => {
      onCraftPowerUp(recipeId);
      setCraftingRecipeId(null);
    }, 1500);
  };

  const handleUse = async (powerUpId: string) => {
    setUsingPowerUpId(powerUpId);
    // Add delay for animation
    setTimeout(() => {
      onUsePowerUp(powerUpId);
      setUsingPowerUpId(null);
    }, 800);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <h2 className="text-2xl font-semibold mb-2">Power-Ups</h2>
        <p className="text-sm text-nav-accent-dim mb-4">
          Sammle Power-Ups und kombiniere sie in der Alchemie-Werkstatt
        </p>

        {/* Tab Navigation */}
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedTab("inventory")}
            className={`
              flex-1 px-4 py-2 rounded-lg font-medium transition-colors
              ${
                selectedTab === "inventory"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" />
              Inventar
            </div>
          </button>
          <button
            onClick={() => setSelectedTab("cookbook")}
            className={`
              flex-1 px-4 py-2 rounded-lg font-medium transition-colors
              ${
                selectedTab === "cookbook"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <BookOpen className="w-4 h-4" />
              Kochbuch
            </div>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedTab === "inventory" && (
          <div className="space-y-4">
            {/* Power-Ups Grid */}
            {powerUps.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {powerUps.map((powerUp) => {
                  const Icon = iconMap[powerUp.icon];
                  const colors = rarityColors[powerUp.rarity];
                  const isUsing = usingPowerUpId === powerUp.id;

                  return (
                    <div
                      key={powerUp.id}
                      className={`
                        relative border-2 rounded-lg p-4 transition-all duration-300 overflow-hidden
                        ${colors.bg} ${colors.border} ${colors.glow} shadow-lg
                        ${powerUp.quantity > 0 ? "hover:scale-105 hover:shadow-2xl cursor-pointer" : "opacity-60"}
                        ${isUsing ? "animate-pulse scale-110" : ""}
                      `}
                    >
                      {/* Animated glow effect for higher rarities */}
                      {powerUp.quantity > 0 &&
                        (powerUp.rarity === "epic" ||
                          powerUp.rarity === "legendary") && (
                          <div
                            className={`absolute inset-0 ${colors.bg} opacity-20 animate-pulse`}
                          />
                        )}
                      {/* Quantity Badge */}
                      <div className="absolute top-2 right-2 bg-black/70 text-primary-foreground px-2 py-1 rounded text-xs font-bold">
                        x{powerUp.quantity}
                      </div>

                      {/* Rarity Badge */}
                      <div
                        className={`
                        absolute top-2 left-2 px-2 py-1 rounded text-xs font-semibold
                        ${powerUp.rarity === "legendary" && "bg-yellow-500 text-black"}
                        ${powerUp.rarity === "epic" && "bg-purple-500 text-primary-foreground"}
                        ${powerUp.rarity === "rare" && "bg-blue-500 text-primary-foreground"}
                        ${powerUp.rarity === "uncommon" && "bg-green-500 text-primary-foreground"}
                        ${powerUp.rarity === "common" && "bg-secondary text-secondary-foreground"}
                      `}
                      >
                        {powerUp.rarity.toUpperCase()}
                      </div>

                      {/* Icon with Glow Effect */}
                      <div className="mb-3 mt-6">
                        <div
                          className={`
                          w-16 h-16 mx-auto rounded-full flex items-center justify-center
                          ${colors.bg} ${colors.border} border-2
                          animate-pulse
                        `}
                        >
                          <Icon className={`w-8 h-8 ${colors.text}`} />
                        </div>
                      </div>

                      {/* Content */}
                      <h4 className="font-bold text-center mb-2">
                        {powerUp.name}
                      </h4>
                      <p className="text-xs text-center text-nav-accent-dim mb-3">
                        {powerUp.description}
                      </p>

                      {/* Effect Badge */}
                      <div className="bg-black/5 dark:bg-white/5 rounded px-2 py-1 text-xs text-center mb-3">
                        <span className="font-semibold">Effekt:</span>{" "}
                        {powerUp.effect}
                      </div>

                      {/* Stats */}
                      <div className="flex justify-between text-xs text-nav-accent-dim mb-3">
                        {powerUp.duration && (
                          <span>⏱️ {powerUp.duration}min</span>
                        )}
                        {powerUp.cooldown && (
                          <span>🕐 {powerUp.cooldown}h CD</span>
                        )}
                      </div>

                      {/* Use Button */}
                      <button
                        onClick={() => handleUse(powerUp.id)}
                        disabled={powerUp.quantity === 0 || isUsing}
                        className={`
                          w-full py-2 rounded font-semibold text-sm transition-all duration-300 relative
                          ${
                            powerUp.quantity > 0
                              ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105"
                              : "bg-muted text-nav-accent-dim cursor-not-allowed"
                          }
                          ${isUsing ? "animate-pulse" : ""}
                        `}
                      >
                        {isUsing ? (
                          <span className="flex items-center justify-center gap-2">
                            <Sparkles className="w-4 h-4 animate-spin" />
                            Aktiviere...
                          </span>
                        ) : (
                          "Verwenden"
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Sparkles className="w-16 h-16 mx-auto mb-4 text-nav-accent-dim opacity-50" />
                <p className="text-nav-accent-dim">
                  Keine Power-Ups im Inventar
                </p>
                <p className="text-sm text-nav-accent-dim mt-2">
                  Power-Ups erhältst du zufällig durch Aktivitäten auf der
                  Plattform
                </p>
              </div>
            )}
          </div>
        )}

        {selectedTab === "cookbook" && (
          <div className="space-y-6">
            {/* Recipes List */}
            {recipes.length > 0 ? (
              <div className="space-y-4">
                {recipes.map((recipe) => {
                  const canCraft = canCraftRecipe(recipe);
                  const Icon = iconMap[recipe.result.icon];
                  const colors = rarityColors[recipe.result.rarity];
                  const isCrafting = craftingRecipeId === recipe.id;

                  return (
                    <div
                      key={recipe.id}
                      className={`
                        border-2 rounded-lg p-4 transition-all duration-300 relative overflow-hidden
                        ${
                          recipe.unlocked
                            ? "border-border bg-card hover:shadow-lg"
                            : "border-dashed border-muted bg-muted/20 opacity-60"
                        }
                        ${isCrafting ? "animate-pulse scale-105" : ""}
                      `}
                    >
                      {/* Crafting animation overlay */}
                      {isCrafting && (
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-purple-500/20 animate-pulse z-10" />
                      )}
                      <div className="flex items-start gap-4">
                        {/* Recipe Icon */}
                        <div
                          className={`
                          w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0
                          ${recipe.unlocked ? `${colors.bg} ${colors.border} border-2` : "bg-muted border-2 border-muted"}
                        `}
                        >
                          <Icon
                            className={`w-8 h-8 ${recipe.unlocked ? colors.text : "text-nav-accent-dim"}`}
                          />
                        </div>

                        {/* Recipe Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold">{recipe.result.name}</h4>
                            {!recipe.unlocked && (
                              <span className="text-xs bg-muted px-2 py-1 rounded">
                                🔒 Gesperrt
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-nav-accent-dim mb-3">
                            {recipe.result.description}
                          </p>

                          {/* Ingredients */}
                          {recipe.unlocked && (
                            <div className="space-y-2 mb-3">
                              <div className="text-sm font-semibold">
                                Zutaten:
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {recipe.ingredients.map((ingredient, idx) => {
                                  const ingredientPowerUp = powerUps.find(
                                    (p) => p.id === ingredient.powerUpId,
                                  );
                                  const hasEnough =
                                    ingredientPowerUp &&
                                    ingredientPowerUp.quantity >=
                                      ingredient.quantity;

                                  return (
                                    <div
                                      key={idx}
                                      className={`
                                        flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
                                        ${
                                          hasEnough
                                            ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
                                            : "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300"
                                        }
                                      `}
                                    >
                                      <span>
                                        {ingredientPowerUp?.name || "Unknown"}
                                      </span>
                                      <span className="font-bold">
                                        x{ingredient.quantity}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Craft Button */}
                          {recipe.unlocked && (
                            <button
                              onClick={() => handleCraft(recipe.id)}
                              disabled={!canCraft || isCrafting}
                              className={`
                                flex items-center justify-center gap-2 px-4 py-2 rounded font-semibold text-sm transition-all duration-300 relative
                                ${
                                  canCraft
                                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105"
                                    : "bg-muted text-nav-accent-dim cursor-not-allowed"
                                }
                                ${isCrafting ? "animate-pulse" : ""}
                              `}
                            >
                              {isCrafting ? (
                                <>
                                  <Sparkles className="w-4 h-4 animate-spin" />
                                  <span className="animate-pulse">
                                    Alchemie läuft...
                                  </span>
                                  <Sparkles className="w-4 h-4 animate-spin" />
                                </>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4" />
                                  Herstellen
                                  <ArrowRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-nav-accent-dim opacity-50" />
                <p className="text-nav-accent-dim">Keine Rezepte verfügbar</p>
                <p className="text-sm text-nav-accent-dim mt-2">
                  Schalte Rezepte frei, indem du bestimmte Erfolge erreichst
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
