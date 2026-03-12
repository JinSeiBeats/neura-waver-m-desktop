import { Result } from "../types/result";
import {
  ServiceConfig,
  LogLevel,
  IService,
  IMetricEmitter,
} from "../types/service";

export abstract class BaseService implements IService, IMetricEmitter {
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
  public abstract initialize(): Promise<void>;
  public abstract shutdown(): Promise<void>;
}
