/**
 * WorkerCard Component Tests
 *
 * Tests for the worker status and information card component.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkerCard, WorkerStatus } from '../../molecules/WorkerCard';

describe('WorkerCard', () => {
  const defaultProps = {
    workerId: 'worker-1',
    status: 'active' as WorkerStatus,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders worker ID as name by default', () => {
      render(<WorkerCard {...defaultProps} />);
      expect(screen.getByText('worker-1')).toBeInTheDocument();
    });

    it('renders custom name when provided', () => {
      render(<WorkerCard {...defaultProps} name="Claude Worker Alpha" />);
      expect(screen.getByText('Claude Worker Alpha')).toBeInTheDocument();
    });

    it('renders status label', () => {
      render(<WorkerCard {...defaultProps} status="active" />);
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('renders different status labels', () => {
      const statuses: { status: WorkerStatus; label: string }[] = [
        { status: 'active', label: 'Active' },
        { status: 'idle', label: 'Idle' },
        { status: 'inactive', label: 'Inactive' },
        { status: 'busy', label: 'Busy' },
        { status: 'error', label: 'Error' },
      ];

      statuses.forEach(({ status, label }) => {
        const { unmount } = render(<WorkerCard {...defaultProps} status={status} />);
        expect(screen.getByText(label)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Branch Display', () => {
    it('renders branch badge when currentBranch is provided', () => {
      render(<WorkerCard {...defaultProps} currentBranch="feature/auth" />);
      expect(screen.getByText('feature/auth')).toBeInTheDocument();
    });

    it('does not render branch badge for main branch', () => {
      render(<WorkerCard {...defaultProps} currentBranch="main" />);
      expect(screen.queryByText('main')).not.toBeInTheDocument();
    });
  });

  describe('Activity Display', () => {
    it('renders current activity when provided', () => {
      render(<WorkerCard {...defaultProps} currentActivity="Implementing login form" />);
      expect(screen.getByText('Implementing login form')).toBeInTheDocument();
    });

    it('renders current ticket when provided', () => {
      const ticket = {
        ticketId: 'ticket-123',
        title: 'Add user authentication',
        status: 'in_progress',
      };
      render(<WorkerCard {...defaultProps} currentTicket={ticket} />);
      expect(screen.getByText('Add user authentication')).toBeInTheDocument();
    });

    it('shows no active ticket message when idle without ticket', () => {
      render(<WorkerCard {...defaultProps} status="idle" />);
      expect(screen.getByText('No active ticket')).toBeInTheDocument();
    });
  });

  describe('Statistics Display', () => {
    it('renders commits count when provided', () => {
      render(<WorkerCard {...defaultProps} commitsCount={5} />);
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('Commits')).toBeInTheDocument();
    });

    it('renders pending approvals when provided and > 0', () => {
      render(<WorkerCard {...defaultProps} pendingApprovals={3} />);
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('Pending')).toBeInTheDocument();
    });

    it('does not render pending approvals when 0', () => {
      render(<WorkerCard {...defaultProps} pendingApprovals={0} />);
      expect(screen.queryByText('Pending')).not.toBeInTheDocument();
    });

    it('renders deployment status when provided', () => {
      const deployment = {
        deploymentId: 'deploy-123',
        status: 'In Progress',
      };
      render(<WorkerCard {...defaultProps} currentDeployment={deployment} />);
      expect(screen.getByText('In Progress')).toBeInTheDocument();
    });
  });

  describe('Action Callbacks', () => {
    it('calls onPause when pause button clicked for active worker', () => {
      const handlePause = vi.fn();
      render(<WorkerCard {...defaultProps} status="active" onPause={handlePause} />);

      const pauseButton = screen.getByRole('button', { name: /pause/i });
      fireEvent.click(pauseButton);

      expect(handlePause).toHaveBeenCalledWith('worker-1');
    });

    it('calls onResume when resume button clicked for idle worker', () => {
      const handleResume = vi.fn();
      render(<WorkerCard {...defaultProps} status="idle" onResume={handleResume} />);

      const resumeButton = screen.getByRole('button', { name: /resume/i });
      fireEvent.click(resumeButton);

      expect(handleResume).toHaveBeenCalledWith('worker-1');
    });

    it('calls onSendPrompt when send prompt button clicked', () => {
      const handleSendPrompt = vi.fn();
      render(<WorkerCard {...defaultProps} onSendPrompt={handleSendPrompt} />);

      const sendPromptButton = screen.getByRole('button', { name: /send prompt/i });
      fireEvent.click(sendPromptButton);

      expect(handleSendPrompt).toHaveBeenCalledWith('worker-1');
    });

    it('calls onViewBuildLogs when build logs button clicked', () => {
      const handleViewBuildLogs = vi.fn();
      const deployment = { deploymentId: 'deploy-1', status: 'Building' };
      render(
        <WorkerCard
          {...defaultProps}
          currentDeployment={deployment}
          onViewBuildLogs={handleViewBuildLogs}
        />
      );

      const buildLogsButton = screen.getByRole('button', { name: /build logs/i });
      fireEvent.click(buildLogsButton);

      expect(handleViewBuildLogs).toHaveBeenCalledWith('worker-1');
    });

    it('calls onViewPreview when preview button clicked', () => {
      const handleViewPreview = vi.fn();
      render(
        <WorkerCard
          {...defaultProps}
          previewUrl="https://preview.example.com"
          onViewPreview={handleViewPreview}
        />
      );

      const previewButton = screen.getByRole('button', { name: /preview/i });
      fireEvent.click(previewButton);

      expect(handleViewPreview).toHaveBeenCalledWith('worker-1');
    });

    it('calls onViewDetails when details button clicked', () => {
      const handleViewDetails = vi.fn();
      render(<WorkerCard {...defaultProps} onViewDetails={handleViewDetails} />);

      const detailsButton = screen.getByRole('button', { name: /view details/i });
      fireEvent.click(detailsButton);

      expect(handleViewDetails).toHaveBeenCalledWith('worker-1');
    });

    it('calls onSelect when card is clicked', () => {
      const handleSelect = vi.fn();
      render(<WorkerCard {...defaultProps} onSelect={handleSelect} />);

      const card = screen.getByText('worker-1').closest('div[class*="card"]');
      if (card) {
        fireEvent.click(card);
      }

      expect(handleSelect).toHaveBeenCalledWith('worker-1');
    });
  });

  describe('Conditional Button Rendering', () => {
    it('shows Pause button for active workers', () => {
      render(<WorkerCard {...defaultProps} status="active" onPause={vi.fn()} />);
      expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /resume/i })).not.toBeInTheDocument();
    });

    it('shows Resume button for idle workers', () => {
      render(<WorkerCard {...defaultProps} status="idle" onResume={vi.fn()} />);
      expect(screen.getByRole('button', { name: /resume/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /pause/i })).not.toBeInTheDocument();
    });

    it('does not show build logs button without deployment', () => {
      render(<WorkerCard {...defaultProps} onViewBuildLogs={vi.fn()} />);
      expect(screen.queryByRole('button', { name: /build logs/i })).not.toBeInTheDocument();
    });

    it('does not show preview button without preview URL', () => {
      render(<WorkerCard {...defaultProps} onViewPreview={vi.fn()} />);
      expect(screen.queryByRole('button', { name: /preview/i })).not.toBeInTheDocument();
    });
  });

  describe('Alerts Display', () => {
    it('renders alert badge when alerts are provided', () => {
      const alerts = [
        { type: 'error' as const, message: 'Test failed', count: 1 },
        { type: 'warning' as const, message: 'Slow build', count: 2 },
      ];
      render(<WorkerCard {...defaultProps} alerts={alerts} />);

      // AlertBadge should be present with alert info
      expect(screen.getByRole('status', { name: /alert/i })).toBeInTheDocument();
    });
  });

  describe('Event Propagation', () => {
    it('stops propagation on action button clicks', () => {
      const handleSelect = vi.fn();
      const handlePause = vi.fn();

      render(
        <WorkerCard
          {...defaultProps}
          status="active"
          onSelect={handleSelect}
          onPause={handlePause}
        />
      );

      const pauseButton = screen.getByRole('button', { name: /pause/i });
      fireEvent.click(pauseButton);

      expect(handlePause).toHaveBeenCalledWith('worker-1');
      expect(handleSelect).not.toHaveBeenCalled();
    });
  });

  describe('Variants', () => {
    it('applies default variant by default', () => {
      const { container } = render(<WorkerCard {...defaultProps} />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('applies compact variant', () => {
      const { container } = render(<WorkerCard {...defaultProps} variant="compact" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('applies detailed variant', () => {
      const { container } = render(<WorkerCard {...defaultProps} variant="detailed" />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Custom className', () => {
    it('applies custom className', () => {
      const { container } = render(<WorkerCard {...defaultProps} className="custom-class" />);
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });
});
