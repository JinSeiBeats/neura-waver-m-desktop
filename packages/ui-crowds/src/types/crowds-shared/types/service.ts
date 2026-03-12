import { Result } from "./result";

export type Environment = "development" | "test" | "production";

export enum LogLevel {
  ERROR = "error",
  WARN = "warn",
  INFO = "info",
  DEBUG = "debug",
}

export interface ServiceConfig {
  environment: Environment;
  logLevel: LogLevel;
  debug?: boolean;
  [key: string]: any;
}

export interface IService {
  readonly name: string;
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
}

export interface IAuthenticatedService extends IService {
  validateSession(sessionToken: string): Promise<Result<boolean>>;
}

export interface ICacheableService extends IService {
  clearCache(): Promise<Result<void>>;
  getCacheStats(): Promise<
    Result<{
      hits: number;
      misses: number;
      size: number;
    }>
  >;
}

export interface IMetricEmitter {
  recordHistogram(
    name: string,
    value: number,
    tags?: Record<string, string>,
  ): void;
  recordCounter(
    name: string,
    value: number,
    tags?: Record<string, string>,
  ): void;
  recordGauge(name: string, value: number, tags?: Record<string, string>): void;
}

export class BaseService implements IService, IMetricEmitter {
  readonly name: string;
  protected config: ServiceConfig;

  constructor(name: string, config: Partial<ServiceConfig> = {}) {
    this.name = name;
    this.config = {
      environment: "development",
      logLevel: LogLevel.INFO,
      debug: false,
      ...config,
    };
  }

  protected shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      [LogLevel.ERROR]: 0,
      [LogLevel.WARN]: 1,
      [LogLevel.INFO]: 2,
      [LogLevel.DEBUG]: 3,
    };
    return levels[level] >= levels[this.config.logLevel];
  }

  protected debug(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(`[${this.name}]`, message, ...args);
    }
  }

  protected info(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(`[${this.name}]`, message, ...args);
    }
  }

  protected warn(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(`[${this.name}]`, message, ...args);
    }
  }

  protected error(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(`[${this.name}]`, message, ...args);
    }
  }

  // IMetricEmitter implementation
  public recordHistogram(
    name: string,
    value: number,
    tags?: Record<string, string>,
  ): void {
    if (this.config.debug) {
      console.log(`[METRIC] Histogram ${name}:`, { value, tags });
    }
  }

  public recordCounter(
    name: string,
    value: number,
    tags?: Record<string, string>,
  ): void {
    if (this.config.debug) {
      console.log(`[METRIC] Counter ${name}:`, { value, tags });
    }
  }

  public recordGauge(
    name: string,
    value: number,
    tags?: Record<string, string>,
  ): void {
    if (this.config.debug) {
      console.log(`[METRIC] Gauge ${name}:`, { value, tags });
    }
  }

  // IService implementation
  public initialize(): Promise<void> {
    return Promise.resolve();
  }

  public shutdown(): Promise<void> {
    return Promise.resolve();
  }
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sort?: {
    field: string;
    order: "asc" | "desc";
  };
}

export interface SearchOptions extends PaginationOptions {
  query: string;
  fields?: string[];
  filters?: Record<string, any>;
}

export interface ServiceHooks<T = any> {
  beforeCreate?: (data: Partial<T>) => Promise<void>;
  afterCreate?: (data: T) => Promise<void>;
  beforeUpdate?: (id: string, data: Partial<T>) => Promise<void>;
  afterUpdate?: (id: string, data: T) => Promise<void>;
  beforeDelete?: (id: string) => Promise<void>;
  afterDelete?: (id: string) => Promise<void>;
}

export interface ServiceOptions {
  cache?: {
    enabled: boolean;
    ttl: number;
    invalidateOnWrite: boolean;
  };
  validation?: {
    enabled: boolean;
  };
  logging?: {
    enabled: boolean;
    level: "debug" | "info" | "warn" | "error";
  };
  transaction?: boolean;
  timeout?: number;
  hooks?: ServiceHooks;
}

export interface ServiceMetrics {
  requests: {
    total: number;
    successful: number;
    failed: number;
    cached: number;
  };
  latency: {
    avg: number;
    min: number;
    max: number;
    p95: number;
    p99: number;
  };
  errors: Record<string, number>;
  lastUpdated: Date;
}

export interface ServiceHealth {
  status: "healthy" | "degraded" | "unhealthy";
  uptime: number;
  dependencies: Array<{
    name: string;
    status: "up" | "down";
    latency?: number;
    error?: string;
  }>;
  lastCheck: Date;
}

export interface ServiceEvent<T = any> {
  type: string;
  data: T;
  metadata: {
    userId?: string;
    timestamp: Date;
    service: string;
    environment: string;
  };
}

export interface Validator<T = any> {
  validate(data: T): Promise<Result<boolean>>;
  validateField(field: keyof T, value: any): Promise<Result<boolean>>;
  addRule(field: keyof T, rule: ValidationRule): void;
  removeRule(field: keyof T, ruleName: string): void;
}

export interface ValidationRule {
  name: string;
  message: string;
  validate: (value: any) => boolean | Promise<boolean>;
}
