/**
 * AgentCard Component Tests
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AgentCard, AgentStatus } from '../../molecules/AgentCard';

describe('AgentCard', () => {
  const defaultProps = {
    agentId: 'dev-1',
    name: 'Development Agent',
    type: 'dev',
    status: 'active' as AgentStatus,
  };

  it('renders agent name and id', () => {
    render(<AgentCard {...defaultProps} />);
    expect(screen.getByText('Development Agent')).toBeInTheDocument();
    expect(screen.getByText('dev-1')).toBeInTheDocument();
  });

  it('renders agent type badge', () => {
    render(<AgentCard {...defaultProps} />);
    expect(screen.getByText('dev')).toBeInTheDocument();
  });

  it('renders different statuses', () => {
    const statuses: AgentStatus[] = ['healthy', 'active', 'idle', 'warning', 'error', 'offline'];

    statuses.forEach(status => {
      const { unmount } = render(
        <AgentCard {...defaultProps} status={status} />
      );
      expect(screen.getByText(status)).toBeInTheDocument();
      unmount();
    });
  });

  it('renders current task when provided', () => {
    render(
      <AgentCard
        {...defaultProps}
        currentTask="Implementing user authentication"
      />
    );
    expect(screen.getByText('Current Task')).toBeInTheDocument();
    expect(screen.getByText('Implementing user authentication')).toBeInTheDocument();
  });

  it('renders tasks completed count', () => {
    render(<AgentCard {...defaultProps} tasksCompleted={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText(/Tasks:/)).toBeInTheDocument();
  });

  it('renders success rate with color coding', () => {
    const { rerender } = render(
      <AgentCard {...defaultProps} successRate={95} />
    );
    const highRate = screen.getByText('95%');
    expect(highRate).toHaveClass('text-weaver-success');

    rerender(<AgentCard {...defaultProps} successRate={75} />);
    expect(screen.getByText('75%')).toHaveClass('text-weaver-warning');

    rerender(<AgentCard {...defaultProps} successRate={60} />);
    expect(screen.getByText('60%')).toHaveClass('text-weaver-error');
  });

  it('renders last heartbeat time', () => {
    const recentTime = new Date(Date.now() - 30 * 1000); // 30 seconds ago
    render(<AgentCard {...defaultProps} lastHeartbeat={recentTime} />);
    expect(screen.getByText(/Last seen:/)).toBeInTheDocument();
  });

  it('renders actions in footer', () => {
    render(
      <AgentCard
        {...defaultProps}
        actions={<button data-testid="action-btn">Pause</button>}
      />
    );
    expect(screen.getByTestId('action-btn')).toBeInTheDocument();
  });

  it('handles onSelect callback', () => {
    const handleSelect = vi.fn();
    render(<AgentCard {...defaultProps} onSelect={handleSelect} />);

    const card = screen.getByText('Development Agent').closest('div[class*="rounded"]');
    if (card) fireEvent.click(card);

    expect(handleSelect).toHaveBeenCalledWith('dev-1');
  });

  it('is interactive when onSelect is provided', () => {
    const handleSelect = vi.fn();
    render(<AgentCard {...defaultProps} onSelect={handleSelect} />);

    const card = screen.getByText('Development Agent').closest('div[class*="rounded"]');
    expect(card).toHaveClass('cursor-pointer');
  });

  it('renders status indicator', () => {
    render(<AgentCard {...defaultProps} status="active" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toHaveAttribute('aria-label', 'Status: active');
  });

  it('applies custom className', () => {
    render(<AgentCard {...defaultProps} className="custom-agent-card" />);
    const card = screen.getByText('Development Agent').closest('div[class*="rounded"]');
    expect(card).toHaveClass('custom-agent-card');
  });

  it('formats time correctly for recent heartbeats', () => {
    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000);
    render(<AgentCard {...defaultProps} lastHeartbeat={thirtySecondsAgo} />);
    expect(screen.getByText(/30s ago/)).toBeInTheDocument();
  });

  it('formats time correctly for minute-old heartbeats', () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    render(<AgentCard {...defaultProps} lastHeartbeat={fiveMinutesAgo} />);
    expect(screen.getByText(/5m ago/)).toBeInTheDocument();
  });

  it('formats time correctly for hour-old heartbeats', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    render(<AgentCard {...defaultProps} lastHeartbeat={twoHoursAgo} />);
    expect(screen.getByText(/2h ago/)).toBeInTheDocument();
  });
});
