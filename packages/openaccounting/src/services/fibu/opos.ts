/**
 * OPOS (Offene Posten) helper functions.
 *
 * Provides formatting and calculation utilities for open items.
 * The actual DB queries live in the app's query layer; this module
 * only contains pure helper functions.
 */

import type { OPOSItem } from "../../types/reports";

/**
 * Format an amount as German-locale currency (EUR).
 *
 * @param amount - The numeric amount
 * @returns Formatted string like "1.234,56 EUR"
 */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

/**
 * Format an ISO date string to German locale format.
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Formatted string like "08.03.2026" or empty string if invalid
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("de-DE");
}

/**
 * Calculate the number of days an item is overdue.
 *
 * @param dueDate - Due date in ISO format (YYYY-MM-DD)
 * @returns Number of days overdue (0 if not yet due)
 */
export function calculateDaysOverdue(dueDate: string): number {
  if (!dueDate) return 0;
  const due = new Date(dueDate);
  if (isNaN(due.getTime())) return 0;
  const now = new Date();
  return Math.max(
    0,
    Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)),
  );
}

/**
 * Summarize a list of OPOS items by type.
 *
 * @param items - Array of OPOSItem
 * @returns Summary with totals per type
 */
export function summarizeOPOS(items: OPOSItem[]): {
  debitoren: { count: number; total: number; offen: number };
  kreditoren: { count: number; total: number; offen: number };
} {
  const result = {
    debitoren: { count: 0, total: 0, offen: 0 },
    kreditoren: { count: 0, total: 0, offen: 0 },
  };

  for (const item of items) {
    const bucket = item.typ === "debitor" ? result.debitoren : result.kreditoren;
    bucket.count++;
    bucket.total += item.betrag;
    bucket.offen += item.offen;
  }

  return result;
}
