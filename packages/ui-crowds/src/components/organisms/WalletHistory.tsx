"use client";

import React from "react";
import { ArrowUpRight, ArrowDownLeft, Calendar, User } from "lucide-react";

export interface WalletTransaction {
  id: string;
  orderId: string;
  amount: number;
  type: "earnings" | "spending";
  date: Date | string;
  status: "COMPLETED" | "PENDING" | "CANCELLED";
  partnerName?: string;
  serviceType?: string;
}

interface WalletHistoryProps {
  transactions: WalletTransaction[];
  loading?: boolean;
  onTransactionClick?: (transaction: WalletTransaction) => void;
  className?: string;
}

export const WalletHistory: React.FC<WalletHistoryProps> = ({
  transactions,
  loading = false,
  onTransactionClick,
  className,
}) => {
  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "text-green-500 bg-green-500/10";
      case "PENDING":
        return "text-orange-500 bg-orange-500/10";
      case "CANCELLED":
        return "text-red-500 bg-red-500/10";
      default:
        return "text-nav-accent-dim bg-muted";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Abgeschlossen";
      case "PENDING":
        return "Ausstehend";
      case "CANCELLED":
        return "Storniert";
      default:
        return status;
    }
  };

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <h2 className="text-2xl font-semibold">Zahlungshistorie</h2>
        <p className="text-sm text-nav-accent-dim mt-1">
          Alle Transaktionen und Aufträge
        </p>
      </div>

      {/* Transaction List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center text-nav-accent-dim">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">Keine Transaktionen</p>
              <p className="text-sm">
                Abgeschlossene Aufträge werden hier angezeigt
              </p>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                onClick={() => onTransactionClick?.(transaction)}
                className={`bg-card border rounded-lg p-4 transition-all ${
                  onTransactionClick
                    ? "cursor-pointer hover:shadow-md hover:border-primary/50"
                    : ""
                }`}
                style={{ borderColor: "var(--color-primary)" }}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div
                    className={`p-3 rounded-lg ${
                      transaction.type === "earnings"
                        ? "bg-green-500/10"
                        : "bg-orange-500/10"
                    }`}
                  >
                    {transaction.type === "earnings" ? (
                      <ArrowDownLeft className="w-5 h-5 text-green-500" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5 text-orange-500" />
                    )}
                  </div>

                  {/* Transaction Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-medium truncate">
                        {transaction.serviceType || "Auftrag"}
                      </p>
                      <p
                        className={`font-bold text-lg ${
                          transaction.type === "earnings"
                            ? "text-green-500"
                            : "text-orange-500"
                        }`}
                      >
                        {transaction.type === "earnings" ? "+" : "-"}
                        {transaction.amount.toFixed(2)} €
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-nav-accent-dim">
                      {transaction.partnerName && (
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span className="truncate">
                            {transaction.partnerName}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(transaction.date)}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          transaction.status,
                        )}`}
                      >
                        {getStatusLabel(transaction.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
