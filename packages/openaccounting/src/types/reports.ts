export interface BWAPosition {
  nr: number;
  bezeichnung: string;
  betrag: number;
  kontenVon?: string;
  kontenBis?: string;
  isSumme?: boolean;
}

export interface BWAReport {
  zeitraum: string; // "MM/YYYY"
  positionen: BWAPosition[];
}

export interface OPOSItem {
  typ: "debitor" | "kreditor";
  nummer: string;
  name: string;
  datum: string;
  faellig: string;
  betrag: number;
  offen: number;
  status: string;
}

export interface UStVAKennzahl {
  bemessungsgrundlage: number;
  steuer: number;
}

export interface UStVAReport {
  zeitraum: string; // "YYYY-MM"
  kennzahlen: Record<string, UStVAKennzahl>;
  umsatzsteuerGesamt: number;
  vorsteuerGesamt: number;
  zahllast: number;
}

export interface DashboardKPIs {
  totalCustomers: number;
  totalInvoices: number;
  totalTransactions: number;
  unmatchedTransactions: number;
  pendingMatches: number;
  totalDocuments: number;
  totalBookingEntries: number;
  recentExports: number;
  openInvoicesAmount: number;
  monthlyRevenue: number;
}
