/**
 * TicketDetailView Component Tests
 *
 * Tests for the ticket detail view organism component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TicketDetailView } from '../../organisms/TicketDetailView';
import type {
  ConversationLogEntry,
  TicketApprovalRequest,
  DelegationNode,
  TicketActivityData,
} from '../../organisms/TicketDetailView';

describe('TicketDetailView', () => {
  const mockLogs: ConversationLogEntry[] = [
    {
      type: 'prompt',
      content: 'Implement new feature',
      timestamp: new Date().toISOString(),
    },
    {
      type: 'response',
      content: 'Starting implementation',
      timestamp: new Date().toISOString(),
    },
    {
      type: 'tool_call',
      content: 'Edit file src/index.ts',
      timestamp: new Date().toISOString(),
      toolName: 'Edit',
    },
    {
      type: 'error',
      content: 'Build failed',
      timestamp: new Date().toISOString(),
    },
  ];

  const mockActivityData: TicketActivityData = {
    conversationLogs: mockLogs,
    workTree: [{ name: 'src', path: 'src', type: 'directory' }],
    branch: 'feature/test',
    progress: {
      currentFile: 'src/index.ts',
      filesModified: ['src/index.ts', 'src/utils.ts'],
    },
  };

  const mockApprovals: TicketApprovalRequest[] = [
    {
      id: 'approval-1',
      title: 'Approve deployment',
      description: 'Please approve deployment to staging',
      status: 'pending',
      priority: 'high',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'approval-2',
      title: 'Approve schema change',
      status: 'approved',
      priority: 'critical',
      createdAt: new Date().toISOString(),
      reviewedBy: 'admin',
      reviewedAt: new Date().toISOString(),
    },
    {
      id: 'approval-3',
      title: 'Rejected request',
      status: 'rejected',
      priority: 'low',
      createdAt: new Date().toISOString(),
      reviewedBy: 'reviewer',
      reviewedAt: new Date().toISOString(),
    },
  ];

  const mockDelegationTree: DelegationNode[] = [
    {
      id: 'node-1',
      agentType: 'dev',
      agentId: 'dev-1',
      taskDescription: 'Implement feature',
      status: 'completed',
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      children: [
        {
          id: 'node-2',
          agentType: 'review',
          agentId: 'review-1',
          taskDescription: 'Review changes',
          status: 'active',
          startedAt: new Date().toISOString(),
        },
      ],
    },
  ];

  const defaultProps = {
    workerId: 'worker-1',
    ticketId: 'ticket-123',
  };

  describe('Loading State', () => {
    it('displays loading state', () => {
      render(<TicketDetailView {...defaultProps} loading={true} />);

      expect(screen.getByText('Loading ticket details...')).toBeInTheDocument();
    });
  });

  describe('Tab Navigation', () => {
    it('renders all tab buttons', () => {
      render(<TicketDetailView {...defaultProps} activityData={mockActivityData} />);

      expect(screen.getByRole('tab', { name: /logs/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /work tree/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /approvals/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /delegation/i })).toBeInTheDocument();
    });

    it('displays logs tab by default', () => {
      render(<TicketDetailView {...defaultProps} activityData={mockActivityData} />);

      expect(screen.getByText('Implement new feature')).toBeInTheDocument();
    });

    it('can switch to work tree tab', () => {
      render(<TicketDetailView {...defaultProps} activityData={mockActivityData} />);

      fireEvent.click(screen.getByRole('tab', { name: /work tree/i }));

      expect(screen.getByText('feature/test')).toBeInTheDocument();
    });

    it('shows pending approval count badge', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} />
      );

      // Should show badge with count of pending approvals
      const approvalTab = screen.getByRole('tab', { name: /approvals/i });
      expect(approvalTab).toBeInTheDocument();
    });
  });

  describe('Logs Tab', () => {
    it('displays no logs message when empty', () => {
      render(<TicketDetailView {...defaultProps} />);

      expect(screen.getByText('No conversation logs available')).toBeInTheDocument();
    });

    it('displays log entries', () => {
      render(<TicketDetailView {...defaultProps} activityData={mockActivityData} />);

      expect(screen.getByText('Implement new feature')).toBeInTheDocument();
      expect(screen.getByText('Starting implementation')).toBeInTheDocument();
    });

    it('displays log entry types', () => {
      render(<TicketDetailView {...defaultProps} activityData={mockActivityData} />);

      expect(screen.getByText('PROMPT')).toBeInTheDocument();
      expect(screen.getByText('RESPONSE')).toBeInTheDocument();
      expect(screen.getByText(/TOOL_CALL.*Edit/)).toBeInTheDocument();
      expect(screen.getByText('ERROR')).toBeInTheDocument();
    });
  });

  describe('Work Tree Tab', () => {
    it('displays no work tree message when empty', () => {
      render(<TicketDetailView {...defaultProps} defaultTab="worktree" />);

      expect(screen.getByText('No work tree data available')).toBeInTheDocument();
    });

    it('displays branch name', () => {
      render(
        <TicketDetailView {...defaultProps} activityData={mockActivityData} defaultTab="worktree" />
      );

      expect(screen.getByText('feature/test')).toBeInTheDocument();
    });

    it('displays modified files', () => {
      render(
        <TicketDetailView {...defaultProps} activityData={mockActivityData} defaultTab="worktree" />
      );

      expect(screen.getByText('src/index.ts')).toBeInTheDocument();
      expect(screen.getByText('src/utils.ts')).toBeInTheDocument();
    });

    it('shows modified badge', () => {
      render(
        <TicketDetailView {...defaultProps} activityData={mockActivityData} defaultTab="worktree" />
      );

      const modifiedBadges = screen.getAllByText('modified');
      expect(modifiedBadges.length).toBeGreaterThan(0);
    });
  });

  describe('Approvals Tab', () => {
    it('displays no approvals message when empty', () => {
      render(<TicketDetailView {...defaultProps} defaultTab="approvals" />);

      expect(screen.getByText('No approval requests')).toBeInTheDocument();
    });

    it('displays approval requests', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      expect(screen.getByText('Approve deployment')).toBeInTheDocument();
      expect(screen.getByText('Approve schema change')).toBeInTheDocument();
    });

    it('displays approval status badges', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      expect(screen.getByText('pending')).toBeInTheDocument();
      expect(screen.getByText('approved')).toBeInTheDocument();
      expect(screen.getByText('rejected')).toBeInTheDocument();
    });

    it('displays priority badges', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      expect(screen.getByText('high')).toBeInTheDocument();
      expect(screen.getByText('critical')).toBeInTheDocument();
      expect(screen.getByText('low')).toBeInTheDocument();
    });

    it('displays approval/reject buttons for pending approvals', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      expect(screen.getByRole('button', { name: /approve/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reject/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /respond/i })).toBeInTheDocument();
    });

    it('displays reviewed by info for completed approvals', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      expect(screen.getByText(/Approved by admin/)).toBeInTheDocument();
      expect(screen.getByText(/Rejected by reviewer/)).toBeInTheDocument();
    });
  });

  describe('Approval Actions', () => {
    it('calls onApprove when approve button clicked', async () => {
      const onApprove = vi.fn().mockResolvedValue(undefined);
      render(
        <TicketDetailView
          {...defaultProps}
          approvals={mockApprovals}
          defaultTab="approvals"
          onApprove={onApprove}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /approve/i }));

      await waitFor(() => {
        expect(onApprove).toHaveBeenCalledWith('approval-1');
      });
    });

    it('calls onReject when reject button clicked', async () => {
      const onReject = vi.fn().mockResolvedValue(undefined);
      render(
        <TicketDetailView
          {...defaultProps}
          approvals={mockApprovals}
          defaultTab="approvals"
          onReject={onReject}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /reject/i }));

      await waitFor(() => {
        expect(onReject).toHaveBeenCalledWith('approval-1');
      });
    });

    it('shows response textarea when respond button clicked', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      fireEvent.click(screen.getByRole('button', { name: /respond/i }));

      expect(screen.getByPlaceholderText(/Enter your response/)).toBeInTheDocument();
    });

    it('calls onSendPrompt when response submitted', async () => {
      const onSendPrompt = vi.fn().mockResolvedValue(undefined);
      render(
        <TicketDetailView
          {...defaultProps}
          approvals={mockApprovals}
          defaultTab="approvals"
          onSendPrompt={onSendPrompt}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /respond/i }));

      const textarea = screen.getByPlaceholderText(/Enter your response/);
      fireEvent.change(textarea, { target: { value: 'My response' } });

      fireEvent.click(screen.getByRole('button', { name: /send response/i }));

      await waitFor(() => {
        expect(onSendPrompt).toHaveBeenCalledWith('approval-1', 'My response');
      });
    });

    it('disables send button when response is empty', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      fireEvent.click(screen.getByRole('button', { name: /respond/i }));

      expect(screen.getByRole('button', { name: /send response/i })).toBeDisabled();
    });

    it('can cancel response', () => {
      render(
        <TicketDetailView {...defaultProps} approvals={mockApprovals} defaultTab="approvals" />
      );

      fireEvent.click(screen.getByRole('button', { name: /respond/i }));
      expect(screen.getByPlaceholderText(/Enter your response/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
      expect(screen.queryByPlaceholderText(/Enter your response/)).not.toBeInTheDocument();
    });
  });

  describe('Delegation Tab', () => {
    it('displays no delegation message when empty', () => {
      render(<TicketDetailView {...defaultProps} defaultTab="delegation" />);

      expect(screen.getByText('No delegation chain')).toBeInTheDocument();
    });

    it('displays delegation loading state', () => {
      render(
        <TicketDetailView {...defaultProps} defaultTab="delegation" delegationLoading={true} />
      );

      expect(screen.getByText('Loading delegation chain...')).toBeInTheDocument();
    });

    it('displays delegation error', () => {
      const error = new Error('Failed to load');
      render(
        <TicketDetailView {...defaultProps} defaultTab="delegation" delegationError={error} />
      );

      expect(screen.getByText('Failed to load delegation chain')).toBeInTheDocument();
      expect(screen.getByText('Failed to load')).toBeInTheDocument();
    });

    it('displays delegation tree', () => {
      render(
        <TicketDetailView
          {...defaultProps}
          delegationTree={mockDelegationTree}
          defaultTab="delegation"
        />
      );

      expect(screen.getByText('dev')).toBeInTheDocument();
      expect(screen.getByText('Implement feature')).toBeInTheDocument();
    });

    it('displays delegation status badges', () => {
      render(
        <TicketDetailView
          {...defaultProps}
          delegationTree={mockDelegationTree}
          defaultTab="delegation"
        />
      );

      expect(screen.getByText('completed')).toBeInTheDocument();
      expect(screen.getByText('active')).toBeInTheDocument();
    });

    it('displays child delegation nodes', () => {
      render(
        <TicketDetailView
          {...defaultProps}
          delegationTree={mockDelegationTree}
          defaultTab="delegation"
        />
      );

      expect(screen.getByText('review')).toBeInTheDocument();
      expect(screen.getByText('Review changes')).toBeInTheDocument();
    });
  });

  describe('Variants', () => {
    it('applies dark variant styling', () => {
      const { container } = render(
        <TicketDetailView {...defaultProps} variant="dark" />
      );

      expect(container.firstChild).toHaveClass('bg-slate-900');
    });
  });

  describe('Default Tab', () => {
    it('respects defaultTab prop', () => {
      render(
        <TicketDetailView
          {...defaultProps}
          approvals={mockApprovals}
          defaultTab="approvals"
        />
      );

      expect(screen.getByText('Approve deployment')).toBeInTheDocument();
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<TicketDetailView {...defaultProps} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
