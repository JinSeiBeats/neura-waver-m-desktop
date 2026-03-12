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
import { Percent, Euro, TrendingDown } from "lucide-react";

interface FeeCalculatorProps {
  open: boolean;
  onClose: () => void;
  platformFeeRate?: number; // Default platform fee percentage
}

export const FeeCalculator: React.FC<FeeCalculatorProps> = ({
  open,
  onClose,
  platformFeeRate = 15, // Default 15% platform fee
}) => {
  const [orderAmount, setOrderAmount] = useState<string>("100");
  const [customFeeRate, setCustomFeeRate] = useState<string>(
    platformFeeRate.toString(),
  );

  const grossAmount = parseFloat(orderAmount) || 0;
  const feePercentage = parseFloat(customFeeRate) || 0;
  const platformFee = (grossAmount * feePercentage) / 100;
  const netEarnings = grossAmount - platformFee;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Percent className="w-5 h-5 text-blue-500" />
            Gebührenrechner
          </DialogTitle>
          <DialogDescription>
            Berechne deine Netto-Einnahmen nach Plattformgebühren
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Order Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="orderAmount">Auftragswert (€)</Label>
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="orderAmount"
                type="number"
                min="0"
                step="0.01"
                value={orderAmount}
                onChange={(e) => setOrderAmount(e.target.value)}
                className="pl-10"
                placeholder="100.00"
              />
            </div>
          </div>

          {/* Platform Fee Rate Input */}
          <div className="space-y-2">
            <Label htmlFor="feeRate">Plattformgebühr (%)</Label>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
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
              Standard: {platformFeeRate}% • Mit Power-Ups: bis zu -
              {platformFeeRate - 5}%
            </p>
          </div>

          {/* Results */}
          <CustomCard
            className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-nav-accent-dim">
                  Brutto-Betrag:
                </span>
                <span className="text-lg font-semibold">
                  €{grossAmount.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between text-red-600 dark:text-red-400">
                <span className="text-sm flex items-center gap-1">
                  <TrendingDown className="w-4 h-4" />
                  Plattformgebühr ({feePercentage}%):
                </span>
                <span className="text-lg font-semibold">
                  -€{platformFee.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-accent-dim">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Deine Netto-Einnahmen:
                  </span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    €{netEarnings.toFixed(2)}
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
              💡 <strong>Tipp:</strong> Mit Economic Benefits Power-Ups kannst
              du die Plattformgebühr um bis zu 30% reduzieren!
            </p>
          </CustomCard>
        </div>

        <div className="flex gap-2">
          <CustomButton variant="outline" onClick={onClose} className="flex-1">
            Schließen
          </CustomButton>
          <CustomButton
            onClick={() => {
              setOrderAmount("100");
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
