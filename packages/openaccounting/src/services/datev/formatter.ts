/**
 * DATEV EXTF formatter for Buchungsstapel export.
 *
 * Generates CSV files in the DATEV EXTF format (semicolon-delimited,
 * quoted fields, Windows-1252 encoding conventions).
 */

// ---------------------------------------------------------------------------
// Interfaces
// ---------------------------------------------------------------------------

export interface DatevConfig {
  consultantNumber: string;
  clientNumber: string;
  /** Fiscal year start in YYYYMMDD format */
  fiscalYearStart: string;
  /** Account number length (default 4) */
  accountLength?: number;
}

export interface DatevTransaction {
  amount: number;
  /** Date in ISO format YYYY-MM-DD */
  date: string;
  reference?: string;
  counterparty?: string;
  currency?: string;
  konto?: string;
  gegenkonto?: string;
  steuerschluessel?: string;
  id?: string;
}

// ---------------------------------------------------------------------------
// Buchungsstapel field definitions (DATEV EXTF standard)
// ---------------------------------------------------------------------------

export const BUCHUNGSSTAPEL_FIELDS = [
  "Umsatz (ohne Soll/Haben-Kz)",
  "Soll/Haben-Kennzeichen",
  "WKZ Umsatz",
  "Kurs",
  "Basis-Umsatz",
  "WKZ Basis-Umsatz",
  "Konto",
  "Gegenkonto (ohne BU-Schlüssel)",
  "BU-Schlüssel",
  "Belegdatum",
  "Belegfeld 1",
  "Belegfeld 2",
  "Skonto",
  "Buchungstext",
  "Postensperre",
  "Diverse Adressnummer",
  "Geschäftspartnerbank",
  "Sachverhalt",
  "Zinssperre",
  "Beleglink",
  "Beleginfo - Art 1",
  "Beleginfo - Inhalt 1",
  "Beleginfo - Art 2",
  "Beleginfo - Inhalt 2",
  "Beleginfo - Art 3",
  "Beleginfo - Inhalt 3",
  "Beleginfo - Art 4",
  "Beleginfo - Inhalt 4",
  "Beleginfo - Art 5",
  "Beleginfo - Inhalt 5",
  "Beleginfo - Art 6",
  "Beleginfo - Inhalt 6",
  "Beleginfo - Art 7",
  "Beleginfo - Inhalt 7",
  "Beleginfo - Art 8",
  "Beleginfo - Inhalt 8",
  "KOST1 - Kostenstelle",
  "KOST2 - Kostenstelle",
  "Kost-Menge",
  "EU-Mitgliedstaat u. UStID",
  "EU-Steuersatz",
  "Abw. Versteuerungsart",
  "Sachverhalt L+L",
  "Funktionsergänzung L+L",
  "BU 49 Hauptfunktionstyp",
  "BU 49 Hauptfunktionsnummer",
  "BU 49 Funktionsergänzung",
  "Zusatzinformation - Art 1",
  "Zusatzinformation- Inhalt 1",
  "Zusatzinformation - Art 2",
  "Zusatzinformation- Inhalt 2",
  "Zusatzinformation - Art 3",
  "Zusatzinformation- Inhalt 3",
  "Zusatzinformation - Art 4",
  "Zusatzinformation- Inhalt 4",
  "Zusatzinformation - Art 5",
  "Zusatzinformation- Inhalt 5",
  "Zusatzinformation - Art 6",
  "Zusatzinformation- Inhalt 6",
  "Zusatzinformation - Art 7",
  "Zusatzinformation- Inhalt 7",
  "Zusatzinformation - Art 8",
  "Zusatzinformation- Inhalt 8",
  "Zusatzinformation - Art 9",
  "Zusatzinformation- Inhalt 9",
  "Zusatzinformation - Art 10",
  "Zusatzinformation- Inhalt 10",
  "Stück",
  "Gewicht",
  "Zahlweise",
  "Forderungsart",
  "Veranlagungsjahr",
  "Zugeordnete Fälligkeit",
  "Skontotyp",
  "Auftragsnummer",
  "Land",
  "Abrechnungsreferenz",
  "BVV-Position",
  "EU-Mitgliedstaat u. UStID Ursprung",
  "EU-Steuersatz Ursprung",
] as const;

// ---------------------------------------------------------------------------
// Helper: pad number to two digits
// ---------------------------------------------------------------------------

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

// ---------------------------------------------------------------------------
// Format the EXTF header line
// ---------------------------------------------------------------------------

/**
 * Generates the DATEV EXTF header line.
 *
 * @param fromDate - Start of the booking period
 * @param toDate   - End of the booking period
 * @param config   - DATEV client/consultant configuration
 * @returns A semicolon-separated header string with quoted fields
 */
