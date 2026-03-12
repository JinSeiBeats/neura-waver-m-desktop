import type { CustomerType, CustomerStatus } from "./common";

export interface Customer {
  id: number;
  customerNumber: string; // KD-YYYY-NNN
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  vatId: string | null;
  type: CustomerType;
  street: string | null;
  zip: string | null;
  city: string | null;
  country: string;
  status: CustomerStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerInput {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  vatId?: string;
  type: CustomerType;
  street?: string;
  zip?: string;
  city?: string;
  country?: string;
  notes?: string;
}

export interface UpdateCustomerInput extends Partial<CreateCustomerInput> {
  status?: CustomerStatus;
}
