/**
 * AgentHealthGrid Component Tests
 *
 * Comprehensive tests for the AgentHealthGrid organism component
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AgentHealthGrid } from '../../organisms/AgentHealthGrid';
import type { AgentHealth } from '../../organisms/types';

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

describe('AgentHealthGrid', () => {
  const mockAgents: AgentHealth[] = [
    {
      agent_name: 'dev',
      status: 'active',
      current_load: 45,
      tasks_completed: 120,
      last_heartbeat: new Date(Date.now() - 30000).toISOString(), // 30s ago
    },
    {
      agent_name: 'security',
      status: 'idle',
      current_load: 10,
      tasks_completed: 45,
      last_heartbeat: new Date(Date.now() - 120000).toISOString(), // 2m ago
    },
    {
      agent_name: 'browser',
      status: 'unavailable',
      current_load: 0,
      tasks_completed: 78,
      last_heartbeat: null,
    },
  ];

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders agent cards for all provided agents', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByText(/dev/i)).toBeInTheDocument();
      expect(screen.getByText(/security/i)).toBeInTheDocument();
      expect(screen.getByText(/browser/i)).toBeInTheDocument();
    });

    it('renders the header with title', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByText('Agent Health Monitor')).toBeInTheDocument();
      expect(screen.getByText('Real-time status of all autonomous agents')).toBeInTheDocument();
    });

    it('shows live indicator', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByText('Live')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('displays loading spinner when loading is true', () => {
      render(<AgentHealthGrid loading={true} />);

      expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByText('Loading agent health...')).toBeInTheDocument();
    });

    it('shows loading state initially when no agents provided', () => {
      render(<AgentHealthGrid />);

      expect(screen.getByText('Loading agent health...')).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('displays error message when error is provided', () => {
      const errorMessage = 'Failed to fetch agent data';
      render(<AgentHealthGrid error={errorMessage} loading={false} agents={[]} />);

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('displays empty state when no agents', () => {
      render(<AgentHealthGrid agents={[]} />);

      expect(screen.getByText('No agents available')).toBeInTheDocument();
    });
  });

  describe('Status Display', () => {
    it('shows active status for active agents', () => {
      render(<AgentHealthGrid agents={[mockAgents[0]]} />);

      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('shows idle status for idle agents', () => {
      render(<AgentHealthGrid agents={[mockAgents[1]]} />);

      expect(screen.getByText('Idle')).toBeInTheDocument();
    });

    it('shows unavailable status for unavailable agents', () => {
      render(<AgentHealthGrid agents={[mockAgents[2]]} />);

      expect(screen.getByText('Unavailable')).toBeInTheDocument();
    });
  });

  describe('Load Display', () => {
    it('displays load percentage correctly', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByText('45%')).toBeInTheDocument();
      expect(screen.getByText('10%')).toBeInTheDocument();
      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('renders progress bars with correct aria attributes', () => {
      render(<AgentHealthGrid agents={[mockAgents[0]]} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '45');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });
  });

  describe('Task Counts', () => {
    it('displays task completion counts', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByText('Tasks: 120')).toBeInTheDocument();
      expect(screen.getByText('Tasks: 45')).toBeInTheDocument();
      expect(screen.getByText('Tasks: 78')).toBeInTheDocument();
    });
  });

  describe('Heartbeat Display', () => {
    it('displays "Never" for null heartbeat', () => {
      render(<AgentHealthGrid agents={[mockAgents[2]]} />);

      expect(screen.getByText('Never')).toBeInTheDocument();
    });

    it('displays relative time for recent heartbeat', () => {
      render(<AgentHealthGrid agents={[mockAgents[0]]} />);

      // ~30 seconds ago (allowing for test execution timing variance)
      expect(screen.getByText(/^\d+s ago$/)).toBeInTheDocument();
    });

    it('displays minutes for older heartbeat', () => {
      render(<AgentHealthGrid agents={[mockAgents[1]]} />);

      // 2 minutes ago
      expect(screen.getByText('2m ago')).toBeInTheDocument();
    });
  });

  describe('Dark Mode', () => {
    it('applies dark mode styling when enabled', () => {
      render(<AgentHealthGrid agents={mockAgents} darkMode={true} />);

      const header = screen.getByText('Agent Health Monitor');
      expect(header).toHaveClass('text-white');
    });

    it('applies light mode styling when disabled', () => {
      render(<AgentHealthGrid agents={mockAgents} darkMode={false} />);

      const header = screen.getByText('Agent Health Monitor');
      expect(header).toHaveClass('text-gray-900');
    });
  });

  describe('Accessibility', () => {
    it('has correct role="list" on grid container', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByRole('list', { name: 'Agent health cards' })).toBeInTheDocument();
    });

    it('has correct role="listitem" on each card', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(3);
    });

    it('has aria-label on each card', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      expect(screen.getByLabelText('dev agent: Active')).toBeInTheDocument();
      expect(screen.getByLabelText('security agent: Idle')).toBeInTheDocument();
      expect(screen.getByLabelText('browser agent: Unavailable')).toBeInTheDocument();
    });

    it('has aria-busy on loading state', () => {
      render(<AgentHealthGrid loading={true} />);

      expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('Custom ClassName', () => {
    it('applies custom className to container', () => {
      const { container } = render(
        <AgentHealthGrid agents={mockAgents} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Auto-Fetch', () => {
    // Helper to flush promises
    const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

    it('calls onFetchAgents when provided', async () => {
      vi.useRealTimers();
      const mockFetch = vi.fn().mockResolvedValue(mockAgents);

      render(<AgentHealthGrid onFetchAgents={mockFetch} />);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    it('updates agents after fetch', async () => {
      vi.useRealTimers();
      const mockFetch = vi.fn().mockResolvedValue(mockAgents);

      render(<AgentHealthGrid onFetchAgents={mockFetch} />);

      await waitFor(() => {
        expect(screen.getByText(/dev/i)).toBeInTheDocument();
      });
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    it('handles fetch errors gracefully', async () => {
      vi.useRealTimers();
      const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'));

      render(<AgentHealthGrid onFetchAgents={mockFetch} />);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText('Failed to fetch agent health')).toBeInTheDocument();
      });
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    it('refreshes at specified interval', async () => {
      vi.useRealTimers();
      const mockFetch = vi.fn().mockResolvedValue(mockAgents);

      render(<AgentHealthGrid onFetchAgents={mockFetch} refreshInterval={100} />);

      // Initial fetch
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      // Wait for interval refresh (100ms)
      await waitFor(() => {
        expect(mockFetch.mock.calls.length).toBeGreaterThanOrEqual(2);
      }, { timeout: 300 });
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });
  });

  describe('Agent Icons', () => {
    it('renders correct icons for each agent type', () => {
      render(<AgentHealthGrid agents={mockAgents} />);

      // SVG icons are rendered with aria-hidden
      const cards = screen.getAllByRole('listitem');
      expect(cards).toHaveLength(3);

      // Each card should have an icon
      cards.forEach((card) => {
        const svg = card.querySelector('svg');
        expect(svg).toBeInTheDocument();
      });
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<AgentHealthGrid agents={mockAgents} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe('Helper Functions', () => {
  describe('formatLastHeartbeat', () => {
    it('returns "Never" for null', () => {
      // Test through component behavior
      const agent: AgentHealth = {
        agent_name: 'test',
        status: 'active',
        current_load: 0,
        tasks_completed: 0,
        last_heartbeat: null,
      };

      render(<AgentHealthGrid agents={[agent]} />);
      expect(screen.getByText('Never')).toBeInTheDocument();
    });
  });

  describe('getLoadColor', () => {
    it('uses green for low load (<50)', () => {
      const agent: AgentHealth = {
        agent_name: 'dev',
        status: 'active',
        current_load: 30,
        tasks_completed: 0,
        last_heartbeat: null,
      };

      render(<AgentHealthGrid agents={[agent]} />);

      const progressBar = screen.getByRole('progressbar');
      const fill = progressBar.firstChild as HTMLElement;
      expect(fill).toHaveClass('bg-green-500');
    });

    it('uses yellow for medium load (50-79)', () => {
      const agent: AgentHealth = {
        agent_name: 'dev',
        status: 'active',
        current_load: 65,
        tasks_completed: 0,
        last_heartbeat: null,
      };

      render(<AgentHealthGrid agents={[agent]} />);

      const progressBar = screen.getByRole('progressbar');
      const fill = progressBar.firstChild as HTMLElement;
      expect(fill).toHaveClass('bg-yellow-500');
    });

    it('uses red for high load (>=80)', () => {
      const agent: AgentHealth = {
        agent_name: 'dev',
        status: 'active',
        current_load: 95,
        tasks_completed: 0,
        last_heartbeat: null,
      };

      render(<AgentHealthGrid agents={[agent]} />);

      const progressBar = screen.getByRole('progressbar');
      const fill = progressBar.firstChild as HTMLElement;
      expect(fill).toHaveClass('bg-red-500');
    });
  });
});
