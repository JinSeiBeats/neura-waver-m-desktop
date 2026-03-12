/**
 * WorkerAlertBanner (AlertBanner) Component Tests
 *
 * Tests for the worker alert banner organism component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkerAlertBanner, AlertBanner, getWorkerHighestSeverity, getWorkerSeverityColors, ALERT_THRESHOLDS } from '../../organisms/AlertBanner';
import type { WorkerAlerts, WorkerAlertState } from '../../organisms/AlertBanner';

describe('WorkerAlertBanner', () => {
  const mockCriticalAlerts: WorkerAlerts[] = [
    {
      workerId: 'worker-1',
      alerts: [
        { severity: 'critical', message: 'Task stalled for 15 minutes', type: 'stalled_task' },
        { severity: 'warning', message: 'Heartbeat stale', type: 'stale_heartbeat' },
      ],
    },
    {
      workerId: 'worker-2',
      alerts: [
        { severity: 'critical', message: 'Ticket failing repeatedly', type: 'failing_ticket' },
      ],
    },
  ];

  describe('Rendering', () => {
    it('renders nothing when no critical alerts', () => {
      const { container } = render(<WorkerAlertBanner criticalAlerts={[]} />);
      expect(container.firstChild).toBeNull();
    });

    it('renders banner with critical alerts', () => {
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} />);

      expect(screen.getByText('Critical Alerts Detected')).toBeInTheDocument();
    });

    it('displays correct alert count', () => {
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} />);

      // 3 total alerts (2 from worker-1, 1 from worker-2)
      expect(screen.getByText(/3 critical issues across 2 workers/i)).toBeInTheDocument();
    });

    it('displays singular form for single alert and worker', () => {
      const singleAlert: WorkerAlerts[] = [
        {
          workerId: 'worker-1',
          alerts: [{ severity: 'critical', message: 'Test', type: 'stalled_task' }],
        },
      ];

      render(<WorkerAlertBanner criticalAlerts={singleAlert} />);

      expect(screen.getByText(/1 critical issue across 1 worker/i)).toBeInTheDocument();
    });
  });

  describe('Dark Mode', () => {
    it('applies dark mode styling', () => {
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} darkMode={true} />);

      const title = screen.getByText('Critical Alerts Detected');
      expect(title).toHaveClass('text-red-400');
    });

    it('applies light mode styling', () => {
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} darkMode={false} />);

      const title = screen.getByText('Critical Alerts Detected');
      expect(title).toHaveClass('text-red-700');
    });
  });

  describe('Dismiss Action', () => {
    it('renders dismiss button when onDismiss provided', () => {
      const mockDismiss = vi.fn();
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} onDismiss={mockDismiss} />);

      expect(screen.getByText('Dismiss')).toBeInTheDocument();
    });

    it('does not render dismiss button when onDismiss not provided', () => {
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} />);

      expect(screen.queryByText('Dismiss')).not.toBeInTheDocument();
    });

    it('calls onDismiss when dismiss button clicked', () => {
      const mockDismiss = vi.fn();
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} onDismiss={mockDismiss} />);

      fireEvent.click(screen.getByText('Dismiss'));

      expect(mockDismiss).toHaveBeenCalledTimes(1);
    });
  });

  describe('Custom ClassName', () => {
    it('applies custom className', () => {
      const { container } = render(
        <WorkerAlertBanner criticalAlerts={mockCriticalAlerts} className="custom-banner" />
      );

      expect(container.firstChild).toHaveClass('custom-banner');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = { current: null } as React.RefObject<HTMLDivElement>;
      render(<WorkerAlertBanner criticalAlerts={mockCriticalAlerts} ref={ref} />);

      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('Legacy Alias', () => {
    it('AlertBanner is an alias for WorkerAlertBanner', () => {
      expect(AlertBanner).toBe(WorkerAlertBanner);
    });
  });
});

describe('Helper Functions', () => {
  describe('getWorkerHighestSeverity', () => {
    it('returns critical when any alert is critical', () => {
      const alerts: WorkerAlertState[] = [
        { severity: 'warning', message: 'test', type: 'stale_heartbeat' },
        { severity: 'critical', message: 'test', type: 'stalled_task' },
      ];

      expect(getWorkerHighestSeverity(alerts)).toBe('critical');
    });

    it('returns warning when no critical but has warning', () => {
      const alerts: WorkerAlertState[] = [
        { severity: 'normal', message: 'test', type: 'stale_heartbeat' },
        { severity: 'warning', message: 'test', type: 'stalled_task' },
      ];

      expect(getWorkerHighestSeverity(alerts)).toBe('warning');
    });

    it('returns normal when no critical or warning', () => {
      const alerts: WorkerAlertState[] = [
        { severity: 'normal', message: 'test', type: 'stale_heartbeat' },
      ];

      expect(getWorkerHighestSeverity(alerts)).toBe('normal');
    });

    it('returns normal for empty array', () => {
      expect(getWorkerHighestSeverity([])).toBe('normal');
    });
  });

  describe('getWorkerSeverityColors', () => {
    it('returns critical colors', () => {
      const colors = getWorkerSeverityColors('critical', false);

      expect(colors.bg).toBe('bg-red-50');
      expect(colors.border).toBe('border-red-300');
      expect(colors.text).toBe('text-red-700');
    });

    it('returns critical colors for dark mode', () => {
      const colors = getWorkerSeverityColors('critical', true);

      expect(colors.bg).toBe('bg-red-900/30');
      expect(colors.text).toBe('text-red-400');
    });

    it('returns warning colors', () => {
      const colors = getWorkerSeverityColors('warning', false);

      expect(colors.bg).toBe('bg-yellow-50');
      expect(colors.text).toBe('text-yellow-700');
    });

    it('returns normal colors', () => {
      const colors = getWorkerSeverityColors('normal', false);

      expect(colors.bg).toBe('bg-green-50');
      expect(colors.text).toBe('text-green-700');
    });
  });

  describe('ALERT_THRESHOLDS', () => {
    it('has expected threshold values', () => {
      expect(ALERT_THRESHOLDS.HEARTBEAT_THRESHOLD_MS).toBe(2 * 60 * 1000);
      expect(ALERT_THRESHOLDS.STALL_THRESHOLD_MS).toBe(10 * 60 * 1000);
      expect(ALERT_THRESHOLDS.FAILURE_THRESHOLD).toBe(2);
      expect(ALERT_THRESHOLDS.LOAD_THRESHOLD).toBe(0.8);
    });
  });
});
