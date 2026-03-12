/**
 * UStVA (Umsatzsteuer-Voranmeldung) calculator.
 *
 * Computes the German VAT pre-registration report from booking entries
 * and their associated tax keys (Steuerschluessel).
 */

import type { UStVAReport, UStVAKennzahl } from "../../types/reports";
import type { BookingEntry, Steuerschluessel } from "../../types/booking";

// ---------------------------------------------------------------------------
// UStVA Kennzahl definitions (standard fields in the VAT return form)
// ---------------------------------------------------------------------------

interface KennzahlDef {
  kennzahl: string;
  bezeichnung: string;
  typ: "umsatzsteuer" | "vorsteuer";
}

/**
 * Standard UStVA Kennzahlen for the German VAT return.
 */
const USTVA_KENNZAHLEN: KennzahlDef[] = [
  // Output tax (Umsatzsteuer)
  { kennzahl: "81", bezeichnung: "Steuerpflichtige Umsaetze 19%", typ: "umsatzsteuer" },
  { kennzahl: "86", bezeichnung: "Steuerpflichtige Umsaetze 7%", typ: "umsatzsteuer" },
  { kennzahl: "41", bezeichnung: "Innergemeinschaftliche Lieferungen", typ: "umsatzsteuer" },
  { kennzahl: "43", bezeichnung: "Steuerfrei mit Vorsteuerabzug", typ: "umsatzsteuer" },
  { kennzahl: "46", bezeichnung: "Reverse Charge §13b", typ: "umsatzsteuer" },
  { kennzahl: "89", bezeichnung: "Innergemeinschaftlicher Erwerb", typ: "umsatzsteuer" },

  // Input tax (Vorsteuer)
  { kennzahl: "66", bezeichnung: "Vorsteuerbetraege", typ: "vorsteuer" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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
 * Calculate net amount from gross and tax rate.
 */
function nettoFromBrutto(brutto: number, steuersatz: number): number {
  if (steuersatz === 0) return brutto;
  return brutto / (1 + steuersatz / 100);
}

/**
 * Calculate tax amount from gross and tax rate.
 */
function steuerFromBrutto(brutto: number, steuersatz: number): number {
  if (steuersatz === 0) return 0;
  return brutto - nettoFromBrutto(brutto, steuersatz);
}

// ---------------------------------------------------------------------------
// Main function
// ---------------------------------------------------------------------------

/**
 * Calculate the UStVA (VAT pre-registration) report for a given period.
 *
 * @param entries             - All booking entries (will be filtered by period)
 * @param steuerschluesselMap - Map of tax key ID to Steuerschluessel definition
 * @param monat               - Month (1-12)
 * @param jahr                - Year (e.g., 2026)
 * @returns Complete UStVA report
 */
export function berechneUStVA(
  entries: BookingEntry[],
  steuerschluesselMap: Map<string, Steuerschluessel>,
  monat: number,
  jahr: number,
): UStVAReport {
  const periodEntries = filterByPeriod(entries, monat, jahr);

  // Accumulate per Kennzahl
  const kennzahlAccum = new Map<string, { bemessungsgrundlage: number; steuer: number }>();

  // Initialize all known Kennzahlen
  for (const def of USTVA_KENNZAHLEN) {
    kennzahlAccum.set(def.kennzahl, { bemessungsgrundlage: 0, steuer: 0 });
  }

  // Process each entry that has a Steuerschluessel
  for (const entry of periodEntries) {
    if (!entry.steuerschluessel) continue;

    const stKey = steuerschluesselMap.get(entry.steuerschluessel);
    if (!stKey) continue;

    const kennzahl = stKey.ustvaKennzahl;
    if (!kennzahl) continue;

    // Ensure the Kennzahl exists in our accumulator
    if (!kennzahlAccum.has(kennzahl)) {
      kennzahlAccum.set(kennzahl, { bemessungsgrundlage: 0, steuer: 0 });
    }

    const accum = kennzahlAccum.get(kennzahl)!;
    const betrag = entry.betrag;
    const netto = nettoFromBrutto(betrag, stKey.steuersatz);
    const steuerBetrag = steuerFromBrutto(betrag, stKey.steuersatz);

    accum.bemessungsgrundlage += Math.round(netto * 100) / 100;
    accum.steuer += Math.round(steuerBetrag * 100) / 100;
  }

  // Build the Kennzahlen record
  const kennzahlen: Record<string, UStVAKennzahl> = {};
  let umsatzsteuerGesamt = 0;
  let vorsteuerGesamt = 0;

  for (const def of USTVA_KENNZAHLEN) {
    const accum = kennzahlAccum.get(def.kennzahl);
    if (!accum) continue;

    kennzahlen[def.kennzahl] = {
      bemessungsgrundlage: Math.round(accum.bemessungsgrundlage * 100) / 100,
      steuer: Math.round(accum.steuer * 100) / 100,
    };

    if (def.typ === "umsatzsteuer") {
      umsatzsteuerGesamt += accum.steuer;
    } else {
      vorsteuerGesamt += accum.steuer;
    }
  }

  // Also check for any non-standard Kennzahlen that were accumulated
  for (const [kz, accum] of kennzahlAccum) {
    if (!(kz in kennzahlen) && (accum.bemessungsgrundlage !== 0 || accum.steuer !== 0)) {
      kennzahlen[kz] = {
        bemessungsgrundlage: Math.round(accum.bemessungsgrundlage * 100) / 100,
        steuer: Math.round(accum.steuer * 100) / 100,
      };
    }
  }

  umsatzsteuerGesamt = Math.round(umsatzsteuerGesamt * 100) / 100;
  vorsteuerGesamt = Math.round(vorsteuerGesamt * 100) / 100;

  const pad2 = (n: number) => n.toString().padStart(2, "0");

  return {
    zeitraum: `${jahr}-${pad2(monat)}`,
    kennzahlen,
    umsatzsteuerGesamt,
    vorsteuerGesamt,
    zahllast: Math.round((umsatzsteuerGesamt - vorsteuerGesamt) * 100) / 100,
  };
}
