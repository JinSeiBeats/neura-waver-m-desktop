/**
 * Damage Pattern Matcher
 *
 * Synchronous regex-based pattern matching engine for detecting dangerous
 * operations before they execute. Adapted from master-weaver for the
 * Finder monorepo hook context (all methods synchronous).
 */

import {
  DamagePattern,
  PatternMatchResult,
  DamageAction,
  DamageSeverity,
} from "./types";
import { ALL_PATTERNS } from "./patterns";

export class DamagePatternMatcher {
  private patterns: DamagePattern[];

  constructor(patterns: DamagePattern[] = ALL_PATTERNS) {
    this.patterns = patterns;
  }

  /**
   * Match a raw string against damage patterns.
   * Returns the first matching pattern result.
   */
  matchString(content: string): PatternMatchResult {
    for (const pattern of this.patterns) {
      if (pattern.pattern.test(content)) {
        return this.createMatch(pattern);
      }
    }
    return this.noMatch();
  }

  /**
   * Match multiple strings and return the worst (highest severity) match.
   */
  matchMultiple(contents: string[]): PatternMatchResult {
    let worstMatch: PatternMatchResult = this.noMatch();

    for (const content of contents) {
      const match = this.matchString(content);
      if (match.isDangerous) {
        if (
          this.getSeverityScore(match.severity) >
          this.getSeverityScore(worstMatch.severity)
        ) {
          worstMatch = match;
        }
      }
    }

    return worstMatch;
  }

  /**
   * Add custom pattern at runtime.
   */
  addPattern(pattern: DamagePattern): void {
    this.patterns.push(pattern);
  }

  /**
   * Remove pattern by name.
   */
  removePattern(name: string): boolean {
    const initialLength = this.patterns.length;
    this.patterns = this.patterns.filter((p) => p.name !== name);
    return this.patterns.length < initialLength;
  }

  /**
   * Get all patterns.
   */
  getPatterns(): readonly DamagePattern[] {
    return this.patterns;
  }

  /**
   * Check if specific pattern is loaded.
   */
  hasPattern(name: string): boolean {
    return this.patterns.some((p) => p.name === name);
  }

  /**
   * Create match result from pattern.
   */
  private createMatch(pattern: DamagePattern): PatternMatchResult {
    return {
      isDangerous: true,
      action: pattern.action,
      severity: pattern.severity,
      pattern,
      patternId: pattern.name,
      reason: pattern.reason,
      impact: pattern.impact,
      isDestructive: pattern.isDestructive,
      suggestion: pattern.suggestion,
      recoverable: pattern.recoverable,
      recoveryStrategy: pattern.recoveryStrategy,
    };
  }

  /**
   * Create no-match result.
   */
  private noMatch(): PatternMatchResult {
    return {
      isDangerous: false,
      action: DamageAction.ALLOW,
      severity: DamageSeverity.LOW,
    };
  }

  /**
   * Numeric score for severity comparison.
   */
  private getSeverityScore(severity: DamageSeverity): number {
    switch (severity) {
      case DamageSeverity.CRITICAL:
        return 4;
      case DamageSeverity.HIGH:
        return 3;
      case DamageSeverity.MEDIUM:
        return 2;
      case DamageSeverity.LOW:
        return 1;
      default:
        return 0;
    }
  }
}

/**
 * Default singleton instance with all patterns.
 */
export const defaultMatcher = new DamagePatternMatcher();

/**
 * Quick match function using default matcher.
 */
export function matchPattern(content: string): PatternMatchResult {
  return defaultMatcher.matchString(content);
}
