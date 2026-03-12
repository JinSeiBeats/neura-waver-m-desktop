"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Euro,
  Calendar,
} from "lucide-react";

interface WalletAnalyticsProps {
  userRole: "CREATOR" | "BUSINESS" | string;
  earnings?: number;
  spending?: number;
  completedOrders?: number;
  averageOrderValue?: number;
  thisMonthEarnings?: number;
  thisMonthSpending?: number;
  className?: string;
}

export const WalletAnalytics: React.FC<WalletAnalyticsProps> = ({
  userRole,
  earnings = 0,
  spending = 0,
  completedOrders = 0,
  averageOrderValue = 0,
  thisMonthEarnings = 0,
  thisMonthSpending = 0,
  className,
}) => {
  const isCreator = userRole === "CREATOR";
  const isBusiness = userRole === "BUSINESS";

  const stats = isCreator
    ? [
        {
          title: "Gesamt Einnahmen",
          value: `${earnings.toFixed(2)} €`,
          icon: TrendingUp,
          color: "text-semantic-success",
          bgColor: "bg-semantic-success-light",
        },
        {
          title: "Diesen Monat",
          value: `${thisMonthEarnings.toFixed(2)} €`,
          icon: Calendar,
          color: "text-semantic-info",
          bgColor: "bg-semantic-info-light",
        },
        {
          title: "Abgeschlossene Aufträge",
          value: completedOrders.toString(),
          icon: ShoppingBag,
          color: "text-semantic-premium",
          bgColor: "bg-semantic-premium-light",
        },
        {
          title: "Durchschnitt pro Auftrag",
          value: `${averageOrderValue.toFixed(2)} €`,
          icon: Euro,
          color: "text-semantic-warning",
          bgColor: "bg-semantic-warning-light",
        },
      ]
    : [
        {
          title: "Gesamt Ausgaben",
          value: `${spending.toFixed(2)} €`,
          icon: TrendingDown,
          color: "text-semantic-warning",
          bgColor: "bg-semantic-warning-light",
        },
        {
          title: "Diesen Monat",
          value: `${thisMonthSpending.toFixed(2)} €`,
          icon: Calendar,
          color: "text-semantic-info",
          bgColor: "bg-semantic-info-light",
        },
        {
          title: "Abgeschlossene Aufträge",
          value: completedOrders.toString(),
          icon: ShoppingBag,
          color: "text-semantic-premium",
          bgColor: "bg-semantic-premium-light",
        },
        {
          title: "Durchschnitt pro Auftrag",
          value: `${averageOrderValue.toFixed(2)} €`,
          icon: Euro,
          color: "text-semantic-success",
          bgColor: "bg-semantic-success-light",
        },
      ];

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <h2 className="text-2xl font-semibold">Analytics</h2>
        <p className="text-sm text-nav-accent-dim mt-1">
          {isCreator && "Übersicht deiner Einnahmen und Statistiken"}
          {isBusiness && "Übersicht deiner Ausgaben und Statistiken"}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-card border rounded-lg p-6 hover:shadow-md transition-shadow"
                style={{ borderColor: "var(--color-primary)" }}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-nav-accent-dim">{stat.title}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Card */}
        <div className="mt-6 bg-primary/10 border border-primary/20 rounded-lg p-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <span>ℹ️</span> Information
          </h3>
          {isCreator && (
            <p className="text-sm text-nav-accent-dim">
              Die Statistiken zeigen alle abgeschlossenen Aufträge. Du kannst
              deine Mindestpreise unter dem Reiter "Preise" verwalten.
            </p>
          )}
          {isBusiness && (
            <p className="text-sm text-nav-accent-dim">
              Die Statistiken zeigen alle abgeschlossenen Aufträge. Detaillierte
              Zahlungshistorie findest du unter "Verlauf".
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
