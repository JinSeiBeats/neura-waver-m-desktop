import type { InvoiceStatus } from "./common";

export interface InvoiceItem {
  id: number;
  invoiceId: number;
  beschreibung: string;
  menge: number;
  einheit: string;
  einzelpreis: number;
  gesamtpreis: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string; // RE-YYYY-NNN
  customerId: number | null;
  customerName?: string;
  status: InvoiceStatus;
  netAmount: number;
  taxRate: number;
  taxAmount: number;
  grossAmount: number;
  issueDate: string;
  dueDate: string;
  paymentTermsDays: number;
  notes: string | null;
  auditHash: string | null;
  items?: InvoiceItem[];
  createdAt: string;
}

export interface CreateInvoiceInput {
  customerId: number;
  taxRate?: number;
  paymentTermsDays?: number;
  notes?: string;
  items: {
    beschreibung: string;
    menge: number;
    einheit?: string;
    einzelpreis: number;
  }[];
}
