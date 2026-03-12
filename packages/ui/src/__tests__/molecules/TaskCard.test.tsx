/**
 * TaskCard Component Tests
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard, TaskStatus } from '../../molecules/TaskCard';

describe('TaskCard', () => {
  const defaultProps = {
    taskId: 'task-123',
    title: 'Implement user authentication',
    agentType: 'dev',
    status: 'running' as TaskStatus,
  };

  it('renders task title', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('Implement user authentication')).toBeInTheDocument();
  });

  it('renders agent type badge', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('dev')).toBeInTheDocument();
  });

  it('renders different statuses', () => {
    const statuses: TaskStatus[] = ['queued', 'dispatched', 'running', 'completed', 'failed'];

    statuses.forEach(status => {
      const { unmount } = render(<TaskCard {...defaultProps} status={status} />);
      // Status label should be visible
      const statusLabels = {
        queued: 'Queued',
        dispatched: 'Dispatched',
        running: 'Running',
        completed: 'Completed',
        failed: 'Failed',
      };
      expect(screen.getByText(statusLabels[status])).toBeInTheDocument();
      unmount();
    });
  });

  it('renders ticket ID when provided', () => {
    render(<TaskCard {...defaultProps} ticketId="TICKET-12345678-abcd" />);
    expect(screen.getByText('TICKET-1')).toBeInTheDocument(); // Shows first 8 chars
  });

  it('renders worker ID when provided', () => {
    render(<TaskCard {...defaultProps} workerId="worker-1" />);
    expect(screen.getByText('worker-1')).toBeInTheDocument();
  });

  it('renders duration when provided', () => {
    render(<TaskCard {...defaultProps} duration="2m 30s" />);
    expect(screen.getByText(/Duration: 2m 30s/)).toBeInTheDocument();
  });

  it('renders commits count when provided', () => {
    render(<TaskCard {...defaultProps} commitsCount={5} />);
    expect(screen.getByText('5 commits')).toBeInTheDocument();
  });

  it('renders singular commit text', () => {
    render(<TaskCard {...defaultProps} commitsCount={1} />);
    expect(screen.getByText('1 commit')).toBeInTheDocument();
  });

  it('renders error message for failed tasks', () => {
    render(
      <TaskCard
        {...defaultProps}
        status="failed"
        errorMessage="Connection timeout"
      />
    );
    expect(screen.getByText('Connection timeout')).toBeInTheDocument();
  });

  it('does not render error message for non-failed tasks', () => {
    render(
      <TaskCard
        {...defaultProps}
        status="completed"
        errorMessage="This should not appear"
      />
    );
    expect(screen.queryByText('This should not appear')).not.toBeInTheDocument();
  });

  it('handles onClick callback', () => {
    const handleClick = vi.fn();
    render(<TaskCard {...defaultProps} onClick={handleClick} />);

    const card = screen.getByText('Implement user authentication').closest('div[class*="rounded"]');
    if (card) fireEvent.click(card);

    expect(handleClick).toHaveBeenCalledWith('task-123');
  });

  it('is interactive when onClick is provided', () => {
    const handleClick = vi.fn();
    render(<TaskCard {...defaultProps} onClick={handleClick} />);

    const card = screen.getByText('Implement user authentication').closest('div[class*="rounded"]');
    expect(card).toHaveClass('cursor-pointer');
  });

  it('renders status indicator', () => {
    render(<TaskCard {...defaultProps} status="running" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<TaskCard {...defaultProps} className="custom-task-card" />);
    const card = screen.getByText('Implement user authentication').closest('div[class*="rounded"]');
    expect(card).toHaveClass('custom-task-card');
  });

  it('renders status badge with pulse animation', () => {
    render(<TaskCard {...defaultProps} />);
    const pulseElement = document.querySelector('.animate-pulse');
    expect(pulseElement).toBeInTheDocument();
  });

  it('does not show commits count when zero', () => {
    render(<TaskCard {...defaultProps} commitsCount={0} />);
    expect(screen.queryByText(/commit/)).not.toBeInTheDocument();
  });

  it('does not show commits count when undefined', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.queryByText(/commit/)).not.toBeInTheDocument();
  });
});
