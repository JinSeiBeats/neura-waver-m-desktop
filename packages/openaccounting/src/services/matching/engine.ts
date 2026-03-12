/**
 * Transaction-to-document matching engine.
 *
 * Pure TypeScript implementation with no external dependencies.
 * Compares bank transactions against documents (invoices) and produces
 * scored match candidates.
 */

// ---------------------------------------------------------------------------
// Interfaces
// ---------------------------------------------------------------------------

export interface MatchableTransaction {
  id: number;
  /** Date in ISO format (YYYY-MM-DD) */
  date: string;
  amount: number;
  counterpartyName: string | null;
  reference: string | null;
}

export interface MatchableDocument {
  id: number;
  /** Date in ISO format (YYYY-MM-DD) or null */
  date: string | null;
  amount: number | null;
  supplier: string | null;
  invoiceNumber: string | null;
}

export interface MatchCandidate {
  transactionId: number;
  documentId: number;
  /** Score from 0 to 100 */
  score: number;
  reasons: string[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const WEIGHT_AMOUNT = 0.45;
const WEIGHT_DATE = 0.25;
const WEIGHT_SUPPLIER = 0.20;
const WEIGHT_REFERENCE = 0.10;

export const AUTO_CONFIRM_THRESHOLD = 95;
export const MINIMUM_SCORE = 40;

const DATE_TOLERANCE_DAYS = 14;

// ---------------------------------------------------------------------------
// String similarity (bigram-based, similar to Python SequenceMatcher)
// ---------------------------------------------------------------------------

/**
 * Computes a bigram-based similarity ratio between two strings.
 * Returns a value between 0 (no similarity) and 1 (identical).
 */
function stringSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  if (al === bl) return 1;

  // Single-character strings can't form bigrams
  if (al.length < 2 || bl.length < 2) {
    return al[0] === bl[0] ? 0.5 : 0;
  }

  const aBigrams = new Set<string>();
  for (let i = 0; i < al.length - 1; i++) {
    aBigrams.add(al.slice(i, i + 2));
  }

  const bBigrams = new Set<string>();
  for (let i = 0; i < bl.length - 1; i++) {
    bBigrams.add(bl.slice(i, i + 2));
  }

  let intersection = 0;
  for (const bg of aBigrams) {
    if (bBigrams.has(bg)) intersection++;
  }

  return (2 * intersection) / (aBigrams.size + bBigrams.size);
}

// ---------------------------------------------------------------------------
// Individual scoring functions
// ---------------------------------------------------------------------------

/**
 * Score based on amount comparison.
 * Full score for exact match (within 0.01 tolerance).
 * Partial score for matches within 2% tolerance.
 */
function scoreAmount(txAmount: number, docAmount: number | null): number {
  if (docAmount == null) return 0;

  const txAbs = Math.abs(txAmount);
  const docAbs = Math.abs(docAmount);

  // Exact match (within rounding tolerance)
  if (Math.abs(txAbs - docAbs) <= 0.01) {
    return 100;
  }

  // Percentage-based tolerance (2%)
  const maxVal = Math.max(txAbs, docAbs);
  if (maxVal === 0) return 100;

  const pctDiff = Math.abs(txAbs - docAbs) / maxVal;
  if (pctDiff <= 0.02) {
    // Scale from 100 (exact) to 70 (at 2% difference)
    return Math.round(100 - (pctDiff / 0.02) * 30);
  }

  return 0;
}

/**
 * Score based on date proximity.
 * Full score for same day, decreasing linearly over DATE_TOLERANCE_DAYS.
 */
function scoreDate(txDate: string, docDate: string | null): number {
  if (!docDate) return 0;

  const tx = new Date(txDate);
  const doc = new Date(docDate);

  if (isNaN(tx.getTime()) || isNaN(doc.getTime())) return 0;

  const diffMs = Math.abs(tx.getTime() - doc.getTime());
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays <= 0.5) return 100;
  if (diffDays > DATE_TOLERANCE_DAYS) return 0;

  // Linear decay from 100 to 0 over the tolerance window
  return Math.round(100 * (1 - diffDays / DATE_TOLERANCE_DAYS));
}

/**
 * Score based on supplier/counterparty name similarity.
 * Uses bigram-based fuzzy matching.
 */
function scoreSupplier(
  counterpartyName: string | null,
  supplier: string | null,
): number {
  if (!counterpartyName || !supplier) return 0;
  const similarity = stringSimilarity(counterpartyName, supplier);
  return Math.round(similarity * 100);
}

/**
 * Score based on whether the invoice number appears in the transaction reference.
 */
function scoreReference(
  reference: string | null,
  invoiceNumber: string | null,
): number {
  if (!reference || !invoiceNumber) return 0;

  const refLower = reference.toLowerCase();
  const invLower = invoiceNumber.toLowerCase();

  // Direct substring match
  if (refLower.includes(invLower)) return 100;

  // Partial similarity
  const similarity = stringSimilarity(reference, invoiceNumber);
  return Math.round(similarity * 100);
}

// ---------------------------------------------------------------------------
// Main matching functions
// ---------------------------------------------------------------------------

/**
 * Compute a match candidate between a single transaction and document.
 *
 * @param tx  - The bank transaction
 * @param doc - The document (invoice) to compare against
 * @returns A MatchCandidate with a weighted score and reasoning
 */
export function computeMatch(
  tx: MatchableTransaction,
  doc: MatchableDocument,
): MatchCandidate {
  const reasons: string[] = [];

  const amountScore = scoreAmount(tx.amount, doc.amount);
  const dateScore = scoreDate(tx.date, doc.date);
  const supplierScore = scoreSupplier(tx.counterpartyName, doc.supplier);
  const referenceScore = scoreReference(tx.reference, doc.invoiceNumber);

  if (amountScore > 0) {
    reasons.push(`Amount match: ${amountScore}%`);
  }
  if (dateScore > 0) {
    reasons.push(`Date proximity: ${dateScore}%`);
  }
  if (supplierScore > 0) {
    reasons.push(`Supplier similarity: ${supplierScore}%`);
  }
  if (referenceScore > 0) {
    reasons.push(`Reference match: ${referenceScore}%`);
  }

  const weightedScore = Math.round(
    amountScore * WEIGHT_AMOUNT +
      dateScore * WEIGHT_DATE +
      supplierScore * WEIGHT_SUPPLIER +
      referenceScore * WEIGHT_REFERENCE,
  );

  return {
    transactionId: tx.id,
    documentId: doc.id,
    score: weightedScore,
    reasons,
  };
}

/**
 * Run the matching engine across all transaction-document pairs.
 *
 * Returns only candidates that meet the MINIMUM_SCORE threshold,
 * sorted by score descending.
 *
 * @param transactions - Array of bank transactions
 * @param documents    - Array of documents (invoices)
 * @returns Sorted array of match candidates above the minimum score
 */
export function runMatching(
  transactions: MatchableTransaction[],
  documents: MatchableDocument[],
): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];

  for (const tx of transactions) {
    for (const doc of documents) {
      const candidate = computeMatch(tx, doc);
      if (candidate.score >= MINIMUM_SCORE) {
        candidates.push(candidate);
      }
    }
  }

  // Sort by score descending, then by transactionId for stability
  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.transactionId - b.transactionId;
  });

  return candidates;
}
