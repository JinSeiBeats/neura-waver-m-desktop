import type { InquiryStatus, QuoteStatus, OrderStatus } from "./common";

export interface Inquiry {
  id: number;
  inquiryNumber: string;
  customerId: number | null;
  customerName: string | null;
  subject: string;
  description: string | null;
  type: "B2B" | "B2C";
  status: InquiryStatus;
  assignedTo: string | null;
  createdAt: string;
}

export interface Quote {
  id: number;
  quoteNumber: string; // AB-YYYY-NNN
  inquiryId: number | null;
  customerId: number | null;
  customerName: string | null;
  type: "B2B" | "B2C";
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  validUntil: string | null;
  status: QuoteStatus;
  notes: string | null;
  createdAt: string;
  items?: { beschreibung: string; menge: number; einheit: string; einzelpreis: number; gesamtpreis: number }[];
}

export interface Order {
  id: number;
  orderNumber: string; // AU-YYYY-NNN
  quoteId: number | null;
  inquiryId: number | null;
  customerId: number | null;
  customerName: string | null;
  type: "B2B" | "B2C";
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  status: OrderStatus;
  notes: string | null;
  createdAt: string;
}
