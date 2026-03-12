/**
 * SwimlaneRow Component Tests
 *
 * Tests for the swimlane row organism component
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SwimlaneRow } from '../../organisms/SwimlaneRow';
import type { TimelineWorkerLane, TimelineEvent } from '../../types/timeline';

describe('SwimlaneRow', () => {
  const baseTime = new Date('2024-01-15T12:00:00Z');
  const startTime = new Date(baseTime.getTime() - 3600000); // 1 hour before
  const endTime = new Date(baseTime.getTime() + 3600000); // 1 hour after

  const mockEvents: TimelineEvent[] = [
    {
      id: 'event-1',
      type: 'task_start',
      timestamp: new Date(baseTime.getTime() - 1800000), // 30 min before
      workerId: 'worker-1',
      title: 'Task Started',
      severity: 'info',
    },
    {
      id: 'event-2',
      type: 'commit',
      timestamp: new Date(baseTime.getTime()),
      workerId: 'worker-1',
      title: 'Commit made',
      severity: 'success',
    },
    {
      id: 'event-3',
      type: 'error',
      timestamp: new Date(baseTime.getTime() + 1800000), // 30 min after
      workerId: 'worker-1',
      title: 'Error occurred',
      severity: 'critical',
    },
  ];

  const mockLane: TimelineWorkerLane = {
    workerId: 'worker-1',
    workerName: 'Development Worker',
    events: mockEvents,
    currentStatus: 'busy',
    currentActivity: 'Working on feature',
    isActive: true,
  };

  const defaultProps = {
    lane: mockLane,
    startTime,
    endTime,
  };

  describe('Rendering', () => {
    it('renders worker label', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByText('Development Worker')).toBeInTheDocument();
    });

    it('renders worker ID when no name provided', () => {
      const laneWithoutName = { ...mockLane, workerName: undefined };
      render(<SwimlaneRow {...defaultProps} lane={laneWithoutName} />);

      expect(screen.getByText('worker-1')).toBeInTheDocument();
    });

    it('renders current activity', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByText('Working on feature')).toBeInTheDocument();
    });

    it('renders active status indicator', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('renders inactive status for inactive worker', () => {
      const inactiveLane = { ...mockLane, isActive: false };
      render(<SwimlaneRow {...defaultProps} lane={inactiveLane} />);

      expect(screen.getByText('Inactive')).toBeInTheDocument();
    });
  });

  describe('Event Filtering', () => {
    it('renders events within time range', () => {
      render(<SwimlaneRow {...defaultProps} />);

      // Events should be rendered (EventMarker components)
      // Each event should have its type as part of the EventMarker
      const eventMarkers = document.querySelectorAll('[class*="absolute top-1/2"]');
      expect(eventMarkers.length).toBe(3);
    });

    it('filters out events outside time range', () => {
      const outOfRangeEvents = [
        {
          id: 'out-of-range',
          type: 'task_start' as const,
          timestamp: new Date(startTime.getTime() - 7200000), // 2 hours before start
          workerId: 'worker-1',
          title: 'Old event',
        },
      ];
      const laneWithOutOfRangeEvents = { ...mockLane, events: outOfRangeEvents };
      render(<SwimlaneRow {...defaultProps} lane={laneWithOutOfRangeEvents} />);

      // No events should be rendered
      const eventMarkers = document.querySelectorAll('[class*="absolute top-1/2"]');
      expect(eventMarkers.length).toBe(0);
    });
  });

  describe('Grid Lines', () => {
    it('renders 10 grid divisions', () => {
      const { container } = render(<SwimlaneRow {...defaultProps} />);

      // Grid lines are rendered with border-r class
      const gridLines = container.querySelectorAll('.flex-1.border-r');
      expect(gridLines.length).toBe(10);
    });
  });

  describe('Activity Bar', () => {
    it('renders activity bar for active workers', () => {
      const { container } = render(<SwimlaneRow {...defaultProps} />);

      const activityBar = container.querySelector('.opacity-10');
      expect(activityBar).toBeInTheDocument();
    });

    it('does not render activity bar for inactive workers', () => {
      const inactiveLane = { ...mockLane, isActive: false };
      const { container } = render(<SwimlaneRow {...defaultProps} lane={inactiveLane} />);

      const activityBar = container.querySelector('.opacity-10');
      expect(activityBar).not.toBeInTheDocument();
    });
  });

  describe('Dark Mode', () => {
    it('applies dark mode styling to worker label', () => {
      render(<SwimlaneRow {...defaultProps} darkMode={true} />);

      const workerLabel = screen.getByText('Development Worker');
      expect(workerLabel).toHaveClass('text-white');
    });

    it('applies light mode styling when darkMode is false', () => {
      render(<SwimlaneRow {...defaultProps} darkMode={false} />);

      const workerLabel = screen.getByText('Development Worker');
      expect(workerLabel).toHaveClass('text-gray-900');
    });

    it('applies dark mode styling to current activity', () => {
      render(<SwimlaneRow {...defaultProps} darkMode={true} />);

      const activity = screen.getByText('Working on feature');
      expect(activity).toHaveClass('text-gray-400');
    });
  });

  describe('Accessibility', () => {
    it('has row role', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByRole('row')).toBeInTheDocument();
    });

    it('has aria-label with worker name', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByRole('row')).toHaveAttribute(
        'aria-label',
        'Worker Development Worker'
      );
    });

    it('has rowheader role on worker label', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByRole('rowheader')).toBeInTheDocument();
    });

    it('has cell role on timeline area', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByRole('cell')).toBeInTheDocument();
    });

    it('has status aria-label', () => {
      render(<SwimlaneRow {...defaultProps} />);

      expect(screen.getByLabelText('Status: Active')).toBeInTheDocument();
    });
  });

  describe('Event Positioning', () => {
    it('positions events based on timestamp', () => {
      const { container } = render(<SwimlaneRow {...defaultProps} />);

      const eventMarkers = container.querySelectorAll('[class*="absolute top-1/2"]');

      // Events should have different left positions based on their timestamps
      // First event at 30 min before baseTime = 25% from start
      // Second event at baseTime = 50% from start
      // Third event at 30 min after baseTime = 75% from start
      expect(eventMarkers.length).toBe(3);

      // Check that each marker has a style with left property
      eventMarkers.forEach((marker) => {
        const style = marker.getAttribute('style');
        expect(style).toContain('left:');
      });
    });
  });

  describe('Custom ClassName', () => {
    it('applies custom className', () => {
      const { container } = render(
        <SwimlaneRow {...defaultProps} className="custom-lane" />
      );

      expect(container.firstChild).toHaveClass('custom-lane');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<SwimlaneRow {...defaultProps} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('Empty Lane', () => {
    it('renders lane with no events', () => {
      const emptyLane = { ...mockLane, events: [] };
      render(<SwimlaneRow {...defaultProps} lane={emptyLane} />);

      expect(screen.getByText('Development Worker')).toBeInTheDocument();

      // No event markers
      const eventMarkers = document.querySelectorAll('[class*="absolute top-1/2"]');
      expect(eventMarkers.length).toBe(0);
    });
  });

  describe('Lane Without Activity', () => {
    it('renders lane without current activity', () => {
      const laneWithoutActivity = { ...mockLane, currentActivity: undefined };
      render(<SwimlaneRow {...defaultProps} lane={laneWithoutActivity} />);

      expect(screen.getByText('Development Worker')).toBeInTheDocument();
      expect(screen.queryByText('Working on feature')).not.toBeInTheDocument();
    });
  });
});
