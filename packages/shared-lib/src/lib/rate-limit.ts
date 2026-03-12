/**
 * In-memory rate limiter for VPS/single-instance deployments.
 * Uses a sliding window approach with automatic cleanup.
 */

interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitOptions {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export interface RateLimitStats {
  activeKeys: number;
  totalChecks: number;
  blockedChecks: number;
  recentBlocks: Array<{ key: string; timestamp: number }>;
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;
  private totalChecks = 0;
  private blockedChecks = 0;
  private recentBlocks: Array<{ key: string; timestamp: number }> = [];

  constructor() {
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  check(key: string, options: RateLimitOptions): RateLimitResult {
    const now = Date.now();
    const windowStart = now - options.windowMs;
    this.totalChecks++;

    let entry = this.store.get(key);
    if (!entry) {
      entry = { timestamps: [] };
      this.store.set(key, entry);
    }

    entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

    if (entry.timestamps.length >= options.maxRequests) {
      const oldestInWindow = entry.timestamps[0];
      const retryAfterMs = oldestInWindow + options.windowMs - now;
      this.blockedChecks++;
      this.recentBlocks.push({ key, timestamp: now });
      if (this.recentBlocks.length > 100) {
        this.recentBlocks = this.recentBlocks.slice(-100);
      }
      return {
        allowed: false,
        remaining: 0,
        retryAfterMs: Math.max(retryAfterMs, 0),
      };
    }

    entry.timestamps.push(now);
    return {
      allowed: true,
      remaining: options.maxRequests - entry.timestamps.length,
      retryAfterMs: 0,
    };
  }

  getStats(): RateLimitStats {
    return {
      activeKeys: this.store.size,
      totalChecks: this.totalChecks,
      blockedChecks: this.blockedChecks,
      recentBlocks: this.recentBlocks.slice(-20),
    };
  }

  private cleanup() {
    const now = Date.now();
    const maxAge = 30 * 60 * 1000;

    for (const [key, entry] of this.store.entries()) {
      const latest = entry.timestamps[entry.timestamps.length - 1];
      if (!latest || now - latest > maxAge) {
        this.store.delete(key);
      }
    }

    // Clean old blocks
    const blockMaxAge = 60 * 60 * 1000; // 1 hour
    this.recentBlocks = this.recentBlocks.filter((b) => now - b.timestamp < blockMaxAge);
  }
}

export const rateLimiter = new RateLimiter();

// AI-specific rate limit configurations
export const AI_RATE_LIMITS: Record<string, RateLimitOptions> = {
  "ai.legal.generate": { maxRequests: 10, windowMs: 60 * 60 * 1000 },      // 10/hour
  "ai.legal.riskAssessment": { maxRequests: 5, windowMs: 60 * 60 * 1000 },  // 5/hour
  "ai.legal.monitoring": { maxRequests: 20, windowMs: 60 * 60 * 1000 },     // 20/hour
  "ai.dev.agents": { maxRequests: 30, windowMs: 60 * 60 * 1000 },           // 30/hour
  "ai.chat": { maxRequests: 60, windowMs: 60 * 60 * 1000 },                 // 60/hour
};
