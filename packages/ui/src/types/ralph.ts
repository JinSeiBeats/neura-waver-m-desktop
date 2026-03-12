/**
 * Ralph Session Types for Ralph Loop Visualization
 *
 * Extended types for full Ralph session state. Basic types (RalphGateType,
 * RalphGateStatus, RalphIteration, etc.) are in timeline.ts
 *
 * @module packages/ui/types/ralph
 */

import type {
  RalphGateType,
  RalphGateStatus,
  RalphGateResult,
  RalphIteration,
  RalphCommitInfo,
} from './timeline';

// Re-export base types for convenience
export type {
  RalphGateType,
  RalphGateStatus,
  RalphIterationStatus,
  RalphCommitType,
  RalphCommitInfo,
  RalphGateResult,
  RalphIteration,
} from './timeline';

export {
  ITERATION_STATUS_CONFIG,
  COMMIT_TYPE_CONFIG,
  formatElapsedTime,
} from './timeline';

// Session status for Ralph Loop
export type RalphSessionStatus =
  | 'initializing'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'paused';

// Ralph session branch information
export interface RalphBranchInfo {
  name: string;
  baseBranch: string;
  createdAt: Date;
  totalCommits: number;
  ahead: number;
  behind: number;
  status: 'active' | 'merged' | 'abandoned';
}

// Complete Ralph session state
export interface RalphSession {
  id: string;
  prompt: string;
  truncatedPrompt: string;
  mode: 'verifiable' | 'promise' | 'semantic' | 'hybrid';
  status: RalphSessionStatus;
  currentIteration: number;
  maxIterations: number;
  iterations: RalphIteration[];
  verifyCommands: string[];
  branch?: RalphBranchInfo;
  startedAt: Date;
  completedAt?: Date;
  elapsedMs: number;
  estimatedRemainingMs?: number;
  overallConfidence?: number;
}

// Timeline props
export interface RalphTimelineProps {
  session: RalphSession | null;
  darkMode?: boolean;
  onIterationClick?: (iteration: RalphIteration) => void;
  onCommitClick?: (commit: RalphCommitInfo) => void;
  onGateClick?: (gate: RalphGateResult) => void;
  showCommits?: boolean;
  showGates?: boolean;
  compactMode?: boolean;
}

// Iteration marker props
export interface IterationMarkerProps {
  iteration: RalphIteration;
  isCurrentIteration: boolean;
  darkMode?: boolean;
  onClick?: () => void;
  showExpanded?: boolean;
}

// Gate indicator props
export interface GateIndicatorProps {
  gate: RalphGateResult;
  size?: 'sm' | 'md' | 'lg';
  darkMode?: boolean;
  onClick?: () => void;
  showLabel?: boolean;
}

// Commit list props
export interface CommitListProps {
  commits: RalphCommitInfo[];
  darkMode?: boolean;
  onCommitClick?: (commit: RalphCommitInfo) => void;
  maxVisible?: number;
  compactMode?: boolean;
}

// Confidence gauge props
export interface ConfidenceGaugeProps {
  confidence: number;
  size?: 'sm' | 'md' | 'lg';
  darkMode?: boolean;
  showLabel?: boolean;
  animated?: boolean;
}

// Gate status configuration
export const GATE_STATUS_CONFIG: Record<RalphGateStatus, {
  color: string;
  bgColor: string;
  darkColor: string;
  label: string;
  icon: string;
}> = {
  pending: {
    color: 'text-gray-400',
    bgColor: 'bg-gray-400',
    darkColor: 'text-gray-500',
    label: 'Pending',
    icon: 'clock',
  },
  running: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    darkColor: 'text-blue-400',
    label: 'Running',
    icon: 'loader',
  },
  passed: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    label: 'Passed',
    icon: 'check-circle',
  },
  failed: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    darkColor: 'text-red-400',
    label: 'Failed',
    icon: 'x-circle',
  },
  skipped: {
    color: 'text-gray-300',
    bgColor: 'bg-gray-300',
    darkColor: 'text-gray-600',
    label: 'Skipped',
    icon: 'minus-circle',
  },
};

// Gate type configuration
export const GATE_TYPE_CONFIG: Record<RalphGateType, {
  label: string;
  icon: string;
  description: string;
}> = {
  verify: {
    label: 'Verify',
    icon: 'terminal',
    description: 'Runs verify command and checks exit code',
  },
  semantic: {
    label: 'Semantic',
    icon: 'brain',
    description: 'LLM-based semantic evaluation',
  },
  promise: {
    label: 'Promise',
    icon: 'flag',
    description: 'Looks for <promise>DONE</promise> tag',
  },
  build: {
    label: 'Build',
    icon: 'package',
    description: 'Runs build command',
  },
  test: {
    label: 'Test',
    icon: 'test-tube',
    description: 'Runs test suite',
  },
  lint: {
    label: 'Lint',
    icon: 'code',
    description: 'Runs linter',
  },
  typecheck: {
    label: 'Typecheck',
    icon: 'check-square',
    description: 'Runs type checker',
  },
  custom: {
    label: 'Custom',
    icon: 'settings',
    description: 'Custom gate logic',
  },
};

// Session status configuration
export const SESSION_STATUS_CONFIG: Record<RalphSessionStatus, {
  color: string;
  bgColor: string;
  darkColor: string;
  label: string;
  icon: string;
}> = {
  initializing: {
    color: 'text-gray-500',
    bgColor: 'bg-gray-500',
    darkColor: 'text-gray-400',
    label: 'Initializing',
    icon: 'loader',
  },
  running: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    darkColor: 'text-blue-400',
    label: 'Running',
    icon: 'play',
  },
  completed: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    label: 'Completed',
    icon: 'check-circle',
  },
  failed: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    darkColor: 'text-red-400',
    label: 'Failed',
    icon: 'x-circle',
  },
  cancelled: {
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    darkColor: 'text-orange-400',
    label: 'Cancelled',
    icon: 'x',
  },
  paused: {
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500',
    darkColor: 'text-yellow-400',
    label: 'Paused',
    icon: 'pause',
  },
};

// Utility function to get confidence color
export function getConfidenceColor(confidence: number, darkMode = false): string {
  if (confidence >= 90) return darkMode ? 'text-green-400' : 'text-green-500';
  if (confidence >= 70) return darkMode ? 'text-yellow-400' : 'text-yellow-500';
  if (confidence >= 50) return darkMode ? 'text-orange-400' : 'text-orange-500';
  return darkMode ? 'text-red-400' : 'text-red-500';
}
