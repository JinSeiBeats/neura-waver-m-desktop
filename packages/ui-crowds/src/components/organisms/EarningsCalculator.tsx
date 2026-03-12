"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../atoms/dialog";
import { CustomButton, CustomCard } from "../atoms";
import { Label } from "../atoms/Label";
import { Input } from "../atoms/input";
import { Euro, TrendingUp, Calendar, Target } from "lucide-react";

interface EarningsCalculatorProps {
  open: boolean;
  onClose: () => void;
  platformFeeRate?: number;
}

export const EarningsCalculator: React.FC<EarningsCalculatorProps> = ({
  open,
  onClose,
  platformFeeRate = 15,
}) => {
  const [ordersPerMonth, setOrdersPerMonth] = useState<string>("10");
  const [averageOrderValue, setAverageOrderValue] = useState<string>("250");
  const [customFeeRate, setCustomFeeRate] = useState<string>(
    platformFeeRate.toString(),
  );

  const monthlyOrders = parseFloat(ordersPerMonth) || 0;
  const avgValue = parseFloat(averageOrderValue) || 0;
  const feeRate = parseFloat(customFeeRate) || 0;

  const monthlyGross = monthlyOrders * avgValue;
  const monthlyFees = (monthlyGross * feeRate) / 100;
  const monthlyNet = monthlyGross - monthlyFees;

  const yearlyGross = monthlyGross * 12;
  const yearlyFees = monthlyFees * 12;
  const yearlyNet = monthlyNet * 12;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Euro className="w-5 h-5 text-green-500" />
            Einnahmen-Prognose
          </DialogTitle>
          <DialogDescription>
            Berechne deine potentiellen Einnahmen basierend auf Auftragsvolumen
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Orders Per Month Input */}
          <div className="space-y-2">
            <Label htmlFor="ordersPerMonth">Aufträge pro Monat</Label>
            <div className="relative">
              <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="ordersPerMonth"
                type="number"
                min="0"
                step="1"
                value={ordersPerMonth}
                onChange={(e) => setOrdersPerMonth(e.target.value)}
                className="pl-10"
                placeholder="10"
              />
            </div>
          </div>

          {/* Average Order Value Input */}
          <div className="space-y-2">
            <Label htmlFor="avgOrderValue">
              Durchschnittlicher Auftragswert (€)
            </Label>
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="avgOrderValue"
                type="number"
                min="0"
                step="10"
                value={averageOrderValue}
                onChange={(e) => setAverageOrderValue(e.target.value)}
                className="pl-10"
                placeholder="250.00"
              />
            </div>
          </div>

          {/* Platform Fee Rate Input */}
          <div className="space-y-2">
            <Label htmlFor="feeRate">Plattformgebühr (%)</Label>
            <div className="relative">
              <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="feeRate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={customFeeRate}
                onChange={(e) => setCustomFeeRate(e.target.value)}
                className="pl-10"
                placeholder="15.0"
              />
            </div>
            <p className="text-xs text-nav-accent-dim">
              Mit Power-Ups reduzierbar auf {platformFeeRate - 10}%
            </p>
          </div>

          {/* Monthly Results */}
          <CustomCard
            className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-green-600 dark:text-green-400" />
              <h4 className="font-semibold text-sm">Monatliche Prognose</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-nav-accent-dim">Brutto-Umsatz:</span>
                <span className="font-medium">€{monthlyGross.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-red-600 dark:text-red-400">
                <span>Plattformgebühren:</span>
                <span className="font-medium">-€{monthlyFees.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-accent-dim">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Netto-Einnahmen:
                  </span>
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">
                    €{monthlyNet.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CustomCard>

          {/* Yearly Results */}
          <CustomCard
            className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h4 className="font-semibold text-sm">Jährliche Prognose</h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-nav-accent-dim">Brutto-Umsatz:</span>
                <span className="font-medium">€{yearlyGross.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-red-600 dark:text-red-400">
                <span>Plattformgebühren:</span>
                <span className="font-medium">-€{yearlyFees.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-accent-dim">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Netto-Einnahmen:
                  </span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    €{yearlyNet.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CustomCard>

          {/* Info Card */}
          <CustomCard
            className="p-3 bg-muted/50 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <p className="text-xs text-nav-accent-dim">
              💡 <strong>Tipp:</strong> Nutze Power-Ups, um deine
              Plattformgebühren zu reduzieren und mehr von deinen Einnahmen zu
              behalten!
            </p>
          </CustomCard>
        </div>

        <div className="flex gap-2">
          <CustomButton variant="outline" onClick={onClose} className="flex-1">
            Schließen
          </CustomButton>
          <CustomButton
            onClick={() => {
              setOrdersPerMonth("10");
              setAverageOrderValue("250");
              setCustomFeeRate(platformFeeRate.toString());
            }}
            variant="outline"
            className="flex-1"
          >
            Zurücksetzen
          </CustomButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};
