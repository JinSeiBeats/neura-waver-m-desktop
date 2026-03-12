/**
 * StatusIndicator Component Tests
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusIndicator, StatusType } from '../../atoms/StatusIndicator';

describe('StatusIndicator', () => {
  it('renders with default status', () => {
    render(<StatusIndicator status="unknown" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveAttribute('aria-label', 'Status: unknown');
  });

  it('renders different statuses with correct colors', () => {
    const statuses: StatusType[] = ['healthy', 'active', 'idle', 'warning', 'error', 'offline', 'unknown'];

    statuses.forEach(status => {
      const { unmount } = render(<StatusIndicator status={status} />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveAttribute('aria-label', `Status: ${status}`);
      unmount();
    });
  });

  it('renders healthy status with success color', () => {
    render(<StatusIndicator status="healthy" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toHaveClass('bg-weaver-success');
  });

  it('renders active status with success color', () => {
    render(<StatusIndicator status="active" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toHaveClass('bg-weaver-success');
  });

  it('renders warning status with warning color', () => {
    render(<StatusIndicator status="warning" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toHaveClass('bg-weaver-warning');
  });

  it('renders error status with error color', () => {
    render(<StatusIndicator status="error" />);
    const indicator = screen.getByRole('status');
    expect(indicator).toHaveClass('bg-weaver-error');
  });

  it('renders different sizes', () => {
    const { rerender } = render(<StatusIndicator status="healthy" size="sm" />);
    expect(screen.getByRole('status')).toHaveClass('w-1.5', 'h-1.5');

    rerender(<StatusIndicator status="healthy" size="md" />);
    expect(screen.getByRole('status')).toHaveClass('w-2', 'h-2');

    rerender(<StatusIndicator status="healthy" size="lg" />);
    expect(screen.getByRole('status')).toHaveClass('w-3', 'h-3');
  });

  it('renders with animation by default', () => {
    render(<StatusIndicator status="active" />);
    expect(screen.getByRole('status')).toHaveClass('animate-pulse');
  });

  it('renders without animation when animated is false', () => {
    render(<StatusIndicator status="active" animated={false} />);
    expect(screen.getByRole('status')).not.toHaveClass('animate-pulse');
  });

  it('renders with label', () => {
    render(<StatusIndicator status="healthy" label="System Health" />);
    expect(screen.getByText('System Health')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<StatusIndicator status="active" className="custom-indicator" />);
    expect(screen.getByRole('status').parentElement).toHaveClass('custom-indicator');
  });
});
