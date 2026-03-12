// Auth Domain Types
export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Permission {
  id: string;
  name: string;
  description?: string;
  resource: string;
  action: "create" | "read" | "update" | "delete" | "manage";
  conditions?: Record<string, any>;
}

// Marketplace Domain Types
export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  price: number;
  attributes: Record<string, any>;
  inventory: {
    quantity: number;
    lowStockThreshold?: number;
    trackInventory: boolean;
  };
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  status: "draft" | "published" | "archived";
  categories: string[];
  tags: string[];
  images: string[];
  attributes: Record<string, any>;
  inventory: {
    quantity: number;
    sku: string;
    lowStockThreshold?: number;
    trackInventory: boolean;
  };
  shipping: {
    weight?: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
      unit: "cm" | "in";
    };
    freeShipping?: boolean;
    shippingClass?: string;
  };
  variants?: ProductVariant[];
  ratings?: {
    average: number;
    count: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Vendor {
  id: string;
  userId: string;
  name: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  contact: {
    email: string;
    phone?: string;
    website?: string;
    address?: {
      street: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
    };
  };
  status: "pending" | "active" | "suspended";
  rating?: {
    average: number;
    count: number;
  };
  metrics: {
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
  };
  settings: {
    autoAcceptOrders: boolean;
    minimumOrderAmount?: number;
    shippingMethods: string[];
    paymentMethods: string[];
    commission: {
      percentage: number;
      flatFee?: number;
    };
  };
  documents: {
    type: string;
    url: string;
    verified: boolean;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  image?: string;
  level: number;
  path: string[];
  attributes?: {
    name: string;
    type: "text" | "number" | "boolean" | "select" | "multiselect";
    required: boolean;
    options?: string[];
  }[];
  metadata?: Record<string, any>;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Order Domain Types
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "pending"
  | "authorized"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export interface OrderFilters {
  status?: OrderStatus[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  minTotal?: number;
  maxTotal?: number;
  paymentStatus?: PaymentStatus[];
  vendorId?: string;
  search?: string;
}

// Storage Domain Types
export interface SignedUrl {
  url: string;
  expiresAt: Date;
}

export interface BucketConfig {
  name: string;
  isPublic: boolean;
  maxFileSize: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  versioning: boolean;
  lifecycle?: {
    expirationDays?: number;
    transitionToArchiveDays?: number;
  };
}

// Cache Domain Types
export interface CachePattern {
  pattern: string;
  type: "prefix" | "suffix" | "glob" | "regex";
}

// Database Domain Types
export interface BatchOperation {
  model: string;
  operation: "create" | "update" | "delete" | "upsert";
  data: any;
  where?: any;
}

export interface QueryResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  duration: number;
  cached: boolean;
  timestamp: Date;
}
