import type { BookingStatus, SollHaben, KontoTyp, Kontenrahmen } from "./common";

export interface BookingEntry {
  id: number;
  datum: string;
  betrag: number;
  sollHaben: SollHaben;
  konto: string;
  gegenkonto: string;
  buchungstext: string;
  belegnummer: string | null;
  steuerschluessel: string | null;
  kostenstelle: string | null;
  status: BookingStatus;
  documentId: number | null;
  createdAt: string;
}

export interface CreateBookingInput {
  datum: string;
  betrag: number;
  sollHaben: SollHaben;
  konto: string;
  gegenkonto: string;
  buchungstext: string;
  belegnummer?: string;
  steuerschluessel?: string;
  kostenstelle?: string;
}

export interface Konto {
  id: number;
  kontonummer: string;
  bezeichnung: string;
  typ: KontoTyp;
  kontenrahmen: Kontenrahmen;
  steuerschluesselId: number | null;
  standardSatz: number | null;
  isAutomatik: boolean;
}

export interface Kostenstelle {
  id: number;
  nummer: string;
  bezeichnung: string;
  isActive: boolean;
}

export interface Steuerschluessel {
  schluessel: string;
  bezeichnung: string;
  steuersatz: number;
  typ: "umsatzsteuer" | "vorsteuer";
  ustvaKennzahl: string | null;
}
