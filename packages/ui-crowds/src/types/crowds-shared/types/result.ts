import { z } from "zod";

/**
 * Application Error class that ensures compatibility with Error interface
 * while supporting our custom error structure
 */
export class AppError extends Error {
  code: string;
  details?: Record<string, unknown>;

  constructor(options: {
    message: string;
    code?: string;
    details?: Record<string, unknown>;
    name?: string;
  }) {
    super(options.message);
    this.name = options.name || "AppError";
    this.code = options.code || "ERROR";
    this.details = options.details;

    // Captures stack trace in V8 environments (Node.js, Chrome)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  // Convert to plain object for serialization
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      details: this.details,
    };
  }
}

/**
 * Represents the error details in a Result
 * @deprecated Use AppError instead
 */
export interface ErrorDetails {
  code: string;
  message: string;
  name: string;
  details?: Record<string, unknown>;
}

/**
 * Represents metadata that can be attached to a Result
 */
export interface ResultMetadata {
  timestamp: Date;
  duration?: number;
  source?: string;
  context?: Record<string, unknown>;
}

/**
 * A generic Result type for handling successes and failures
 * without relying on exceptions
 */

// Main Result type definition - compatible with both old style and new style
export type Result<T = any, E = Error> = SuccessResult<T> | FailureResult<E>;

// Success type definition
export interface SuccessResult<T> {
  success: true;
  data: T;
  metadata?: ResultMetadata;
  // For backward compatibility
  error?: never;
}

// Failure type definition
export interface FailureResult<E> {
  success: false;
  error: E;
  metadata?: ResultMetadata;
  // For backward compatibility
  data?: never;
}

// Helper functions
export function success<T>(
  data: T,
  metadata?: ResultMetadata,
): SuccessResult<T> {
  return metadata ? { success: true, data, metadata } : { success: true, data };
}

/**
 * Creates a failure result
 * This function handles the Error interface requirement automatically by:
 * 1. If error is an AppError or Error instance, using it directly
 * 2. Converting plain objects to AppError instances
 * 3. Converting primitive values to AppError instances
 */
export function failure<E = Error>(
  error: E | string | Partial<ErrorDetails>,
  metadata?: ResultMetadata,
): FailureResult<E> {
  let processedError: any = error;

  // If error is already an Error or AppError instance, use it directly
  if (!(error instanceof Error)) {
    // If error is a string, create an AppError with that message
    if (typeof error === "string") {
      processedError = new AppError({
        message: error,
        code: "ERROR",
        name: "AppError",
      });
    }
    // If error is a plain object, convert to AppError
    else if (error && typeof error === "object") {
      const errorObj = error as any;
      processedError = new AppError({
        message: errorObj.message || "Unknown error",
        code: errorObj.code || "ERROR",
        name: errorObj.name || "AppError",
        details: errorObj.details,
      });
    }
    // For any other value, create a generic AppError
    else {
      processedError = new AppError({
        message: String(error || "Unknown error"),
        code: "ERROR",
        name: "AppError",
      });
    }
  }

  return metadata
    ? { success: false, error: processedError as E, metadata }
    : { success: false, error: processedError as E };
}

// Type guards
export function isSuccess<T, E>(
  result: Result<T, E>,
): result is SuccessResult<T> {
  return result.success === true;
}

export function isFailure<T, E>(
  result: Result<T, E>,
): result is FailureResult<E> {
  return result.success === false;
}

// Utility functions
export function unwrap<T, E>(result: Result<T, E>): T {
  if (isSuccess(result)) {
    return result.data;
  }
  throw result.error;
}

export function unwrapOr<T, E>(result: Result<T, E>, defaultValue: T): T {
  return isSuccess(result) ? result.data : defaultValue;
}

export function map<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => U,
): Result<U, E> {
  return isSuccess(result) ? success(fn(result.data), result.metadata) : result;
}

export function chain<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>,
): Result<U, E> {
  return isSuccess(result) ? fn(result.data) : result;
}

/**
 * Helper function to safely access error property on Result types
 * This function works with both SuccessResult and FailureResult
 * and helps with legacy code that directly accesses result.error
 */
export function getError<T, E>(result: Result<T, E>): E | null {
  return isFailure(result) ? result.error : null;
}

/**
 * Creates a failure result with an AppError
 * This is a more type-safe way to create failure results
 */
export function appError<T = never>(
  message: string,
  code: string = "ERROR",
  details?: Record<string, unknown>,
): Result<T, AppError> {
  return failure(new AppError({ message, code, details }));
}

/**
 * Zod schema for validating Result objects
 */
export const ResultSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z
    .object({
      code: z.string(),
      message: z.string(),
      name: z.string(),
      details: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
  metadata: z
    .object({
      timestamp: z.date(),
      duration: z.number().optional(),
      source: z.string().optional(),
      context: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
});

// LEGACY API BELOW
// These functions are maintained for backward compatibility

/**
 * Creates a successful Result - maintained for backward compatibility
 */
export const successResult = <T>(
  data: T,
  metadata?: Partial<ResultMetadata>,
): SuccessResult<T> => ({
  success: true,
  data,
  metadata: metadata
    ? {
        timestamp: new Date(),
        ...metadata,
      }
    : undefined,
});

/**
 * Creates a failure Result - maintained for backward compatibility
 */
export const failureResult = <T = never>(
  error: string | Partial<ErrorDetails>,
  metadata?: Partial<ResultMetadata>,
): FailureResult<AppError> => {
  const errorObj =
    typeof error === "string"
      ? new AppError({
          code: "ERROR",
          message: error,
          name: "AppError",
        })
      : new AppError({
          name: error.name || "AppError",
          code: error.code || "ERROR",
          message: error.message || "Unknown error",
          details: error.details,
        });

  return {
    success: false,
    error: errorObj,
    metadata: metadata
      ? {
          timestamp: new Date(),
          ...metadata,
        }
      : undefined,
  };
};

/**
 * Unwraps a Result's data or throws if it's a failure
 */
export const unwrapResult = <T>(result: Result<T, any>): T => {
  if (!isSuccess(result)) {
    // Extract message from error object
    let errorMsg = "Unknown error";
    if (result.error) {
      if (result.error instanceof Error) {
        errorMsg = result.error.message;
      } else if (
        typeof result.error === "object" &&
        "message" in result.error
      ) {
        errorMsg = String(result.error.message);
      } else if (typeof result.error === "string") {
        errorMsg = result.error;
      }
    }
    throw new Error(errorMsg);
  }
  return result.data;
};

/**
 * Unwraps a Result's data or returns a default value
 */
export const unwrapOrResult = <T>(
  result: Result<T, any>,
  defaultValue: T,
): T => (isSuccess(result) ? result.data : defaultValue);

/**
 * Maps a success Result to a new Result
 */
export const mapResult = <T, U>(
  result: Result<T, any>,
  fn: (value: T) => U,
): Result<U, any> =>
  isSuccess(result) ? successResult(fn(result.data), result.metadata) : result;

/**
 * Chains Result operations
 */
export const chainResult = <T, U>(
  result: Result<T, any>,
  fn: (value: T) => Result<U, any>,
): Result<U, any> => (isSuccess(result) ? fn(result.data) : result);
