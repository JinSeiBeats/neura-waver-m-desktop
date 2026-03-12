import { z } from "zod";

const invoiceItemSchema = z.object({
  beschreibung: z.string().min(1, "Description is required"),
  menge: z.number().positive("Quantity must be positive"),
  einheit: z.string().default("Stück"),
  einzelpreis: z.number().min(0, "Price must be non-negative"),
});

export const createInvoiceSchema = z.object({
  customerId: z.number().int().positive(),
  taxRate: z.number().min(0).max(100).default(19),
  paymentTermsDays: z.number().int().min(0).default(14),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});

export type CreateInvoiceSchema = z.infer<typeof createInvoiceSchema>;
