/**
 * DelegationView Component Tests
 *
 * Tests for the delegation view organism component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DelegationView } from '../../organisms/DelegationView';
import type { AgentDelegation, DelegationFilters, DelegationStatus } from '../../organisms/DelegationView';

describe('DelegationView', () => {
  const mockDelegations: AgentDelegation[] = [
    {
      id: 'del-1',
      task_id: 'task-123456789',
      worker_id: 'worker-1',
      agent_type: 'dev',
      task_type: 'implement-feature',
      status: 'completed',
      ticket_id: 'ticket-abc',
      selected_by: 'orchestrator',
      selection_score: 0.95,
      agent_utilization_at_selection: 30,
      agent_health_at_selection: 'healthy',
      duration_ms: 120000,
      delegated_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    },
    {
      id: 'del-2',
      task_id: 'task-987654321',
      worker_id: 'worker-2',
      agent_type: 'review',
      task_type: 'review-pr',
      status: 'in_progress',
      selected_by: 'manual',
      selection_score: 0.85,
      agent_utilization_at_selection: 50,
      agent_health_at_selection: 'healthy',
      duration_ms: null,
      delegated_at: new Date().toISOString(),
      completed_at: null,
    },
    {
      id: 'del-3',
      task_id: 'task-555555555',
      worker_id: 'worker-1',
      agent_type: 'security',
      task_type: 'security-scan',
      status: 'failed',
      selected_by: 'orchestrator',
      selection_score: 0.75,
      agent_utilization_at_selection: 70,
      agent_health_at_selection: 'degraded',
      duration_ms: 60000,
      delegated_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    },
  ];

  describe('Rendering', () => {
    it('renders header title', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('Agent Delegations')).toBeInTheDocument();
    });

    it('renders custom header title', () => {
      render(<DelegationView delegations={mockDelegations} headerTitle="Custom Title" />);

      expect(screen.getByText('Custom Title')).toBeInTheDocument();
    });

    it('renders delegation count', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('Showing 3 delegations')).toBeInTheDocument();
    });

    it('renders singular count for one delegation', () => {
      render(<DelegationView delegations={[mockDelegations[0]]} />);

      expect(screen.getByText('Showing 1 delegation')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('displays loading state', () => {
      render(<DelegationView delegations={[]} loading={true} />);

      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText('Loading delegations...')).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('displays empty state when no delegations', () => {
      render(<DelegationView delegations={[]} />);

      expect(screen.getByText('No Delegations Found')).toBeInTheDocument();
      expect(screen.getByText(/Delegations will appear here/)).toBeInTheDocument();
    });

    it('displays filter hint when filters are active', () => {
      const filters: DelegationFilters = {
        agentType: 'dev',
        status: '',
        workerId: '',
      };
      render(<DelegationView delegations={[]} filters={filters} />);

      expect(screen.getByText('No Delegations Found')).toBeInTheDocument();
      expect(screen.getByText(/Try adjusting your filters/)).toBeInTheDocument();
    });
  });

  describe('Delegation Cards', () => {
    it('renders delegation cards', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('implement-feature')).toBeInTheDocument();
      expect(screen.getByText('review-pr')).toBeInTheDocument();
      expect(screen.getByText('security-scan')).toBeInTheDocument();
    });

    it('displays worker ID', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getAllByText('worker-1').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('worker-2')).toBeInTheDocument();
    });

    it('displays agent type', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('dev')).toBeInTheDocument();
      expect(screen.getByText('review')).toBeInTheDocument();
      expect(screen.getByText('security')).toBeInTheDocument();
    });

    it('displays status badges', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('COMPLETED')).toBeInTheDocument();
      expect(screen.getByText('IN PROGRESS')).toBeInTheDocument();
      expect(screen.getByText('FAILED')).toBeInTheDocument();
    });

    it('displays ticket ID when present', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('ticket-abc')).toBeInTheDocument();
    });

    it('displays selection score', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('0.95')).toBeInTheDocument();
    });

    it('displays utilization', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByText('30%')).toBeInTheDocument();
    });
  });

  describe('Filter Panel', () => {
    it('shows filter button when showFilters is true', () => {
      render(<DelegationView delegations={mockDelegations} showFilters={true} />);

      expect(screen.getByRole('button', { name: /filters/i })).toBeInTheDocument();
    });

    it('hides filter button when showFilters is false', () => {
      render(<DelegationView delegations={mockDelegations} showFilters={false} />);

      expect(screen.queryByRole('button', { name: /filters/i })).not.toBeInTheDocument();
    });

    it('toggles filter panel on button click', () => {
      render(<DelegationView delegations={mockDelegations} showFilters={true} />);

      fireEvent.click(screen.getByRole('button', { name: /filters/i }));

      expect(screen.getByLabelText('Agent Type')).toBeInTheDocument();
      expect(screen.getByLabelText('Status')).toBeInTheDocument();
      expect(screen.getByLabelText('Worker ID')).toBeInTheDocument();
    });

    it('shows filter panel by default when defaultFiltersOpen is true', () => {
      render(<DelegationView delegations={mockDelegations} showFilters={true} defaultFiltersOpen={true} />);

      expect(screen.getByLabelText('Agent Type')).toBeInTheDocument();
    });

    it('shows Active badge when filters are set', () => {
      const filters: DelegationFilters = {
        agentType: 'dev',
        status: '',
        workerId: '',
      };
      render(<DelegationView delegations={mockDelegations} filters={filters} showFilters={true} />);

      expect(screen.getByText('Active')).toBeInTheDocument();
    });
  });

  describe('Filter Changes', () => {
    it('calls onFiltersChange when agent type filter changes', () => {
      const onFiltersChange = vi.fn();
      render(
        <DelegationView
          delegations={mockDelegations}
          showFilters={true}
          defaultFiltersOpen={true}
          onFiltersChange={onFiltersChange}
        />
      );

      const agentTypeSelect = screen.getByLabelText('Agent Type');
      fireEvent.change(agentTypeSelect, { target: { value: 'dev' } });

      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({ agentType: 'dev' })
      );
    });

    it('calls onFiltersChange when status filter changes', () => {
      const onFiltersChange = vi.fn();
      render(
        <DelegationView
          delegations={mockDelegations}
          showFilters={true}
          defaultFiltersOpen={true}
          onFiltersChange={onFiltersChange}
        />
      );

      const statusSelect = screen.getByLabelText('Status');
      fireEvent.change(statusSelect, { target: { value: 'completed' } });

      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'completed' })
      );
    });

    it('calls onFiltersChange when worker ID filter changes', () => {
      const onFiltersChange = vi.fn();
      render(
        <DelegationView
          delegations={mockDelegations}
          showFilters={true}
          defaultFiltersOpen={true}
          onFiltersChange={onFiltersChange}
        />
      );

      const workerInput = screen.getByLabelText('Worker ID');
      fireEvent.change(workerInput, { target: { value: 'worker-1' } });

      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({ workerId: 'worker-1' })
      );
    });
  });

  describe('Refresh Action', () => {
    it('shows refresh button when onRefresh is provided', () => {
      const onRefresh = vi.fn();
      render(<DelegationView delegations={mockDelegations} onRefresh={onRefresh} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('calls onRefresh when refresh button clicked', () => {
      const onRefresh = vi.fn();
      render(<DelegationView delegations={mockDelegations} onRefresh={onRefresh} />);

      fireEvent.click(screen.getByRole('button', { name: /refresh/i }));

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe('Delegation Click', () => {
    it('calls onDelegationClick when delegation card clicked', () => {
      const onDelegationClick = vi.fn();
      render(
        <DelegationView
          delegations={mockDelegations}
          onDelegationClick={onDelegationClick}
        />
      );

      fireEvent.click(screen.getByText('implement-feature'));

      expect(onDelegationClick).toHaveBeenCalledWith(mockDelegations[0]);
    });

    it('makes cards keyboard navigable when onDelegationClick provided', () => {
      const onDelegationClick = vi.fn();
      render(
        <DelegationView
          delegations={mockDelegations}
          onDelegationClick={onDelegationClick}
        />
      );

      const card = screen.getByRole('listitem', { name: /implement-feature/i });
      fireEvent.keyDown(card, { key: 'Enter' });

      expect(onDelegationClick).toHaveBeenCalledWith(mockDelegations[0]);
    });
  });

  describe('Status Variations', () => {
    const statuses: DelegationStatus[] = [
      'delegated',
      'accepted',
      'in_progress',
      'completed',
      'failed',
      'timeout',
      'cancelled',
    ];

    statuses.forEach((status) => {
      it(`displays ${status} status correctly`, () => {
        const delegation: AgentDelegation = {
          ...mockDelegations[0],
          id: `del-${status}`,
          status,
        };
        render(<DelegationView delegations={[delegation]} />);

        expect(screen.getByText(status.replace('_', ' ').toUpperCase())).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('has list role on delegation container', () => {
      render(<DelegationView delegations={mockDelegations} />);

      expect(screen.getByRole('list', { name: /delegation list/i })).toBeInTheDocument();
    });

    it('has listitem role on delegation cards', () => {
      render(<DelegationView delegations={mockDelegations} />);

      const items = screen.getAllByRole('listitem');
      expect(items.length).toBe(3);
    });

    it('has aria-expanded on filter toggle button', () => {
      render(<DelegationView delegations={mockDelegations} showFilters={true} />);

      const filterButton = screen.getByRole('button', { name: /filters/i });
      expect(filterButton).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(filterButton);

      expect(filterButton).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Variants', () => {
    it('applies elevated card variant', () => {
      const { container } = render(
        <DelegationView delegations={mockDelegations} cardVariant="elevated" />
      );

      const card = container.querySelector('[role="listitem"]');
      expect(card).toHaveClass('shadow-sm');
    });

    it('applies elevated filter variant', () => {
      const { container } = render(
        <DelegationView
          delegations={mockDelegations}
          showFilters={true}
          defaultFiltersOpen={true}
          filterVariant="elevated"
        />
      );

      const filterPanel = container.querySelector('#filter-panel');
      expect(filterPanel).toHaveClass('shadow-sm');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<DelegationView delegations={mockDelegations} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
