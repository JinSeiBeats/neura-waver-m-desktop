/**
 * DATEV Stammdaten export (master data for debtors/creditors).
 *
 * Generates a semicolon-delimited CSV with quoted fields for import
 * into DATEV as debtor/creditor master records.
 *
 * TODO: Port full implementation from Python in Phase 2.
 */

export interface StammdatenRecord {
  kontonummer: string;
  name: string;
  adresse?: string;
  ustId?: string;
}

/**
 * Format a list of master data records as DATEV Stammdaten CSV.
 *
 * @param records - Array of debtor/creditor records
 * @returns Semicolon-separated CSV with header line
 */
export function formatStammdaten(records: StammdatenRecord[]): string {
  const header =
    '"Konto";"Name";"Adresstyp";"Straße";"PLZ";"Ort";"Land";"USt-ID"';
  const rows = records.map(
    (r) =>
      `"${r.kontonummer}";"${r.name}";"";"${r.adresse || ""}";"";"";"DE";"${r.ustId || ""}"`,
  );
  return [header, ...rows].join("\n");
}
