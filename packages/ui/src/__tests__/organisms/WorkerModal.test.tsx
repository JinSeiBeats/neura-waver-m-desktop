/**
 * WorkerModal Component Tests
 *
 * Tests for the worker modal organism component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkerModal } from '../../organisms/WorkerModal';
import type { WorkerData, WorkerLogEntry, WorkerProgress, WorkerTiming, WorkerHistoryStats } from '../../organisms/WorkerModal';

describe('WorkerModal', () => {
  const mockWorker: WorkerData = {
    workerId: 'worker-1',
    status: 'active',
    currentBranch: 'feature/test',
    commitsCount: 15,
    pendingApprovals: 2,
    currentTicket: {
      ticketId: 'ticket-123',
      title: 'Implement new feature',
      status: 'in_progress',
    },
  };

  const defaultProps = {
    worker: mockWorker,
    isOpen: true,
    onClose: vi.fn(),
  };

  const mockLogs: WorkerLogEntry[] = [
    {
      id: 'log-1',
      timestamp: new Date(),
      message: 'Starting task',
      level: 'info',
      source: 'worker',
    },
    {
      id: 'log-2',
      timestamp: new Date(),
      message: 'Claude response',
      level: 'info',
      source: 'conversation',
    },
    {
      id: 'log-3',
      timestamp: new Date(),
      message: 'Error occurred',
      level: 'error',
      source: 'worker',
    },
  ];

  const mockProgress: WorkerProgress = {
    commitsMade: 5,
    promptsProcessed: 25,
    currentFile: 'src/index.ts',
    lastCommand: 'npm test',
    filesModified: ['src/index.ts', 'src/utils.ts'],
  };

  const mockTiming: WorkerTiming = {
    assigned: new Date().toISOString(),
    started: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
    elapsedMinutes: 30,
  };

  const mockHistoryStats: WorkerHistoryStats = {
    totalTickets: 20,
    completed: 15,
    failed: 2,
    inProgress: 3,
    completionRate: 75,
    totalCommits: 100,
    totalPrompts: 500,
    avgCommitsPerTicket: 5,
    avgPromptsPerTicket: 25,
    avgTimePerTicket: '45m',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  describe('Visibility', () => {
    it('renders nothing when isOpen is false', () => {
      const { container } = render(
        <WorkerModal {...defaultProps} isOpen={false} />
      );

      expect(container.firstChild).toBeNull();
    });

    it('renders modal when isOpen is true', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Header', () => {
    it('displays worker ID in title', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText(/Worker: worker-1/)).toBeInTheDocument();
    });

    it('displays close button', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('button', { name: /close modal/i })).toBeInTheDocument();
    });

    it('displays refresh button', () => {
      const onRefresh = vi.fn();
      render(<WorkerModal {...defaultProps} onRefresh={onRefresh} />);

      // Multiple refresh buttons may exist (header and logs tab)
      const refreshButtons = screen.getAllByRole('button', { name: /refresh/i });
      expect(refreshButtons.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Status Display', () => {
    it('shows active status indicator', () => {
      render(<WorkerModal {...defaultProps} />);

      // Status badge should show Active
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('shows idle status for idle worker', () => {
      const idleWorker = { ...mockWorker, status: 'idle' as const };
      render(<WorkerModal {...defaultProps} worker={idleWorker} />);

      expect(screen.getByText('Idle')).toBeInTheDocument();
    });

    it('shows offline status for offline worker', () => {
      const offlineWorker = { ...mockWorker, status: 'offline' as const };
      render(<WorkerModal {...defaultProps} worker={offlineWorker} />);

      expect(screen.getByText('Offline')).toBeInTheDocument();
    });

    it('shows error status for error worker', () => {
      const errorWorker = { ...mockWorker, status: 'error' as const };
      render(<WorkerModal {...defaultProps} worker={errorWorker} />);

      expect(screen.getByText('Error')).toBeInTheDocument();
    });
  });

  describe('Tab Navigation', () => {
    it('renders all tab buttons', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('tab', { name: /overview/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /logs/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /claude/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /preview/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /progress/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /timing/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /history/i })).toBeInTheDocument();
    });

    it('displays overview tab by default', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('Worker Information')).toBeInTheDocument();
    });

    it('can switch to logs tab', () => {
      render(<WorkerModal {...defaultProps} logs={mockLogs} />);

      fireEvent.click(screen.getByRole('tab', { name: /logs/i }));

      expect(screen.getByText('Starting task')).toBeInTheDocument();
    });
  });

  describe('Overview Tab', () => {
    it('displays worker information', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('worker-1')).toBeInTheDocument();
    });

    it('displays current branch', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('feature/test')).toBeInTheDocument();
    });

    it('displays commits count', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('15')).toBeInTheDocument();
    });

    it('displays pending approvals count', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('displays current ticket info', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByText('Implement new feature')).toBeInTheDocument();
      expect(screen.getByText(/ticket-123/)).toBeInTheDocument();
    });
  });

  describe('Logs Tab', () => {
    it('displays no logs message when empty', () => {
      render(<WorkerModal {...defaultProps} defaultTab="logs" />);

      expect(screen.getByText('No logs available')).toBeInTheDocument();
    });

    it('displays log entries', () => {
      render(<WorkerModal {...defaultProps} logs={mockLogs} defaultTab="logs" />);

      expect(screen.getByText('Starting task')).toBeInTheDocument();
      expect(screen.getByText('Claude response')).toBeInTheDocument();
    });

    it('shows connection status', () => {
      render(<WorkerModal {...defaultProps} logs={mockLogs} logsConnected={true} defaultTab="logs" />);

      expect(screen.getByText('Live streaming')).toBeInTheDocument();
    });

    it('shows disconnected status', () => {
      render(<WorkerModal {...defaultProps} logs={mockLogs} logsConnected={false} defaultTab="logs" />);

      expect(screen.getByText('Disconnected')).toBeInTheDocument();
    });

    it('shows log count', () => {
      render(<WorkerModal {...defaultProps} logs={mockLogs} defaultTab="logs" />);

      expect(screen.getByText('3 logs')).toBeInTheDocument();
    });
  });

  describe('Progress Tab', () => {
    it('displays no progress message when empty', () => {
      render(<WorkerModal {...defaultProps} defaultTab="progress" />);

      expect(screen.getByText('No progress data available')).toBeInTheDocument();
    });

    it('displays progress data', () => {
      render(<WorkerModal {...defaultProps} progress={mockProgress} defaultTab="progress" />);

      expect(screen.getByText('5')).toBeInTheDocument(); // commits made
      expect(screen.getByText('25')).toBeInTheDocument(); // prompts processed
    });

    it('displays current file', () => {
      render(<WorkerModal {...defaultProps} progress={mockProgress} defaultTab="progress" />);

      // File appears multiple times (current file and modified list)
      const fileInstances = screen.getAllByText('src/index.ts');
      expect(fileInstances.length).toBeGreaterThanOrEqual(1);
    });

    it('displays modified files', () => {
      render(<WorkerModal {...defaultProps} progress={mockProgress} defaultTab="progress" />);

      expect(screen.getByText('src/utils.ts')).toBeInTheDocument();
    });
  });

  describe('Timing Tab', () => {
    it('displays no timing message when empty', () => {
      render(<WorkerModal {...defaultProps} defaultTab="timing" />);

      expect(screen.getByText('No timing data available')).toBeInTheDocument();
    });

    it('displays elapsed time', () => {
      render(<WorkerModal {...defaultProps} timing={mockTiming} defaultTab="timing" />);

      expect(screen.getByText('30 minutes')).toBeInTheDocument();
    });
  });

  describe('History Tab', () => {
    it('displays no history message when empty', () => {
      render(<WorkerModal {...defaultProps} defaultTab="history" />);

      expect(screen.getByText('No history available')).toBeInTheDocument();
    });

    it('displays history stats', () => {
      render(<WorkerModal {...defaultProps} historyStats={mockHistoryStats} defaultTab="history" />);

      // Stats may appear multiple times with labels
      expect(screen.getAllByText('20').length).toBeGreaterThanOrEqual(1); // total tickets
      expect(screen.getByText('75%')).toBeInTheDocument(); // completion rate
      expect(screen.getByText('45m')).toBeInTheDocument(); // avg time
    });

    it('displays commit stats', () => {
      render(<WorkerModal {...defaultProps} historyStats={mockHistoryStats} defaultTab="history" />);

      expect(screen.getByText('100')).toBeInTheDocument(); // total commits
    });
  });

  describe('Actions', () => {
    it('calls onClose when close button clicked', () => {
      const onClose = vi.fn();
      render(<WorkerModal {...defaultProps} onClose={onClose} />);

      fireEvent.click(screen.getByRole('button', { name: /close modal/i }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when backdrop clicked', () => {
      const onClose = vi.fn();
      render(<WorkerModal {...defaultProps} onClose={onClose} />);

      // Find backdrop (first child of dialog)
      const dialog = screen.getByRole('dialog');
      const backdrop = dialog.querySelector('[aria-hidden="true"]');
      if (backdrop) {
        fireEvent.click(backdrop);
      }

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onRefresh when refresh button clicked', () => {
      const onRefresh = vi.fn();
      render(<WorkerModal {...defaultProps} onRefresh={onRefresh} />);

      // Click the first refresh button (header)
      const refreshButtons = screen.getAllByRole('button', { name: /refresh/i });
      fireEvent.click(refreshButtons[0]);

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('disables refresh button when loading', () => {
      const onRefresh = vi.fn();
      render(<WorkerModal {...defaultProps} onRefresh={onRefresh} loading={true} />);

      // Header refresh button should be disabled
      const refreshButtons = screen.getAllByRole('button', { name: /refresh/i });
      expect(refreshButtons[0]).toBeDisabled();
    });
  });

  describe('Keyboard Navigation', () => {
    it('closes on Escape key press', () => {
      const onClose = vi.fn();
      render(<WorkerModal {...defaultProps} onClose={onClose} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error State', () => {
    it('displays error message when provided', () => {
      render(<WorkerModal {...defaultProps} error="Failed to load worker data" />);

      expect(screen.getByText('Failed to load worker data')).toBeInTheDocument();
    });
  });

  describe('Auto Refresh', () => {
    it('shows auto-refresh toggle button', () => {
      const onAutoRefreshToggle = vi.fn();
      render(<WorkerModal {...defaultProps} onAutoRefreshToggle={onAutoRefreshToggle} />);

      expect(screen.getByRole('button', { name: /auto-refresh/i })).toBeInTheDocument();
    });

    it('calls onAutoRefreshToggle when clicked', () => {
      const onAutoRefreshToggle = vi.fn();
      render(<WorkerModal {...defaultProps} onAutoRefreshToggle={onAutoRefreshToggle} />);

      fireEvent.click(screen.getByRole('button', { name: /auto-refresh/i }));

      expect(onAutoRefreshToggle).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has dialog role', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-modal attribute', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('has aria-labelledby pointing to title', () => {
      render(<WorkerModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'worker-modal-title');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<WorkerModal {...defaultProps} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