export function formatDatevHeader(
  fromDate: Date,
  toDate: Date,
  config: DatevConfig,
): string {
  const now = new Date();
  const timestamp =
    `${now.getFullYear()}` +
    pad2(now.getMonth() + 1) +
    pad2(now.getDate()) +
    pad2(now.getHours()) +
    pad2(now.getMinutes()) +
    pad2(now.getSeconds()) +
    "000";

  const accountLength = config.accountLength ?? 4;

  const fromStr =
    `${fromDate.getFullYear()}` +
    pad2(fromDate.getMonth() + 1) +
    pad2(fromDate.getDate());

  const toStr =
    `${toDate.getFullYear()}` +
    pad2(toDate.getMonth() + 1) +
    pad2(toDate.getDate());

  const headerFields: string[] = [
    "EXTF",
    "700",
    "21",
    "Buchungsstapel",
    "9",
    timestamp,
    "",
    "",
    "",
    "",
    config.consultantNumber,
    config.clientNumber,
    config.fiscalYearStart,
    String(accountLength),
    fromStr,
    toStr,
    "",
    "",
    "1",
    "0",
    "0",
    "",
    "",
    "",
    "",
    "",
  ];

  return headerFields.map((f) => `"${f}"`).join(";");
}

// ---------------------------------------------------------------------------
// Convert a single transaction to a DATEV row
// ---------------------------------------------------------------------------

/**
 * Maps a transaction object to a DATEV row keyed by Buchungsstapel field names.
 *
 * @param tx - The transaction to convert
 * @returns A record with one entry per Buchungsstapel field
 */
export function transactionToDatevRow(
  tx: DatevTransaction,
): Record<string, string> {
  const amount = tx.amount ?? 0;
  const sollHaben = amount < 0 ? "S" : "H";
  const absAmount = Math.abs(amount);

  // Parse date to DDMM format
  let belegdatum = "";
  const txDate = tx.date ?? "";
  if (txDate.length >= 10) {
    const month = txDate.slice(5, 7);
    const day = txDate.slice(8, 10);
    belegdatum = `${day}${month}`;
  }

  // Buchungstext: prefer reference, fall back to counterparty, limit 60 chars
  const buchungstext = (tx.reference || tx.counterparty || "").slice(0, 60);

  // Initialize all fields to empty strings
  const row: Record<string, string> = {};
  for (const field of BUCHUNGSSTAPEL_FIELDS) {
    row[field] = "";
  }

  // Populate known fields
  row["Umsatz (ohne Soll/Haben-Kz)"] = absAmount
    .toFixed(2)
    .replace(".", ",");
  row["Soll/Haben-Kennzeichen"] = sollHaben;
  row["WKZ Umsatz"] = tx.currency ?? "EUR";
  row["Konto"] = tx.konto ?? "1200";
  row["Gegenkonto (ohne BU-Schlüssel)"] = tx.gegenkonto ?? "9999";
  row["Belegdatum"] = belegdatum;
  row["Belegfeld 1"] = (tx.id ?? "").slice(0, 36);
  row["Buchungstext"] = buchungstext;
  row["Beleginfo - Art 1"] = "Counterparty";
  row["Beleginfo - Inhalt 1"] = (tx.counterparty ?? "").slice(0, 210);

  if (tx.steuerschluessel) {
    row["BU-Schlüssel"] = tx.steuerschluessel;
  }

  return row;
}

// ---------------------------------------------------------------------------
// Format a complete EXTF file
// ---------------------------------------------------------------------------

/**
 * Generates a full DATEV EXTF Buchungsstapel string.
 *
 * @param transactions - Array of transactions to export
 * @param fromDate     - Period start date
 * @param toDate       - Period end date
 * @param config       - DATEV configuration
 * @returns Complete EXTF file content as a string
 */
export function formatAsExtf(
  transactions: DatevTransaction[],
  fromDate: Date,
  toDate: Date,
  config: DatevConfig,
): string {
  const lines: string[] = [];

  // Line 1: Header
  lines.push(formatDatevHeader(fromDate, toDate, config));

  // Line 2: Column headers
  lines.push(BUCHUNGSSTAPEL_FIELDS.map((f) => `"${f}"`).join(";"));

  // Data lines
  for (const tx of transactions) {
    const row = transactionToDatevRow(tx);
    const line = BUCHUNGSSTAPEL_FIELDS.map(
      (f) => `"${row[f] ?? ""}"`,
    ).join(";");
    lines.push(line);
  }

  return lines.join("\n");
}
