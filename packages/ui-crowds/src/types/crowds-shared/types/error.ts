export enum ErrorCode {
  // General errors
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  CONFLICT = "CONFLICT",
  BAD_REQUEST = "BAD_REQUEST",

  // Authentication errors
  INVALID_CREDENTIALS = "INVALID_CREDENTIALS",
  TOKEN_EXPIRED = "TOKEN_EXPIRED",
  INVALID_TOKEN = "INVALID_TOKEN",
  SESSION_EXPIRED = "SESSION_EXPIRED",

  // Storage errors
  STORAGE_ERROR = "STORAGE_ERROR",
  QUOTA_EXCEEDED = "QUOTA_EXCEEDED",
  INVALID_FILE_TYPE = "INVALID_FILE_TYPE",
  FILE_TOO_LARGE = "FILE_TOO_LARGE",

  // Database errors
  DATABASE_ERROR = "DATABASE_ERROR",
  QUERY_ERROR = "QUERY_ERROR",
  CONNECTION_ERROR = "CONNECTION_ERROR",
  TRANSACTION_ERROR = "TRANSACTION_ERROR",

  // Cache errors
  CACHE_ERROR = "CACHE_ERROR",
  CACHE_MISS = "CACHE_MISS",
  CACHE_INVALID = "CACHE_INVALID",

  // Rate limiting
  RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED",
}

export interface ErrorDetails {
  code: ErrorCode;
  message: string;
  details?: Record<string, any>;
  stack?: string;
}

export class BaseError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: Record<string, any>;

  constructor(code: ErrorCode, message: string, details?: Record<string, any>) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = "BaseError";
  }

  public toJSON(): ErrorDetails {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      stack: this.stack,
    };
  }
}

export class ValidationError extends BaseError {
  constructor(message: string, details?: Record<string, any>) {
    super(ErrorCode.VALIDATION_ERROR, message, details);
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends BaseError {
  constructor(
    message: string,
    code = ErrorCode.UNAUTHORIZED,
    details?: Record<string, any>,
  ) {
    super(code, message, details);
    this.name = "AuthenticationError";
  }
}

export class StorageError extends BaseError {
  constructor(
    message: string,
    code = ErrorCode.STORAGE_ERROR,
    details?: Record<string, any>,
  ) {
    super(code, message, details);
    this.name = "StorageError";
  }
}

export class DatabaseError extends BaseError {
  constructor(
    message: string,
    code = ErrorCode.DATABASE_ERROR,
    details?: Record<string, any>,
  ) {
    super(code, message, details);
    this.name = "DatabaseError";
  }
}

export class CacheError extends BaseError {
  constructor(
    message: string,
    code = ErrorCode.CACHE_ERROR,
    details?: Record<string, any>,
  ) {
    super(code, message, details);
    this.name = "CacheError";
  }
}

export class RateLimitError extends BaseError {
  constructor(message: string, details?: Record<string, any>) {
    super(ErrorCode.RATE_LIMIT_EXCEEDED, message, details);
    this.name = "RateLimitError";
  }
}
