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
import { FileText, Calculator, AlertCircle, Euro } from "lucide-react";

interface TaxCalculatorProps {
  open: boolean;
  onClose: () => void;
}

export const TaxCalculator: React.FC<TaxCalculatorProps> = ({
  open,
  onClose,
}) => {
  const [annualIncome, setAnnualIncome] = useState<string>("30000");
  const [businessExpenses, setBusinessExpenses] = useState<string>("5000");
  const [taxRate, setTaxRate] = useState<string>("30");

  const income = parseFloat(annualIncome) || 0;
  const expenses = parseFloat(businessExpenses) || 0;
  const rate = parseFloat(taxRate) || 0;

  const taxableIncome = Math.max(0, income - expenses);
  const estimatedTax = (taxableIncome * rate) / 100;
  const netIncome = income - expenses - estimatedTax;
  const effectiveTaxRate = income > 0 ? (estimatedTax / income) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-500" />
            Steuerrechner
          </DialogTitle>
          <DialogDescription>
            Schätze deine Steuerlast und plane deine Finanzen
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Annual Income Input */}
          <div className="space-y-2">
            <Label htmlFor="annualIncome">Jahreseinkommen (€)</Label>
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="annualIncome"
                type="number"
                min="0"
                step="1000"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="pl-10"
                placeholder="30000"
              />
            </div>
          </div>

          {/* Business Expenses Input */}
          <div className="space-y-2">
            <Label htmlFor="businessExpenses">Betriebsausgaben (€)</Label>
            <div className="relative">
              <Calculator className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="businessExpenses"
                type="number"
                min="0"
                step="100"
                value={businessExpenses}
                onChange={(e) => setBusinessExpenses(e.target.value)}
                className="pl-10"
                placeholder="5000"
              />
            </div>
            <p className="text-xs text-nav-accent-dim">
              Equipment, Software, Werbung, etc.
            </p>
          </div>

          {/* Tax Rate Input */}
          <div className="space-y-2">
            <Label htmlFor="taxRate">Steuersatz (%)</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim" />
              <Input
                id="taxRate"
                type="number"
                min="0"
                max="100"
                step="1"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="pl-10"
                placeholder="30"
              />
            </div>
            <p className="text-xs text-nav-accent-dim">
              Durchschnittlicher Steuersatz (inkl. Einkommensteuer,
              Solidaritätszuschlag)
            </p>
          </div>

          {/* Tax Breakdown Results */}
          <CustomCard
            className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-nav-accent-dim">Brutto-Einkommen:</span>
                <span className="font-medium">€{income.toFixed(2)}</span>
              </div>

              <div className="flex items-center justify-between text-sm text-blue-600 dark:text-blue-400">
                <span>Betriebsausgaben:</span>
                <span className="font-medium">-€{expenses.toFixed(2)}</span>
              </div>

              <div className="pt-2 border-t border-accent-dim">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">
                    Zu versteuerndes Einkommen:
                  </span>
                  <span className="font-semibold">
                    €{taxableIncome.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-orange-600 dark:text-orange-400">
                <span>Geschätzte Steuerlast ({rate}%):</span>
                <span className="font-medium">-€{estimatedTax.toFixed(2)}</span>
              </div>

              <div className="pt-3 border-t-2 border-accent-medium">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Netto-Einkommen:
                  </span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    €{netIncome.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-nav-accent-dim">
                  Effektiver Steuersatz:
                </span>
                <span className="font-medium">
                  {effectiveTaxRate.toFixed(2)}%
                </span>
              </div>
            </div>
          </CustomCard>

          {/* Warning Card */}
          <CustomCard
            className="p-3 bg-yellow-50 dark:bg-yellow-950 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="flex gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-800 dark:text-yellow-200">
                <strong>Hinweis:</strong> Dies ist nur eine vereinfachte
                Schätzung. Für eine genaue Steuerberechnung wende dich bitte an
                einen Steuerberater.
              </p>
            </div>
          </CustomCard>

          {/* Info Card */}
          <CustomCard
            className="p-3 bg-muted/50 border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <p className="text-xs text-nav-accent-dim">
              💡 <strong>Tipp:</strong> Halte alle Belege für Betriebsausgaben
              bereit und plane Steuerrücklagen von ca. 25-35% deines
              Nettoeinkommens ein.
            </p>
          </CustomCard>
        </div>

        <div className="flex gap-2">
          <CustomButton variant="outline" onClick={onClose} className="flex-1">
            Schließen
          </CustomButton>
          <CustomButton
            onClick={() => {
              setAnnualIncome("30000");
              setBusinessExpenses("5000");
              setTaxRate("30");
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
