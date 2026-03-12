export * from "./types";

// Constants
export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
  },
  USERS: {
    BASE: "/users",
    PROFILE: (id: string) => `/users/${id}/profile`,
    BOOKINGS: (id: string) => `/users/${id}/bookings`,
    REVIEWS: (id: string) => `/users/${id}/reviews`,
  },
  MESSAGES: {
    BASE: "/messages",
    CHAT: (userId: string) => `/messages/chat/${userId}`,
    UPLOAD: "/messages/upload",
  },
  BOOKINGS: {
    BASE: "/bookings",
    ACCEPT: (id: string) => `/bookings/${id}/accept`,
    REJECT: (id: string) => `/bookings/${id}/reject`,
    COMPLETE: (id: string) => `/bookings/${id}/complete`,
    CANCEL: (id: string) => `/bookings/${id}/cancel`,
  },
  WEBHOOKS: {
    N8N: "/webhooks/n8n",
    STRIPE: "/webhooks/stripe",
  },
} as const;

// Environment variables types
export interface Env {
  // Database
  DATABASE_URL: string;

  // Authentication
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  REFRESH_TOKEN_SECRET: string;
  REFRESH_TOKEN_EXPIRES_IN: string;

  // AWS S3
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  AWS_REGION: string;
  AWS_BUCKET_NAME: string;

  // Redis
  REDIS_URL: string;

  // Stripe
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  STRIPE_PUBLISHABLE_KEY: string;

  // n8n
  N8N_WEBHOOK_URL: string;
  N8N_API_KEY: string;

  // Email
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASSWORD: string;
  EMAIL_FROM: string;
}

// Export types
export * from "./types/result";
export * from "./types/domain";

// Re-export error types
export {
  ErrorCode,
  BaseError,
  ValidationError,
  AuthenticationError,
  StorageError,
  DatabaseError,
  CacheError,
  RateLimitError,
} from "./types/error";

// Re-export service types - direct exports from service.ts
export type {
  ServiceConfig,
  IService,
  IAuthenticatedService,
  ICacheableService,
  IMetricEmitter,
  PaginatedResult,
  PaginationOptions,
  SearchOptions,
  ServiceHooks,
  ServiceOptions,
  ServiceMetrics,
  ServiceHealth,
  ServiceEvent,
  Validator,
  ValidationRule,
} from "./types/service";

// Re-export enum (value export, not type)
export { LogLevel } from "./types/service";

// Export services
export { BaseService } from "./services/base.service";

// Export utilities
export { consoleCapture } from "./utils/console-capture";

// Export constants
export * from "./constants/interests";
export * from "./constants/industry-types";
