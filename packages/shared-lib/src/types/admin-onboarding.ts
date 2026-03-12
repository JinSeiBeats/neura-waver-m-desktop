/**
 * Type definitions for the admin onboarding/guided tour system.
 * These types define the structure for step-by-step admin walkthroughs.
 *
 * Architecture: Each app defines its own OnboardingFlow instances
 * that reference DOM selectors for highlighting UI elements.
 * The flows are role-aware and permission-filtered.
 */

/** A single step in an onboarding flow */
export interface OnboardingStep {
  /** Unique step identifier */
  key: string;
  /** CSS selector for the DOM element to highlight */
  targetSelector: string;
  /** Translation key for the step title */
  titleKey: string;
  /** Translation key for the step description */
  descriptionKey: string;
  /** Position of the tooltip relative to the target */
  position: "top" | "bottom" | "left" | "right";
  /** Optional permission key -- only show step if user has this permission */
  requiredPermission?: string;
  /** Optional action to perform when step is reached */
  onEnter?: () => void;
  /** Optional action to perform when step is left */
  onLeave?: () => void;
}

/** A complete onboarding flow (collection of steps) */
export interface OnboardingFlow {
  /** Unique flow identifier (e.g. "admin-intro", "seo-tools", "manufacturer-setup") */
  key: string;
  /** Ordered list of steps */
  steps: OnboardingStep[];
  /** Minimum user role required to see this flow */
  requiredRole?: string;
  /** Translation key for the flow title */
  titleKey?: string;
  /** Translation key for the flow description */
  descriptionKey?: string;
}

/** State of onboarding progress for a user */
export interface OnboardingProgress {
  /** Flow keys that have been completed */
  completedFlows: string[];
  /** Currently active flow key (if any) */
  activeFlowKey?: string;
  /** Current step index within the active flow */
  activeStepIndex?: number;
  /** Whether the user has dismissed onboarding permanently */
  dismissed: boolean;
}
