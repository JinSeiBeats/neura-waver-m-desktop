// Shared enums and utility types for OpenAccounting

export type CustomerType = "B2B" | "B2C";
export type CustomerStatus = "active" | "inactive";

export type InvoiceStatus = "entwurf" | "gesendet" | "bezahlt" | "storniert" | "ueberfaellig";
export type BookingStatus = "vorschlag" | "geprueft" | "exportiert";
export type TransactionStatus = "unmatched" | "matched" | "ignored";
export type MatchStatus = "pending" | "confirmed" | "rejected";
export type DocumentStatus = "uploaded" | "processing" | "processed" | "error";
export type SupplierStatus = "active" | "inactive";

export type SollHaben = "S" | "H"; // Debit / Credit
export type Kontenrahmen = "SKR03" | "SKR04";
export type KontoTyp = "aktiv" | "passiv" | "aufwand" | "ertrag";

export type OrderStatus = "entwurf" | "bestaetigt" | "in_bearbeitung" | "abgeschlossen" | "storniert";
export type QuoteStatus = "entwurf" | "gesendet" | "angenommen" | "abgelehnt" | "abgelaufen";
export type InquiryStatus = "offen" | "in_bearbeitung" | "angebot_erstellt" | "abgeschlossen";
export type PurchaseOrderStatus = "entwurf" | "angefordert" | "genehmigt" | "bestellt" | "geliefert" | "abgeschlossen";

export type ArticleUnit = "Stück" | "kg" | "Liter" | "Meter" | "Packung";
export type ArticleCategory = "rohstoff" | "verbrauch" | "fertig" | "halbfertig";

export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  totalPages: number;
  page: number;
}

export interface DateRange {
  from: string; // ISO date
  to: string;   // ISO date
}
