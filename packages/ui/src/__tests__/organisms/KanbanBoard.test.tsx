/**
 * KanbanBoard Component Tests
 *
 * Tests for the full-featured Kanban board with drag-and-drop,
 * filtering, WIP limits, and real-time updates.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  KanbanBoard,
  KanbanTask,
  KanbanTaskStatus,
  KanbanTaskPriority,
  KanbanMetrics,
} from '../../organisms/KanbanBoard';

describe('KanbanBoard', () => {
  const createTask = (overrides: Partial<KanbanTask> = {}): KanbanTask => ({
    id: 'task-1',
    title: 'Test Task',
    status: 'todo',
    priority: 'medium',
    createdAt: new Date().toISOString(),
    ...overrides,
  });

  const defaultTasks: KanbanTask[] = [
    createTask({ id: 'task-1', title: 'Task in Backlog', status: 'backlog' }),
    createTask({ id: 'task-2', title: 'Task in Todo', status: 'todo' }),
    createTask({ id: 'task-3', title: 'Task in Progress', status: 'in_progress' }),
    createTask({ id: 'task-4', title: 'Task Done', status: 'done' }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders all 8 status columns', () => {
      render(<KanbanBoard tasks={[]} />);

      expect(screen.getByText('Backlog')).toBeInTheDocument();
      expect(screen.getByText('Todo')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Blocked')).toBeInTheDocument();
      expect(screen.getByText('Testing')).toBeInTheDocument();
      expect(screen.getByText('Review')).toBeInTheDocument();
      expect(screen.getByText('Deployed')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    it('renders tasks in correct columns', () => {
      render(<KanbanBoard tasks={defaultTasks} />);

      expect(screen.getByText('Task in Backlog')).toBeInTheDocument();
      expect(screen.getByText('Task in Todo')).toBeInTheDocument();
      expect(screen.getByText('Task in Progress')).toBeInTheDocument();
      expect(screen.getByText('Task Done')).toBeInTheDocument();
    });

    it('renders empty state when no tasks', () => {
      render(<KanbanBoard tasks={[]} />);
      expect(screen.getByText('No tasks found')).toBeInTheDocument();
    });

    it('renders task count', () => {
      render(<KanbanBoard tasks={defaultTasks} />);
      expect(screen.getByText(/4/)).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('renders search input when showSearch is true', () => {
      render(<KanbanBoard tasks={defaultTasks} showSearch={true} />);
      expect(screen.getByPlaceholderText('Search tasks...')).toBeInTheDocument();
    });

    it('hides search input when showSearch is false', () => {
      render(<KanbanBoard tasks={defaultTasks} showSearch={false} />);
      expect(screen.queryByPlaceholderText('Search tasks...')).not.toBeInTheDocument();
    });

    it('filters tasks by search query', async () => {
      render(<KanbanBoard tasks={defaultTasks} showSearch={true} />);

      const searchInput = screen.getByPlaceholderText('Search tasks...');
      fireEvent.change(searchInput, { target: { value: 'Backlog' } });

      await waitFor(() => {
        expect(screen.getByText('Task in Backlog')).toBeInTheDocument();
        expect(screen.queryByText('Task in Todo')).not.toBeInTheDocument();
      });
    });

    it('searches in task descriptions', async () => {
      const tasksWithDescription = [
        createTask({
          id: 'task-1',
          title: 'Simple Task',
          description: 'This task handles authentication',
          status: 'todo',
        }),
        createTask({ id: 'task-2', title: 'Other Task', status: 'todo' }),
      ];

      render(<KanbanBoard tasks={tasksWithDescription} showSearch={true} />);

      const searchInput = screen.getByPlaceholderText('Search tasks...');
      fireEvent.change(searchInput, { target: { value: 'authentication' } });

      await waitFor(() => {
        expect(screen.getByText('Simple Task')).toBeInTheDocument();
        expect(screen.queryByText('Other Task')).not.toBeInTheDocument();
      });
    });
  });

  describe('Priority Filtering', () => {
    const priorityTasks = [
      createTask({ id: 'task-1', title: 'Critical Task', priority: 'critical', status: 'todo' }),
      createTask({ id: 'task-2', title: 'High Task', priority: 'high', status: 'todo' }),
      createTask({ id: 'task-3', title: 'Medium Task', priority: 'medium', status: 'todo' }),
      createTask({ id: 'task-4', title: 'Low Task', priority: 'low', status: 'todo' }),
    ];

    it('renders priority filter dropdown', () => {
      render(<KanbanBoard tasks={priorityTasks} showFilters={true} />);
      expect(screen.getByRole('combobox', { name: /filter by priority/i })).toBeInTheDocument();
    });

    it('filters tasks by priority', async () => {
      render(<KanbanBoard tasks={priorityTasks} showFilters={true} />);

      const priorityFilter = screen.getByRole('combobox', { name: /filter by priority/i });
      fireEvent.change(priorityFilter, { target: { value: 'critical' } });

      await waitFor(() => {
        expect(screen.getByText('Critical Task')).toBeInTheDocument();
        expect(screen.queryByText('High Task')).not.toBeInTheDocument();
        expect(screen.queryByText('Medium Task')).not.toBeInTheDocument();
        expect(screen.queryByText('Low Task')).not.toBeInTheDocument();
      });
    });
  });

  describe('Task Interaction', () => {
    it('calls onTaskClick when task is clicked', () => {
      const handleClick = vi.fn();
      render(<KanbanBoard tasks={defaultTasks} onTaskClick={handleClick} />);

      const task = screen.getByText('Task in Todo');
      fireEvent.click(task);

      expect(handleClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'task-2', title: 'Task in Todo' })
      );
    });

    it('calls onTaskCreate when create button is clicked', () => {
      const handleCreate = vi.fn();
      render(<KanbanBoard tasks={defaultTasks} onTaskCreate={handleCreate} />);

      // Find and click the add button in a column
      const addButtons = screen.getAllByRole('button', { name: /add task/i });
      if (addButtons.length > 0) {
        fireEvent.click(addButtons[0]);
        expect(handleCreate).toHaveBeenCalled();
      }
    });
  });

  describe('Task Priority Badges', () => {
    it('renders priority badges with correct labels', () => {
      const tasks = [
        createTask({ id: '1', title: 'Critical Task', priority: 'critical', status: 'todo' }),
        createTask({ id: '2', title: 'High Task', priority: 'high', status: 'todo' }),
        createTask({ id: '3', title: 'Medium Task', priority: 'medium', status: 'todo' }),
        createTask({ id: '4', title: 'Low Task', priority: 'low', status: 'todo' }),
      ];

      render(<KanbanBoard tasks={tasks} />);

      // Priority badges should be rendered (Critical appears in badge AND filter dropdown)
      expect(screen.getAllByText('Critical').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('High').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Medium').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Low').length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('WIP Limits', () => {
    it('shows WIP limit count in column header', () => {
      const wipLimits = {
        columns: { in_progress: 3 },
      };

      render(<KanbanBoard tasks={defaultTasks} wipLimits={wipLimits} />);

      // The in_progress column should show "1/3" (1 task, limit 3)
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('indicates when WIP limit is exceeded', () => {
      const manyTasks = [
        createTask({ id: '1', status: 'in_progress' }),
        createTask({ id: '2', status: 'in_progress' }),
        createTask({ id: '3', status: 'in_progress' }),
        createTask({ id: '4', status: 'in_progress' }),
      ];

      const wipLimits = { columns: { in_progress: 3 } };

      render(<KanbanBoard tasks={manyTasks} wipLimits={wipLimits} />);

      // Should show error badge when over limit
      expect(screen.getByText('4/3')).toBeInTheDocument();
    });
  });

  describe('Refresh Button', () => {
    it('renders refresh button when onRefresh provided', () => {
      const handleRefresh = vi.fn();
      render(<KanbanBoard tasks={defaultTasks} onRefresh={handleRefresh} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('calls onRefresh when clicked', () => {
      const handleRefresh = vi.fn();
      render(<KanbanBoard tasks={defaultTasks} onRefresh={handleRefresh} />);

      fireEvent.click(screen.getByRole('button', { name: /refresh/i }));
      expect(handleRefresh).toHaveBeenCalled();
    });

    it('disables refresh button when loading', () => {
      const handleRefresh = vi.fn();
      render(<KanbanBoard tasks={defaultTasks} onRefresh={handleRefresh} isLoading={true} />);

      expect(screen.getByRole('button', { name: /refresh/i })).toBeDisabled();
    });
  });

  describe('Metrics Panel', () => {
    const metrics: KanbanMetrics = {
      velocity: 5.5,
      throughput: 15,
      cycleTime: 2.3,
      leadTime: 5.0,
      wipCount: 8,
      blockedCount: 2,
    };

    it('renders metrics when showMetrics is true', () => {
      render(<KanbanBoard tasks={defaultTasks} showMetrics={true} metrics={metrics} />);

      expect(screen.getByText('5.5/day')).toBeInTheDocument();
      expect(screen.getByText('15 tasks')).toBeInTheDocument();
      expect(screen.getByText('2.3 days')).toBeInTheDocument();
    });

    it('hides metrics when showMetrics is false', () => {
      render(<KanbanBoard tasks={defaultTasks} showMetrics={false} metrics={metrics} />);

      expect(screen.queryByText('5.5/day')).not.toBeInTheDocument();
    });
  });

  describe('Agent Type Filtering', () => {
    const agentTasks = [
      createTask({ id: '1', title: 'Dev Task', agentType: 'dev', status: 'todo' }),
      createTask({ id: '2', title: 'Review Task', agentType: 'review', status: 'todo' }),
      createTask({ id: '3', title: 'Security Task', agentType: 'security', status: 'todo' }),
    ];

    it('shows agent filter when tasks have agent types', () => {
      render(<KanbanBoard tasks={agentTasks} showFilters={true} />);
      expect(screen.getByRole('combobox', { name: /filter by agent/i })).toBeInTheDocument();
    });

    it('filters tasks by agent type', async () => {
      render(<KanbanBoard tasks={agentTasks} showFilters={true} />);

      const agentFilter = screen.getByRole('combobox', { name: /filter by agent/i });
      fireEvent.change(agentFilter, { target: { value: 'dev' } });

      await waitFor(() => {
        expect(screen.getByText('Dev Task')).toBeInTheDocument();
        expect(screen.queryByText('Review Task')).not.toBeInTheDocument();
        expect(screen.queryByText('Security Task')).not.toBeInTheDocument();
      });
    });
  });

  describe('Subtasks', () => {
    it('renders subtask progress when task has subtasks', () => {
      const taskWithSubtasks = createTask({
        id: 'task-with-subtasks',
        title: 'Parent Task',
        status: 'in_progress',
        subtasks: [
          { id: 'sub-1', title: 'Subtask 1', completed: true },
          { id: 'sub-2', title: 'Subtask 2', completed: false },
          { id: 'sub-3', title: 'Subtask 3', completed: true },
        ],
      });

      render(<KanbanBoard tasks={[taskWithSubtasks]} />);

      expect(screen.getByText('Subtasks')).toBeInTheDocument();
      expect(screen.getByText('2/3')).toBeInTheDocument();
    });
  });

  describe('Task Locking', () => {
    it('renders lock indicator for locked tasks', () => {
      const lockedTask = createTask({
        id: 'locked-task',
        title: 'Locked Task',
        status: 'in_progress',
        lockedBy: 'other-user',
      });

      render(<KanbanBoard tasks={[lockedTask]} currentUserId="current-user" />);

      expect(screen.getByLabelText(/locked by another user/i)).toBeInTheDocument();
    });

    it('shows different indicator when locked by current user', () => {
      const lockedTask = createTask({
        id: 'locked-task',
        title: 'Locked Task',
        status: 'in_progress',
        lockedBy: 'current-user',
      });

      render(<KanbanBoard tasks={[lockedTask]} currentUserId="current-user" />);

      expect(screen.getByLabelText(/locked by you/i)).toBeInTheDocument();
    });
  });

  describe('AI Task Features', () => {
    it('renders AI confidence badge', () => {
      const aiTask = createTask({
        id: 'ai-task',
        title: 'AI Generated Task',
        status: 'todo',
        source: 'claude',
        aiConfidence: 0.85,
      });

      render(<KanbanBoard tasks={[aiTask]} />);

      expect(screen.getByText('85%')).toBeInTheDocument();
    });

    it('renders effort estimate badge', () => {
      const taskWithEffort = createTask({
        id: 'effort-task',
        title: 'Task with Effort',
        status: 'todo',
        effortEstimate: 7,
      });

      render(<KanbanBoard tasks={[taskWithEffort]} />);

      expect(screen.getByText('7/10')).toBeInTheDocument();
    });
  });

  describe('Tags', () => {
    it('renders task tags', () => {
      const taskWithTags = createTask({
        id: 'tagged-task',
        title: 'Tagged Task',
        status: 'todo',
        tags: ['frontend', 'urgent', 'refactor'],
      });

      render(<KanbanBoard tasks={[taskWithTags]} />);

      expect(screen.getByText('frontend')).toBeInTheDocument();
      expect(screen.getByText('urgent')).toBeInTheDocument();
      expect(screen.getByText('refactor')).toBeInTheDocument();
    });

    it('truncates tags when more than 3', () => {
      const taskWithManyTags = createTask({
        id: 'many-tags-task',
        title: 'Many Tags Task',
        status: 'todo',
        tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'],
      });

      render(<KanbanBoard tasks={[taskWithManyTags]} />);

      expect(screen.getByText('tag1')).toBeInTheDocument();
      expect(screen.getByText('tag2')).toBeInTheDocument();
      expect(screen.getByText('tag3')).toBeInTheDocument();
      expect(screen.getByText('+2')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has accessible column labels', () => {
      render(<KanbanBoard tasks={defaultTasks} />);

      expect(screen.getByRole('region', { name: /backlog column/i })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: /todo column/i })).toBeInTheDocument();
    });

    it('has accessible search input', () => {
      render(<KanbanBoard tasks={defaultTasks} showSearch={true} />);
      expect(screen.getByRole('textbox', { name: /search tasks/i })).toBeInTheDocument();
    });

    it('has accessible filter controls', () => {
      render(<KanbanBoard tasks={defaultTasks} showFilters={true} />);
      expect(screen.getByRole('combobox', { name: /filter by priority/i })).toBeInTheDocument();
    });
  });

  describe('Task Sorting', () => {
    it('sorts tasks by priority within columns', () => {
      const unsortedTasks = [
        createTask({ id: '1', title: 'Low Priority', priority: 'low', status: 'todo' }),
        createTask({ id: '2', title: 'Critical Priority', priority: 'critical', status: 'todo' }),
        createTask({ id: '3', title: 'Medium Priority', priority: 'medium', status: 'todo' }),
      ];

      render(<KanbanBoard tasks={unsortedTasks} />);

      // Get all task titles in the Todo column
      const todoColumn = screen.getByRole('region', { name: /todo column/i });
      const taskTitles = todoColumn.querySelectorAll('h4');

      // Critical should be first, then medium, then low
      expect(taskTitles[0]).toHaveTextContent('Critical Priority');
      expect(taskTitles[1]).toHaveTextContent('Medium Priority');
      expect(taskTitles[2]).toHaveTextContent('Low Priority');
    });
  });
});
