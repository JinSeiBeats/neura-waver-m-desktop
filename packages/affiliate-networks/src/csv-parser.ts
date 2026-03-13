/**
 * Lightweight CSV parser for affiliate product feeds.
 *
 * Handles RFC 4180 CSV: quoted fields containing commas, newlines,
 * and escaped quotes. No external dependencies.
 */

/**
 * Parse CSV text into an array of objects keyed by header names.
 * Header names are lowercased and trimmed.
 */
export function parseCSV<T extends Record<string, string | undefined> = Record<string, string>>(
  csvText: string,
): T[] {
  const rows: T[] = [];
  const lines = splitCSVLines(csvText);

  if (lines.length < 2) return rows;

  const headers = parseCSVLine(lines[0]);

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};

    for (let j = 0; j < headers.length && j < values.length; j++) {
      const header = headers[j].toLowerCase().trim();
      row[header] = (values[j] || "").trim();
    }

    rows.push(row as T);
  }

  return rows;
}

/**
 * Split CSV text into logical lines, respecting quoted fields
 * that may span multiple physical lines.
 */
function splitCSVLines(text: string): string[] {
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '"') {
      if (inQuotes && i + 1 < text.length && text[i + 1] === '"') {
        current += '""';
        i++;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && i + 1 < text.length && text[i + 1] === "\n") {
        i++;
      }
      if (current.trim()) {
        lines.push(current);
      }
      current = "";
    } else {
      current += ch;
    }
  }

  if (current.trim()) {
    lines.push(current);
  }

  return lines;
}

/**
 * Parse a single CSV line into an array of field values.
 */
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    if (ch === '"') {
      if (!inQuotes) {
        inQuotes = true;
      } else if (i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = false;
      }
    } else if (ch === "," && !inQuotes) {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }

    i++;
  }

  fields.push(current);
  return fields;
}
