/**
 * BWA (Betriebswirtschaftliche Auswertung) generator.
 *
 * Implements BWA Form 01 with 26 standard positions.
 * Takes an array of booking entries and produces a structured BWA report
 * for a given month and year.
 */

import type { BWAReport, BWAPosition } from "../../types/reports";
import type { BookingEntry } from "../../types/booking";

// ---------------------------------------------------------------------------
// BWA Position definitions
// ---------------------------------------------------------------------------

interface BWAPositionDef {
  nr: number;
  bezeichnung: string;
  /** Account range as [start, end] inclusive, or null for sum positions */
  kontenbereich: [number, number] | null;
  /** For sum positions: which positions to sum (positive = add, negative = subtract) */
  summeVon?: number[];
}

/**
 * BWA Form 01 position definitions.
 *
 * Positions 1-3:   Revenue components
 * Position 4:      Gesamtleistung (total output = sum of 1+2+3)
 * Position 5:      Material costs
 * Position 6:      Rohertrag (gross profit = 4-5)
 * Positions 7-8:   Other operating income + betrieblicher Rohertrag
 * Positions 9-18:  Cost categories
 * Position 19:     Gesamtkosten (total costs)
 * Position 20:     Betriebsergebnis (operating result)
 * Positions 21-26: Financial result and taxes
 */
