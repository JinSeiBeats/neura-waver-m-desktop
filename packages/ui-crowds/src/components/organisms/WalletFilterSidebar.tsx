"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  Settings,
  History,
  BarChart3,
  Calculator,
  Crown,
  Percent,
  Euro,
  FileText,
} from "lucide-react";

interface WalletFilterSidebarProps {
  selectedView: "overview" | "history" | "pricing";
  onViewChange: (view: "overview" | "history" | "pricing") => void;
  userRole: "CREATOR" | "BUSINESS" | string;
  currentPlan?:
    | "FREE"
    | "CREATOR_PRO"
    | "BUSINESS_PRO"
    | "AGENCY_BASIC"
    | "AGENCY_PRO";
  onCalculatorClick?: (calculator: "fee" | "earnings" | "tax") => void;
  className?: string;
}

export const WalletFilterSidebar: React.FC<WalletFilterSidebarProps> = ({
  selectedView,
  onViewChange,
  userRole,
  currentPlan = "FREE",
  onCalculatorClick,
  className,
}) => {
  const isCreator = userRole === "CREATOR";
  const isBusiness = userRole === "BUSINESS";

  const filterOptions: Array<{
    value: "overview" | "history" | "pricing";
    label: string;
    icon: typeof BarChart3;
    description: string;
  }> = [
    {
      value: "overview",
      label: "Übersicht",
      icon: BarChart3,
      description: "Analytics & Statistiken",
    },
    {
      value: "history",
      label: "Verlauf",
      icon: History,
      description: "Zahlungshistorie",
    },
  ];

  // Add pricing view only for creators
  if (isCreator) {
    filterOptions.push({
      value: "pricing",
      label: "Preise",
      icon: Settings,
      description: "Mindestpreise verwalten",
    });
  }

  return (
    <div className={`p-6 space-y-4 ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          {isCreator && <TrendingUp className="w-5 h-5 text-green-500" />}
          {isBusiness && <TrendingDown className="w-5 h-5 text-orange-500" />}
          <h3 className="font-semibold text-lg">Wallet</h3>
        </div>
        <p className="text-xs text-nav-accent-dim">
          {isCreator && "Verwalte Einnahmen und Preise"}
          {isBusiness && "Übersicht deiner Ausgaben"}
        </p>
      </div>

      {/* Filter Options */}
      <div className="space-y-2">
        {filterOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              onClick={() => onViewChange(option.value)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                selectedView === option.value
                  ? "bg-primary text-white"
                  : "hover:bg-muted"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5" />
                <div>
                  <div className="font-medium">{option.label}</div>
                  <div
                    className={`text-xs ${
                      selectedView === option.value
                        ? "text-white/70"
                        : "text-nav-accent-dim"
                    }`}
                  >
                    {option.description}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Calculators */}
      <div className="pt-4 border-t border-accent-dim">
        <p className="text-xs font-semibold text-nav-accent-dim mb-2 px-4">
          Rechner
        </p>
        <div className="space-y-1">
          <button
            onClick={() => onCalculatorClick?.("fee")}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
          >
            <Percent className="w-4 h-4 text-blue-500" />
            <span>Gebührenrechner</span>
          </button>
          <button
            onClick={() => onCalculatorClick?.("earnings")}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
          >
            <Euro className="w-4 h-4 text-green-500" />
            <span>Einnahmen-Prognose</span>
          </button>
          <button
            onClick={() => onCalculatorClick?.("tax")}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
          >
            <FileText className="w-4 h-4 text-orange-500" />
            <span>Steuerrechner</span>
          </button>
        </div>
      </div>

      {/* Subscription Plans */}
      <div className="pt-4 border-t border-accent-dim">
        <p className="text-xs font-semibold text-nav-accent-dim mb-2 px-4">
          Abonnement
        </p>
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Crown
              className={`w-5 h-5 ${currentPlan !== "FREE" ? "text-yellow-500" : "text-nav-accent-dim"}`}
            />
            <span className="font-semibold text-sm">
              {currentPlan === "FREE" && "Free Plan"}
              {currentPlan === "CREATOR_PRO" && "Creator Pro"}
              {currentPlan === "BUSINESS_PRO" && "Business Pro"}
              {currentPlan === "AGENCY_BASIC" && "Agency Basic"}
              {currentPlan === "AGENCY_PRO" && "Agency Pro"}
            </span>
          </div>
          <p className="text-xs text-nav-accent-dim mb-3">
            {currentPlan === "FREE" && "Upgrade für mehr Features"}
            {currentPlan !== "FREE" && "Aktives Premium-Abonnement"}
          </p>
          <a
            href="/settings/subscription"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-white text-xs font-medium hover:bg-primary/90 transition-colors"
          >
            {currentPlan === "FREE" ? "Jetzt upgraden" : "Plan verwalten"}
          </a>
        </div>
      </div>
    </div>
  );
};
