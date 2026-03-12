import { z } from "zod";

export const createBookingSchema = z.object({
  datum: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  betrag: z.number().positive("Amount must be positive"),
  sollHaben: z.enum(["S", "H"]),
  konto: z.string().min(1, "Account is required"),
  gegenkonto: z.string().min(1, "Contra account is required"),
  buchungstext: z.string().min(1, "Booking text is required").max(60),
  belegnummer: z.string().optional(),
  steuerschluessel: z.string().optional(),
  kostenstelle: z.string().optional(),
});

export type CreateBookingSchema = z.infer<typeof createBookingSchema>;