const BWA_POSITIONS: BWAPositionDef[] = [
  // Revenue
  {
    nr: 1,
    bezeichnung: "Umsatzerloese",
    kontenbereich: [8000, 8799],
  },
  {
    nr: 2,
    bezeichnung: "Bestandsveraenderungen",
    kontenbereich: [8900, 8999],
  },
  {
    nr: 3,
    bezeichnung: "Aktivierte Eigenleistungen",
    kontenbereich: [8800, 8899],
  },
  {
    nr: 4,
    bezeichnung: "Gesamtleistung",
    kontenbereich: null,
    summeVon: [1, 2, 3],
  },

  // Material
  {
    nr: 5,
    bezeichnung: "Materialaufwand",
    kontenbereich: [3000, 3999],
  },
  {
    nr: 6,
    bezeichnung: "Rohertrag",
    kontenbereich: null,
    summeVon: [4, -5],
  },

  // Other operating income
  {
    nr: 7,
    bezeichnung: "Sonstige betriebliche Erloese",
    kontenbereich: [2500, 2999],
  },
  {
    nr: 8,
    bezeichnung: "Betrieblicher Rohertrag",
    kontenbereich: null,
    summeVon: [6, 7],
  },

  // Cost categories (Kontenklasse 4)
  {
    nr: 9,
    bezeichnung: "Personalkosten",
    kontenbereich: [4000, 4199],
  },
  {
    nr: 10,
    bezeichnung: "Raumkosten",
    kontenbereich: [4200, 4299],
  },
  {
    nr: 11,
    bezeichnung: "Betriebliche Steuern",
    kontenbereich: [4300, 4399],
  },
  {
    nr: 12,
    bezeichnung: "Versicherungen/Beitraege",
    kontenbereich: [4360, 4399],
  },
  {
    nr: 13,
    bezeichnung: "Fahrzeugkosten",
    kontenbereich: [4500, 4599],
  },
  {
    nr: 14,
    bezeichnung: "Werbe-/Reisekosten",
    kontenbereich: [4600, 4699],
  },
  {
    nr: 15,
    bezeichnung: "Kosten der Warenabgabe",
    kontenbereich: [4700, 4799],
  },
  {
    nr: 16,
    bezeichnung: "Abschreibungen",
    kontenbereich: [4800, 4899],
  },
  {
    nr: 17,
    bezeichnung: "Reparatur/Instandhaltung",
    kontenbereich: [4900, 4949],
  },
  {
    nr: 18,
    bezeichnung: "Sonstige Kosten",
    kontenbereich: [4950, 4999],
  },
  {
    nr: 19,
    bezeichnung: "Gesamtkosten",
    kontenbereich: null,
    summeVon: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
  },
  {
    nr: 20,
    bezeichnung: "Betriebsergebnis",
    kontenbereich: null,
    summeVon: [8, -19],
  },

  // Financial result
  {
    nr: 21,
    bezeichnung: "Zinsertraege",
    kontenbereich: [7100, 7199],
  },
  {
    nr: 22,
    bezeichnung: "Zinsaufwendungen",
    kontenbereich: [7300, 7399],
  },
  {
    nr: 23,
    bezeichnung: "Neutrales Ergebnis",
    kontenbereich: null,
    summeVon: [21, -22],
  },
  {
    nr: 24,
    bezeichnung: "Ergebnis vor Steuern",
    kontenbereich: null,
    summeVon: [20, 23],
  },

  // Taxes and final result
  {
    nr: 25,
    bezeichnung: "Steuern vom Einkommen und Ertrag",
    kontenbereich: [7600, 7699],
  },
  {
    nr: 26,
    bezeichnung: "Vorlaeufiges Ergebnis",
    kontenbereich: null,
    summeVon: [24, -25],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Parse an account number string to an integer for range comparisons.
 */
function parseKontonummer(konto: string): number {
  const num = parseInt(konto, 10);
  return isNaN(num) ? -1 : num;
}

/**
 * Filter entries to those matching the given month and year.
 */
function filterByPeriod(
  entries: BookingEntry[],
  monat: number,
  jahr: number,
): BookingEntry[] {
  return entries.filter((entry) => {
    if (!entry.datum || entry.datum.length < 10) return false;
    const entryYear = parseInt(entry.datum.slice(0, 4), 10);
    const entryMonth = parseInt(entry.datum.slice(5, 7), 10);
    return entryYear === jahr && entryMonth === monat;
  });
}

/**
 * Sum amounts for entries whose konto or gegenkonto falls within the given range.
 * The betrag is always positive in BookingEntry; the sollHaben field indicates direction.
 * For revenue accounts (class 2, 7, 8): "H" (credit) entries add, "S" (debit) entries subtract.
 * For expense accounts (class 3, 4): "S" (debit) entries add, "H" (credit) entries subtract.
 */
function sumForKontenbereich(
  entries: BookingEntry[],
  start: number,
  end: number,
): number {
  let total = 0;

  for (const entry of entries) {
    const kontoNum = parseKontonummer(entry.konto);
    const gegenkontoNum = parseKontonummer(entry.gegenkonto);

    if (kontoNum >= start && kontoNum <= end) {
      // Konto is in range: debit side
      const amount = entry.sollHaben === "S" ? entry.betrag : -entry.betrag;
      total += amount;
    } else if (gegenkontoNum >= start && gegenkontoNum <= end) {
      // Gegenkonto is in range: credit side
      const amount = entry.sollHaben === "H" ? entry.betrag : -entry.betrag;
      total += amount;
    }
  }

  return total;
}

// ---------------------------------------------------------------------------
// Main function
// ---------------------------------------------------------------------------

/**
 * Generate a BWA report for the given period.
 *
 * @param entries - All booking entries (will be filtered by period)
 * @param monat   - Month (1-12)
 * @param jahr    - Year (e.g., 2026)
 * @returns Complete BWA report
 */
export function generateBWA(
  entries: BookingEntry[],
  monat: number,
  jahr: number,
): BWAReport {
  const periodEntries = filterByPeriod(entries, monat, jahr);

  // First pass: calculate direct (account-range) positions
  const positionValues = new Map<number, number>();

  for (const def of BWA_POSITIONS) {
    if (def.kontenbereich) {
      const [start, end] = def.kontenbereich;
      positionValues.set(def.nr, sumForKontenbereich(periodEntries, start, end));
    }
  }

  // Second pass: calculate sum positions (depends on direct positions being set)
  // Iterate in order so that dependent sums are resolved correctly
  for (const def of BWA_POSITIONS) {
    if (def.summeVon) {
      let sum = 0;
      for (const ref of def.summeVon) {
        const posNum = Math.abs(ref);
        const value = positionValues.get(posNum) ?? 0;
        sum += ref < 0 ? -value : value;
      }
      positionValues.set(def.nr, sum);
    }
  }

  // Build the position list
  const positionen: BWAPosition[] = BWA_POSITIONS.map((def) => {
    const pos: BWAPosition = {
      nr: def.nr,
      bezeichnung: def.bezeichnung,
      betrag: positionValues.get(def.nr) ?? 0,
    };

    if (def.kontenbereich) {
      pos.kontenVon = String(def.kontenbereich[0]);
      pos.kontenBis = String(def.kontenbereich[1]);
    }

    if (def.kontenbereich === null) {
      pos.isSumme = true;
    }

    return pos;
  });

  const pad2 = (n: number) => n.toString().padStart(2, "0");

  return {
    zeitraum: `${pad2(monat)}/${jahr}`,
    positionen,
  };
}
