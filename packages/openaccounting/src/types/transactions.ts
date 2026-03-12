import type { TransactionStatus, MatchStatus, DocumentStatus } from "./common";

export interface Transaction {
  id: number;
  bankAccountId: string | null;
  date: string;
  amount: number;
  counterpartyName: string | null;
  counterpartyIban: string | null;
  reference: string | null;
  category: string | null;
  status: TransactionStatus;
  importedAt: string;
}

export interface Match {
  id: number;
  transactionId: number | null;
  documentId: number | null;
  invoiceId: number | null;
  score: number;
  status: MatchStatus;
  reasons: string | null; // JSON string
  createdAt: string;
}

export interface AccountingDocument {
  id: number;
  filename: string;
  filePath: string;
  supplier: string | null;
  invoiceNumber: string | null;
  amount: number | null;
  date: string | null;
  taxRate: number | null;
  ocrConfidence: number | null;
  status: DocumentStatus;
  auditHash: string | null;
  uploadedAt: string;
}

export interface MatchCandidate {
  transactionId: number;
  documentId: number;
  score: number;
  reasons: string[];
}
