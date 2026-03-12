/**
 * Damage Control Module
 *
 * Self-contained damage control library for the Finder monorepo.
 * Provides pattern-based blocking, file protection, and severity classification.
 *
 * Ported from master-weaver's orchestration/core/src/damage-control/
 * Adapted: synchronous API, no orchestration deps, finder-specific patterns.
 */

// Type exports
export * from "./types";

// Pattern exports
export * from "./patterns";

// Core service exports
export {
  DamagePatternMatcher,
  defaultMatcher,
  matchPattern,
} from "./pattern-matcher";
export {
  FileProtectionService,
  FINDER_PROTECTION,
  createFinderProtectionService,
} from "./protection-levels";
