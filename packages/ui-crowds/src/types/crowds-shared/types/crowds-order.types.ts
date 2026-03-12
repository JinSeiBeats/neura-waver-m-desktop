/**
 * CROWDS-specific Order Types
 * These types are used in the web frontend and should not pull in server dependencies
 */

import type { PaymentStatus } from "./domain";

// CROWDS Order Status enum
export enum CrowdsOrderStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  IN_PROGRESS = "IN_PROGRESS",
  REVIEW = "REVIEW",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  DISPUTED = "DISPUTED",
  OPEN = "OPEN",
}

// Service Type enum
export enum ServiceType {
  POST = "POST",
  STORY = "STORY",
  VIDEO = "VIDEO",
  COLLABORATION = "COLLABORATION",
}

// Supporting interfaces
export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Refund {
  id: string;
  amount: number;
  reason?: string;
  createdAt: Date;
}

// Main Order interface
export interface Order {
  id: string;
  title?: string;
  description?: string;
  userId: string;
  vendorId?: string;
  creatorId?: string;
  businessId?: string;
  status: CrowdsOrderStatus;
  serviceType?: ServiceType;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: {
    method: string;
    cost: number;
    address: ShippingAddress;
    tracking?: {
      number: string;
      carrier: string;
      url?: string;
    };
  };
  payment: {
    method: string;
    status: PaymentStatus;
    transactionId?: string;
    amount: number;
    currency: string;
    refunds?: Refund[];
  };
  discounts?: {
    code: string;
    amount: number;
    type: "percentage" | "fixed";
  }[];
  total: number;
  notes?: string;
  titelbildUrl?: string;
  metadata?: Record<string, unknown>;
  orderProfileImage?: string;
  reviewDate?: string;
  uploadDate?: string;
  requirements?: string[];
  contentSelection?: Record<string, unknown>;
  dosAndDonts?: Record<string, unknown>;
  hashtags?: Record<string, unknown>;
  links?: Record<string, unknown>;
  assets?: Record<string, unknown>;
  currency?: string;
  paymentIntentId?: string;
  paymentStatus?: "PENDING" | "CAPTURED" | "TRANSFERRED" | "REFUNDED";
  transferId?: string;
  platformFeeAmount?: number;
  platformFeePercentage?: number;
  creatorPayoutAmount?: number;
  businessPaymentAmount?: number;
  paymentCapturedAt?: Date;
  paymentTransferredAt?: Date;
  refundId?: string;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
