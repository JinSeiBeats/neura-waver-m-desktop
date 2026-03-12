/**
 * TaskPipelineView Component Tests
 *
 * Tests for the task pipeline view organism component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskPipelineView } from '../../organisms/TaskPipelineView';
import type { PipelineTask, PipelineQueueStats } from '../../organisms/TaskPipelineView';

describe('TaskPipelineView', () => {
  const mockTasks: PipelineTask[] = [
    {
      id: 'task-1',
      title: 'Build frontend',
      description: 'Build the React frontend application',
      status: 'queued',
      priority: 'high',
      createdAt: new Date().toISOString(),
      estimatedMinutes: 10,
    },
    {
      id: 'task-2',
      title: 'Run tests',
      status: 'dispatched',
      priority: 'medium',
      workerId: 'worker-1',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      title: 'Deploy to staging',
      status: 'running',
      priority: 'critical',
      workerId: 'worker-2',
      agentType: 'dev',
      createdAt: new Date().toISOString(),
      progress: 65,
    },
    {
      id: 'task-4',
      title: 'Notify team',
      status: 'completed',
      priority: 'low',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      actualMinutes: 2,
    },
    {
      id: 'task-5',
      title: 'Lint code',
      status: 'failed',
      priority: 'medium',
      createdAt: new Date().toISOString(),
      errorMessage: 'ESLint found 5 errors',
    },
  ];

  const mockStats: PipelineQueueStats = {
    total: 25,
    active: 5,
    queued: 8,
    completed: 10,
    failed: 2,
    avgCompletionTime: 12,
  };

  describe('Rendering', () => {
    it('renders with default title', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Task Pipeline')).toBeInTheDocument();
    });

    it('renders with custom title', () => {
      render(<TaskPipelineView tasks={mockTasks} title="Custom Pipeline" />);

      expect(screen.getByText('Custom Pipeline')).toBeInTheDocument();
    });

    it('renders subtitle', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Real-time view of task progression through the system')).toBeInTheDocument();
    });

    it('renders custom subtitle', () => {
      render(<TaskPipelineView tasks={mockTasks} subtitle="Custom description" />);

      expect(screen.getByText('Custom description')).toBeInTheDocument();
    });
  });

  describe('Column Display', () => {
    it('renders all 5 pipeline columns', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Queued')).toBeInTheDocument();
      expect(screen.getByText('Dispatched')).toBeInTheDocument();
      expect(screen.getByText('Running')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
      expect(screen.getByText('Failed')).toBeInTheDocument();
    });

    it('displays tasks in correct columns', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      // Each task title should be present
      expect(screen.getByText('Build frontend')).toBeInTheDocument();
      expect(screen.getByText('Run tests')).toBeInTheDocument();
      expect(screen.getByText('Deploy to staging')).toBeInTheDocument();
      expect(screen.getByText('Notify team')).toBeInTheDocument();
      expect(screen.getByText('Lint code')).toBeInTheDocument();
    });

    it('displays column task counts', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      // Should have badges with counts (1 task per column in our mock)
      const badges = screen.getAllByText('1');
      expect(badges.length).toBe(5); // One "1" badge per column
    });
  });

  describe('Task Cards', () => {
    it('displays task title', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Build frontend')).toBeInTheDocument();
    });

    it('displays task description', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Build the React frontend application')).toBeInTheDocument();
    });

    it('displays priority badges', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Critical')).toBeInTheDocument();
      expect(screen.getByText('High')).toBeInTheDocument();
      expect(screen.getAllByText('Medium').length).toBeGreaterThan(0);
      expect(screen.getByText('Low')).toBeInTheDocument();
    });

    it('displays worker ID when assigned', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('worker-1')).toBeInTheDocument();
      expect(screen.getByText('worker-2')).toBeInTheDocument();
    });

    it('displays agent type badge', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('dev')).toBeInTheDocument();
    });

    it('displays progress bar for running tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('Progress')).toBeInTheDocument();
      expect(screen.getByText('65%')).toBeInTheDocument();
    });

    it('displays error message for failed tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('ESLint found 5 errors')).toBeInTheDocument();
    });

    it('displays estimated time', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('10m est.')).toBeInTheDocument();
    });

    it('displays actual time for completed tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByText('2m actual')).toBeInTheDocument();
    });
  });

  describe('Task Click Handler', () => {
    it('calls onTaskClick when task clicked', () => {
      const onTaskClick = vi.fn();
      render(<TaskPipelineView tasks={mockTasks} onTaskClick={onTaskClick} />);

      fireEvent.click(screen.getByText('Build frontend'));

      expect(onTaskClick).toHaveBeenCalledWith(mockTasks[0]);
    });
  });

  describe('Stats Display', () => {
    it('displays total tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} stats={mockStats} />);

      expect(screen.getByText('Total:')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
    });

    it('displays active tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} stats={mockStats} />);

      expect(screen.getByText('Active:')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });

  describe('SSE Connection Status', () => {
    it('displays live indicator when connected', () => {
      render(<TaskPipelineView tasks={mockTasks} sseConnected={true} />);

      expect(screen.getByText('Live')).toBeInTheDocument();
    });

    it('does not display live indicator when disconnected', () => {
      render(<TaskPipelineView tasks={mockTasks} sseConnected={false} />);

      expect(screen.queryByText('Live')).not.toBeInTheDocument();
    });
  });

  describe('Refresh Action', () => {
    it('renders refresh button when onRefresh provided', () => {
      const onRefresh = vi.fn();
      render(<TaskPipelineView tasks={mockTasks} onRefresh={onRefresh} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('calls onRefresh when refresh clicked', () => {
      const onRefresh = vi.fn();
      render(<TaskPipelineView tasks={mockTasks} onRefresh={onRefresh} />);

      fireEvent.click(screen.getByRole('button', { name: /refresh/i }));

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('disables refresh button when loading', () => {
      const onRefresh = vi.fn();
      render(<TaskPipelineView tasks={mockTasks} onRefresh={onRefresh} loading={true} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeDisabled();
    });
  });

  describe('Loading State', () => {
    it('displays loading state when loading and no tasks', () => {
      render(<TaskPipelineView tasks={[]} loading={true} />);

      expect(screen.getByText('Loading task pipeline...')).toBeInTheDocument();
    });

    it('displays tasks when loading with existing tasks', () => {
      render(<TaskPipelineView tasks={mockTasks} loading={true} />);

      expect(screen.getByText('Build frontend')).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('displays error message', () => {
      render(<TaskPipelineView tasks={[]} error="Failed to load tasks" />);

      expect(screen.getByText('Failed to load tasks')).toBeInTheDocument();
    });

    it('displays retry button on error', () => {
      const onRefresh = vi.fn();
      render(<TaskPipelineView tasks={[]} error="Failed to load tasks" onRefresh={onRefresh} />);

      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('calls onRefresh when retry clicked', () => {
      const onRefresh = vi.fn();
      render(<TaskPipelineView tasks={[]} error="Failed to load tasks" onRefresh={onRefresh} />);

      fireEvent.click(screen.getByRole('button', { name: /retry/i }));

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe('Empty State', () => {
    it('displays empty state when no tasks', () => {
      render(<TaskPipelineView tasks={[]} />);

      expect(screen.getByText('No tasks in the pipeline')).toBeInTheDocument();
      expect(screen.getByText('Tasks will appear here as they are queued and processed')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has region role for each column', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      const regions = screen.getAllByRole('region');
      expect(regions.length).toBe(5);
    });

    it('has aria-label on columns with task count', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      expect(screen.getByRole('region', { name: 'Queued column with 1 tasks' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Running column with 1 tasks' })).toBeInTheDocument();
    });

    it('has article role on task cards', () => {
      render(<TaskPipelineView tasks={mockTasks} />);

      const articles = screen.getAllByRole('article');
      expect(articles.length).toBe(5); // One per task
    });
  });

  describe('Variants', () => {
    it('applies dark variant styling', () => {
      const { container } = render(
        <TaskPipelineView tasks={mockTasks} variant="dark" />
      );

      expect(container.firstChild).toHaveClass('bg-slate-900');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<TaskPipelineView tasks={mockTasks} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
