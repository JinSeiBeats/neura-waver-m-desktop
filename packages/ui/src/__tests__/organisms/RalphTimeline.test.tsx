/**
 * RalphTimeline Component Tests
 *
 * Tests for the Ralph Loop timeline organism component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RalphTimeline } from '../../organisms/RalphTimeline';
import type { RalphTimelineSession } from '../../organisms/RalphTimeline';
import type { RalphIteration, RalphCommitInfo, RalphGateResult } from '../../types/timeline';

describe('RalphTimeline', () => {
  const mockCommit: RalphCommitInfo = {
    sha: 'abc123def456789',
    shortSha: 'abc123d',
    message: 'Initial implementation',
    type: 'auto',
    iteration: 1,
    timestamp: new Date(Date.now() - 240000),
    filesChanged: 3,
    insertions: 50,
    deletions: 10,
  };

  const mockGateResult: RalphGateResult = {
    gate: 'verify',
    status: 'passed',
    command: 'npm test',
    exitCode: 0,
    duration: 5000,
    timestamp: new Date(),
  };

  const mockIterations: RalphIteration[] = [
    {
      number: 1,
      status: 'completed',
      startedAt: new Date(Date.now() - 300000),
      completedAt: new Date(Date.now() - 240000),
      commits: [mockCommit],
      filesChanged: ['src/index.ts', 'src/utils.ts'],
      gateResults: [{ ...mockGateResult, status: 'passed' }],
      confidence: 75,
    },
    {
      number: 2,
      status: 'completed',
      startedAt: new Date(Date.now() - 240000),
      completedAt: new Date(Date.now() - 180000),
      commits: [],
      filesChanged: ['src/components/Button.tsx'],
      gateResults: [
        { ...mockGateResult, gate: 'verify', status: 'passed' },
        { ...mockGateResult, gate: 'semantic', status: 'passed', confidence: 85 },
      ],
      confidence: 85,
    },
    {
      number: 3,
      status: 'running',
      startedAt: new Date(Date.now() - 60000),
      commits: [],
      filesChanged: [],
      gateResults: [{ ...mockGateResult, gate: 'verify', status: 'pending' }],
    },
  ];

  const mockSession: RalphTimelineSession = {
    id: 'session-123',
    prompt: 'Implement a new feature with comprehensive tests and documentation',
    truncatedPrompt: 'Implement a new feature with...',
    status: 'running',
    mode: 'verifiable',
    currentIteration: 3,
    maxIterations: 10,
    minIterations: 5,
    startedAt: new Date(Date.now() - 300000),
    elapsedMs: 300000,
    estimatedRemainingMs: 420000,
    verifyCommands: ['npm test', 'npm run build'],
    iterations: mockIterations,
    branch: { name: 'feature/new-feature', ahead: 3, behind: 0 },
    overallConfidence: 80,
  };

  describe('Empty State', () => {
    it('renders empty state when no session', () => {
      render(<RalphTimeline />);

      expect(screen.getByText('No Active Ralph Session')).toBeInTheDocument();
      expect(screen.getByText('Start a Ralph Loop to see the timeline')).toBeInTheDocument();
    });

    it('renders empty state when session is null', () => {
      render(<RalphTimeline session={null} />);

      expect(screen.getByText('No Active Ralph Session')).toBeInTheDocument();
    });

    it('applies dark mode to empty state', () => {
      render(<RalphTimeline darkMode={true} />);

      const title = screen.getByText('No Active Ralph Session');
      expect(title).toHaveClass('text-slate-300');
    });
  });

  describe('Header Rendering', () => {
    it('renders session title', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText('Ralph Session')).toBeInTheDocument();
    });

    it('displays status badge', () => {
      render(<RalphTimeline session={mockSession} />);

      // Multiple "Running" elements may exist (badge and iteration status)
      const runningElements = screen.getAllByText('Running');
      expect(runningElements.length).toBeGreaterThan(0);
    });

    it('displays truncated prompt', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText('Implement a new feature with...')).toBeInTheDocument();
    });

    it('displays iteration count', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText(/Iteration 3\/10/)).toBeInTheDocument();
    });

    it('displays mode', () => {
      render(<RalphTimeline session={mockSession} />);

      // Mode is displayed with capitalize class
      expect(screen.getByText('verifiable mode')).toBeInTheDocument();
    });

    it('displays branch name', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText('feature/new-feature')).toBeInTheDocument();
    });
  });

  describe('Session Status', () => {
    it('shows completed status styling', () => {
      const completedSession = { ...mockSession, status: 'completed' as const };
      render(<RalphTimeline session={completedSession} />);

      expect(screen.getByText('Complete')).toBeInTheDocument();
    });

    it('shows failed status styling', () => {
      const failedSession = { ...mockSession, status: 'failed' as const };
      render(<RalphTimeline session={failedSession} />);

      expect(screen.getByText('Failed')).toBeInTheDocument();
    });

    it('shows paused status styling', () => {
      const pausedSession = { ...mockSession, status: 'paused' as const };
      render(<RalphTimeline session={pausedSession} />);

      expect(screen.getByText('Paused')).toBeInTheDocument();
    });

    it('shows cancelled status styling', () => {
      const cancelledSession = { ...mockSession, status: 'cancelled' as const };
      render(<RalphTimeline session={cancelledSession} />);

      expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });
  });

  describe('Verify Commands', () => {
    it('displays verify commands', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText('npm test')).toBeInTheDocument();
      expect(screen.getByText('npm run build')).toBeInTheDocument();
    });

    it('does not show section when no verify commands', () => {
      const sessionNoVerify = { ...mockSession, verifyCommands: [] };
      render(<RalphTimeline session={sessionNoVerify} />);

      expect(screen.queryByText('Verify Commands')).not.toBeInTheDocument();
    });
  });

  describe('Gates Display', () => {
    it('shows gates section when showGates is true', () => {
      render(<RalphTimeline session={mockSession} showGates={true} />);

      expect(screen.getByText('Current Gates')).toBeInTheDocument();
    });

    it('hides gates section when showGates is false', () => {
      render(<RalphTimeline session={mockSession} showGates={false} />);

      expect(screen.queryByText('Current Gates')).not.toBeInTheDocument();
    });

    it('displays gate names', () => {
      render(<RalphTimeline session={mockSession} showGates={true} />);

      expect(screen.getByText('verify')).toBeInTheDocument();
    });
  });

  describe('Commits Display', () => {
    it('shows commits when showCommits is true and commits exist', () => {
      render(<RalphTimeline session={mockSession} showCommits={true} />);

      expect(screen.getByText('Initial implementation')).toBeInTheDocument();
    });

    it('hides commits when showCommits is false', () => {
      render(<RalphTimeline session={mockSession} showCommits={false} />);

      expect(screen.queryByText('Initial implementation')).not.toBeInTheDocument();
    });
  });

  describe('Estimated Time', () => {
    it('displays estimated remaining time for running sessions', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.getByText(/Estimated remaining:/)).toBeInTheDocument();
    });

    it('does not show estimated time for completed sessions', () => {
      const completedSession = {
        ...mockSession,
        status: 'completed' as const,
        estimatedRemainingMs: undefined,
      };
      render(<RalphTimeline session={completedSession} />);

      expect(screen.queryByText(/Estimated remaining:/)).not.toBeInTheDocument();
    });
  });

  describe('Confidence Gauge', () => {
    it('renders confidence gauge component when overallConfidence provided', () => {
      const { container } = render(<RalphTimeline session={mockSession} />);

      // ConfidenceGauge renders with aria-valuenow attribute
      const gauge = container.querySelector('[aria-valuenow="80"]');
      expect(gauge).toBeInTheDocument();
    });

    it('does not render confidence gauge when undefined', () => {
      const sessionNoConfidence = { ...mockSession, overallConfidence: undefined };
      const { container } = render(<RalphTimeline session={sessionNoConfidence} />);

      // Should not have a gauge with value 80
      const gauge = container.querySelector('[aria-valuenow="80"]');
      expect(gauge).not.toBeInTheDocument();
    });
  });

  describe('Dark Mode', () => {
    it('applies dark mode styling to title', () => {
      render(<RalphTimeline session={mockSession} darkMode={true} />);

      const title = screen.getByText('Ralph Session');
      expect(title).toHaveClass('text-white');
    });

    it('applies light mode styling when darkMode is false', () => {
      render(<RalphTimeline session={mockSession} darkMode={false} />);

      const title = screen.getByText('Ralph Session');
      expect(title).toHaveClass('text-foreground');
    });
  });

  describe('End Markers', () => {
    it('shows completion marker for completed sessions', () => {
      const completedSession = { ...mockSession, status: 'completed' as const };
      render(<RalphTimeline session={completedSession} />);

      expect(screen.getByText('Session Complete')).toBeInTheDocument();
    });

    it('shows failed marker for failed sessions', () => {
      const failedSession = { ...mockSession, status: 'failed' as const };
      render(<RalphTimeline session={failedSession} />);

      expect(screen.getByText('Session Failed')).toBeInTheDocument();
    });

    it('does not show end marker for running sessions', () => {
      render(<RalphTimeline session={mockSession} />);

      expect(screen.queryByText('Session Complete')).not.toBeInTheDocument();
      expect(screen.queryByText('Session Failed')).not.toBeInTheDocument();
    });
  });

  describe('Compact Mode', () => {
    it('renders in compact mode without crashing', () => {
      render(<RalphTimeline session={mockSession} compactMode={true} />);

      expect(screen.getByText('Ralph Session')).toBeInTheDocument();
    });
  });

  describe('Custom ClassName', () => {
    it('applies custom className', () => {
      const { container } = render(
        <RalphTimeline session={mockSession} className="custom-timeline" />
      );

      expect(container.firstChild).toHaveClass('custom-timeline');
    });
  });

  describe('Session without branch', () => {
    it('does not show branch info when not provided', () => {
      const sessionNoBranch = { ...mockSession, branch: undefined };
      render(<RalphTimeline session={sessionNoBranch} />);

      expect(screen.queryByText('feature/new-feature')).not.toBeInTheDocument();
    });
  });

  describe('Different completion modes', () => {
    it('displays promise mode', () => {
      const promiseSession = { ...mockSession, mode: 'promise' as const };
      render(<RalphTimeline session={promiseSession} />);

      expect(screen.getByText(/promise mode/i)).toBeInTheDocument();
    });

    it('displays semantic mode', () => {
      const semanticSession = { ...mockSession, mode: 'semantic' as const };
      render(<RalphTimeline session={semanticSession} />);

      expect(screen.getByText(/semantic mode/i)).toBeInTheDocument();
    });

    it('displays hybrid mode', () => {
      const hybridSession = { ...mockSession, mode: 'hybrid' as const };
      render(<RalphTimeline session={hybridSession} />);

      expect(screen.getByText(/hybrid mode/i)).toBeInTheDocument();
    });
  });
});
