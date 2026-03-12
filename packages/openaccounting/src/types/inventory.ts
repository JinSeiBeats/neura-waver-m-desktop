import type { ArticleUnit, ArticleCategory, SupplierStatus, PurchaseOrderStatus } from "./common";

export interface Article {
  id: number;
  artikelNummer: string;
  bezeichnung: string;
  kategorie: ArticleCategory;
  einheit: ArticleUnit;
  bestand: number;
  mindestbestand: number;
  lagerort: string | null;
  preisProEinheit: number;
  lieferantId: number | null;
  lieferantName?: string;
  status: "active" | "inactive";
  notes: string | null;
  createdAt: string;
}

export interface Supplier {
  id: number;
  supplierNumber: string; // LIF-NNN
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  paymentTermsDays: number;
  rating: number | null;
  status: SupplierStatus;
  notes: string | null;
  createdAt: string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string; // BE-YYYY-NNN
  supplierId: number;
  supplierName?: string;
  status: PurchaseOrderStatus;
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  expectedDelivery: string | null;
  notes: string | null;
  createdAt: string;
}
