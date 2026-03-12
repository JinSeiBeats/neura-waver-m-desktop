/**
 * ApprovalPanel Component Tests
 *
 * Tests for the approval panel organism component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ApprovalPanel } from '../../organisms/ApprovalPanel';
import type { ApprovalRequest } from '../../organisms/ApprovalPanel';

describe('ApprovalPanel', () => {
  const mockRequests: ApprovalRequest[] = [
    {
      id: 'req-1',
      title: 'Deploy to production',
      description: 'Deploy version 2.0.0 to production environment',
      requestType: 'deployment',
      workerId: 'worker-1',
      ticketId: 'ticket-123',
      priority: 'critical',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'req-2',
      title: 'Merge feature branch',
      description: 'Merge feature/new-api into main',
      requestType: 'merge',
      workerId: 'worker-2',
      priority: 'high',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'req-3',
      title: 'Database migration',
      requestType: 'database_change',
      workerId: 'worker-1',
      priority: 'medium',
      status: 'approved',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      reviewedBy: 'admin@example.com',
      reviewedAt: new Date().toISOString(),
    },
  ];

  const defaultProps = {
    requests: mockRequests,
    userEmail: 'user@example.com',
  };

  describe('Empty State', () => {
    it('returns null when autoHide is true and no pending requests', () => {
      const { container } = render(
        <ApprovalPanel requests={[]} userEmail="user@example.com" autoHide={true} />
      );

      expect(container.firstChild).toBeNull();
    });

    it('shows empty message when autoHide is false', () => {
      render(
        <ApprovalPanel requests={[]} userEmail="user@example.com" autoHide={false} />
      );

      expect(screen.getByText('No pending approvals')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('shows loading spinner when loading and no requests', () => {
      render(
        <ApprovalPanel requests={[]} userEmail="user@example.com" loading={true} autoHide={false} />
      );

      expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByText('Loading approvals...')).toBeInTheDocument();
    });
  });

  describe('Header', () => {
    it('displays title with request count', () => {
      render(<ApprovalPanel {...defaultProps} />);

      // Only 2 pending requests (req-3 is approved and filtered out by default)
      expect(screen.getByText(/Pending Approvals \(2\)/)).toBeInTheDocument();
    });

    it('displays custom title', () => {
      render(<ApprovalPanel {...defaultProps} title="My Approvals" />);

      expect(screen.getByText(/My Approvals/)).toBeInTheDocument();
    });
  });

  describe('Request Cards', () => {
    it('renders request titles', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Deploy to production')).toBeInTheDocument();
      expect(screen.getByText('Merge feature branch')).toBeInTheDocument();
    });

    it('renders request descriptions', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Deploy version 2.0.0 to production environment')).toBeInTheDocument();
    });

    it('displays worker ID', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Worker: worker-1')).toBeInTheDocument();
      expect(screen.getByText('Worker: worker-2')).toBeInTheDocument();
    });

    it('displays request type badge', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Deployment')).toBeInTheDocument();
      expect(screen.getByText('Merge')).toBeInTheDocument();
    });

    it('displays priority badge', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Critical')).toBeInTheDocument();
      expect(screen.getByText('High')).toBeInTheDocument();
    });
  });

  describe('Filtering', () => {
    it('shows only pending requests by default', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByText('Deploy to production')).toBeInTheDocument();
      expect(screen.queryByText('Database migration')).not.toBeInTheDocument();
    });

    it('shows all requests when showPendingOnly is false', () => {
      render(<ApprovalPanel {...defaultProps} showPendingOnly={false} />);

      expect(screen.getByText('Deploy to production')).toBeInTheDocument();
      expect(screen.getByText('Database migration')).toBeInTheDocument();
    });
  });

  describe('Approve Action', () => {
    it('renders approve button for pending requests', () => {
      render(<ApprovalPanel {...defaultProps} />);

      const approveButtons = screen.getAllByRole('button', { name: /approve/i });
      expect(approveButtons.length).toBe(2); // 2 pending requests
    });

    it('calls onApprove when approve button clicked', async () => {
      const mockApprove = vi.fn().mockResolvedValue(undefined);
      render(<ApprovalPanel {...defaultProps} onApprove={mockApprove} />);

      const approveButton = screen.getByRole('button', { name: /Approve Deploy to production/i });
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(mockApprove).toHaveBeenCalledWith('req-1');
      });
    });

    it('shows loading state while approving', async () => {
      const mockApprove = vi.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      render(<ApprovalPanel {...defaultProps} onApprove={mockApprove} />);

      const approveButton = screen.getByRole('button', { name: /Approve Deploy to production/i });
      fireEvent.click(approveButton);

      // Button should be disabled while loading
      expect(approveButton).toBeDisabled();
    });

    it('handles approval errors', async () => {
      const mockApprove = vi.fn().mockRejectedValue(new Error('Approval failed'));
      render(<ApprovalPanel {...defaultProps} onApprove={mockApprove} />);

      const approveButton = screen.getByRole('button', { name: /Approve Deploy to production/i });
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(screen.getByText('Approval failed')).toBeInTheDocument();
      });
    });
  });

  describe('Reject Action', () => {
    it('renders reject button for pending requests', () => {
      render(<ApprovalPanel {...defaultProps} />);

      const rejectButtons = screen.getAllByRole('button', { name: /reject/i });
      expect(rejectButtons.length).toBe(2);
    });

    it('calls onReject when reject button clicked', async () => {
      const mockReject = vi.fn().mockResolvedValue(undefined);
      render(<ApprovalPanel {...defaultProps} onReject={mockReject} />);

      const rejectButton = screen.getByRole('button', { name: /Reject Deploy to production/i });
      fireEvent.click(rejectButton);

      await waitFor(() => {
        expect(mockReject).toHaveBeenCalledWith('req-1', undefined);
      });
    });
  });

  describe('Refresh', () => {
    it('renders refresh button when onRefresh provided', () => {
      const mockRefresh = vi.fn();
      render(<ApprovalPanel {...defaultProps} onRefresh={mockRefresh} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('calls onRefresh when refresh button clicked', () => {
      const mockRefresh = vi.fn();
      render(<ApprovalPanel {...defaultProps} onRefresh={mockRefresh} />);

      const refreshButton = screen.getByRole('button', { name: /refresh/i });
      fireEvent.click(refreshButton);

      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Display', () => {
    it('displays error message', () => {
      render(<ApprovalPanel {...defaultProps} error="Failed to load approvals" />);

      expect(screen.getByText('Failed to load approvals')).toBeInTheDocument();
    });
  });

  describe('Status Display for Non-Pending', () => {
    it('shows approved badge for approved requests', () => {
      render(<ApprovalPanel {...defaultProps} showPendingOnly={false} />);

      expect(screen.getByText('Approved')).toBeInTheDocument();
    });

    it('shows reviewed by info', () => {
      render(<ApprovalPanel {...defaultProps} showPendingOnly={false} />);

      expect(screen.getByText(/Approved by admin@example.com/)).toBeInTheDocument();
    });
  });

  describe('Rejection Display', () => {
    it('shows rejection reason when present', () => {
      const requestsWithRejection: ApprovalRequest[] = [
        {
          ...mockRequests[0],
          status: 'rejected',
          rejectionReason: 'Not ready for production',
          reviewedBy: 'admin@example.com',
          reviewedAt: new Date().toISOString(),
        },
      ];

      render(<ApprovalPanel requests={requestsWithRejection} userEmail="user@example.com" showPendingOnly={false} />);

      expect(screen.getByText('Reason: Not ready for production')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has region role with label', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByRole('region', { name: /Pending Approvals/i })).toBeInTheDocument();
    });

    it('has list role for requests', () => {
      render(<ApprovalPanel {...defaultProps} />);

      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    it('has listitem role for each request', () => {
      render(<ApprovalPanel {...defaultProps} />);

      const items = screen.getAllByRole('listitem');
      expect(items.length).toBe(2); // 2 pending requests
    });
  });

  describe('Variants', () => {
    it('applies dark variant', () => {
      const { container } = render(
        <ApprovalPanel {...defaultProps} variant="dark" />
      );

      expect(container.firstChild).toHaveClass('bg-slate-800/70');
    });

    it('applies compact size', () => {
      const { container } = render(
        <ApprovalPanel {...defaultProps} size="compact" />
      );

      expect(container.firstChild).toHaveClass('max-w-md');
    });

    it('applies full size', () => {
      const { container } = render(
        <ApprovalPanel {...defaultProps} size="full" />
      );

      expect(container.firstChild).toHaveClass('w-full');
    });
  });

  describe('Custom ClassName', () => {
    it('applies custom className', () => {
      const { container } = render(
        <ApprovalPanel {...defaultProps} className="custom-panel" />
      );

      expect(container.firstChild).toHaveClass('custom-panel');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<ApprovalPanel {...defaultProps} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('onUpdate Callback', () => {
    it('calls onUpdate after successful approve', async () => {
      const mockApprove = vi.fn().mockResolvedValue(undefined);
      const mockUpdate = vi.fn();

      render(<ApprovalPanel {...defaultProps} onApprove={mockApprove} onUpdate={mockUpdate} />);

      const approveButton = screen.getByRole('button', { name: /Approve Deploy to production/i });
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledTimes(1);
      });
    });
  });
});
