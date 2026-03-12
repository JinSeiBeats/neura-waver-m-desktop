/**
 * Console Capture Utility
 * Captures console logs, errors, and warnings for bug reporting
 */

export interface ConsoleLogEntry {
  timestamp: string;
  level: "log" | "error" | "warn" | "info";
  message: string;
  stack?: string;
}

class ConsoleCapture {
  private logs: ConsoleLogEntry[] = [];
  private maxLogs = 50; // Keep last 50 logs
  private isCapturing = false;

  // Store original console methods
  private originalConsole = {
    log: console.log,
    error: console.error,
    warn: console.warn,
    info: console.info,
  };

  /**
   * Start capturing console logs
   */
  start(): void {
    if (this.isCapturing) return;

    this.isCapturing = true;

    // Override console.log
    console.log = (...args: any[]) => {
      this.captureLog("log", args);
      this.originalConsole.log(...args);
    };

    // Override console.error
    console.error = (...args: any[]) => {
      this.captureLog("error", args);
      this.originalConsole.error(...args);
    };

    // Override console.warn
    console.warn = (...args: any[]) => {
      this.captureLog("warn", args);
      this.originalConsole.warn(...args);
    };

    // Override console.info
    console.info = (...args: any[]) => {
      this.captureLog("info", args);
      this.originalConsole.info(...args);
    };
  }

  /**
   * Stop capturing console logs and restore original methods
   */
  stop(): void {
    if (!this.isCapturing) return;

    console.log = this.originalConsole.log;
    console.error = this.originalConsole.error;
    console.warn = this.originalConsole.warn;
    console.info = this.originalConsole.info;

    this.isCapturing = false;
  }

  /**
   * Capture a log entry
   */
  private captureLog(level: ConsoleLogEntry["level"], args: any[]): void {
    try {
      // Format message from arguments
      const message = args
        .map((arg) => {
          if (typeof arg === "object") {
            try {
              return JSON.stringify(arg, null, 2);
            } catch {
              return String(arg);
            }
          }
          return String(arg);
        })
        .join(" ");

      // Sanitize sensitive data
      const sanitizedMessage = this.sanitizeMessage(message);

      // Get stack trace for errors
      const stack = level === "error" ? new Error().stack : undefined;

      const entry: ConsoleLogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message: sanitizedMessage,
        stack,
      };

      // Add to logs array
      this.logs.push(entry);

      // Maintain max size (circular buffer)
      if (this.logs.length > this.maxLogs) {
        this.logs.shift();
      }
    } catch (error) {
      // Fail silently to avoid breaking the application
      this.originalConsole.error("ConsoleCapture error:", error);
    }
  }

  /**
   * Sanitize message to remove sensitive data
   */
  private sanitizeMessage(message: string): string {
    // Remove JWT tokens
    let sanitized = message.replace(
      /eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g,
      "[JWT_TOKEN]",
    );

    // Remove bearer tokens
    sanitized = sanitized.replace(
      /Bearer\s+[a-zA-Z0-9_-]+/gi,
      "Bearer [TOKEN]",
    );

    // Remove API keys (common patterns)
    sanitized = sanitized.replace(
      /api[_-]?key["\s:=]+[a-zA-Z0-9_-]+/gi,
      "api_key=[REDACTED]",
    );

    // Remove passwords
    sanitized = sanitized.replace(
      /password["\s:=]+[^\s,}"]+/gi,
      "password=[REDACTED]",
    );

    // Remove email addresses (optional - might want to keep for context)
    // sanitized = sanitized.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]');

    return sanitized;
  }

  /**
   * Get all captured logs
   */
  getLogs(): ConsoleLogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs from last N minutes
   */
  getRecentLogs(minutes: number = 5): ConsoleLogEntry[] {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    return this.logs.filter((log) => new Date(log.timestamp) >= cutoffTime);
  }

  /**
   * Clear all captured logs
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Get capture status
   */
  isActive(): boolean {
    return this.isCapturing;
  }
}

// Singleton instance
export const consoleCapture = new ConsoleCapture();
