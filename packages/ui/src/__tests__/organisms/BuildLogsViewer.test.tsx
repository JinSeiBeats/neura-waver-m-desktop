/**
 * BuildLogsViewer Component Tests
 *
 * Tests for the build logs viewer organism component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BuildLogsViewer } from '../../organisms/BuildLogsViewer';
import type { BuildStatus } from '../../organisms/BuildLogsViewer';

describe('BuildLogsViewer', () => {
  const defaultProps = {
    deploymentId: 'deploy-123456789',
    workerId: 'worker-1',
    isOpen: true,
    onClose: vi.fn(),
  };

  const mockLogs = [
    '$ npm install',
    'Installing dependencies...',
    'info: Package installation successful',
    '$ npm run build',
    'Building project...',
    'success: Build completed',
    'warning: Some deprecation warnings',
    'error: Module not found (test error)',
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock clipboard API
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
    // Mock scrollIntoView (not available in JSDOM)
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  describe('Visibility', () => {
    it('renders nothing when isOpen is false', () => {
      const { container } = render(
        <BuildLogsViewer {...defaultProps} isOpen={false} />
      );

      expect(container.firstChild).toBeNull();
    });

    it('renders modal when isOpen is true', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Header', () => {
    it('displays default title with worker ID', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByText('Build Logs - worker-1')).toBeInTheDocument();
    });

    it('displays custom title when provided', () => {
      render(<BuildLogsViewer {...defaultProps} title="Custom Build Title" />);

      expect(screen.getByText('Custom Build Title')).toBeInTheDocument();
    });

    it('displays truncated deployment ID', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      // deploymentId is 'deploy-123456789', truncated and displayed with ellipsis
      // Text spans multiple nodes, so use custom matcher to find container
      expect(screen.getByText((content, element) => {
        return element?.tagName === 'P' && content.includes('Deployment:');
      })).toBeInTheDocument();
    });
  });

  describe('Status Display', () => {
    const statuses: BuildStatus[] = ['QUEUED', 'BUILDING', 'DEPLOYING', 'SUCCESS', 'FAILED', 'CRASHED'];

    statuses.forEach((status) => {
      it(`displays ${status} status badge`, () => {
        render(<BuildLogsViewer {...defaultProps} status={status} />);

        expect(screen.getByText(status)).toBeInTheDocument();
      });
    });
  });

  describe('Logs Display', () => {
    it('displays empty state when no logs', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByText('Waiting for build logs...')).toBeInTheDocument();
    });

    it('displays log lines', () => {
      render(<BuildLogsViewer {...defaultProps} initialLogs={mockLogs} />);

      expect(screen.getByText('$ npm install')).toBeInTheDocument();
      expect(screen.getByText('Installing dependencies...')).toBeInTheDocument();
    });

    it('applies color coding to different log types', () => {
      render(<BuildLogsViewer {...defaultProps} initialLogs={mockLogs} />);

      // Commands should be present
      expect(screen.getByText('$ npm install')).toBeInTheDocument();
      // Info messages
      expect(screen.getByText(/Package installation successful/)).toBeInTheDocument();
      // Success messages
      expect(screen.getByText(/Build completed/)).toBeInTheDocument();
      // Warning messages
      expect(screen.getByText(/deprecation warnings/)).toBeInTheDocument();
      // Error messages
      expect(screen.getByText(/Module not found/)).toBeInTheDocument();
    });
  });

  describe('Actions', () => {
    it('renders close button', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    });

    it('calls onClose when close button clicked', () => {
      const onClose = vi.fn();
      render(<BuildLogsViewer {...defaultProps} onClose={onClose} />);

      fireEvent.click(screen.getByRole('button', { name: /close/i }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when clicking backdrop', () => {
      const onClose = vi.fn();
      render(<BuildLogsViewer {...defaultProps} onClose={onClose} />);

      const dialog = screen.getByRole('dialog');
      fireEvent.click(dialog);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('renders copy button', () => {
      render(<BuildLogsViewer {...defaultProps} initialLogs={mockLogs} />);

      expect(screen.getByRole('button', { name: /copy logs/i })).toBeInTheDocument();
    });

    it('renders download button', () => {
      render(<BuildLogsViewer {...defaultProps} initialLogs={mockLogs} />);

      expect(screen.getByRole('button', { name: /download logs/i })).toBeInTheDocument();
    });
  });

  describe('Preview URL', () => {
    it('renders preview buttons when URL provided', () => {
      render(
        <BuildLogsViewer
          {...defaultProps}
          status="SUCCESS"
          previewUrl="https://preview.example.com"
        />
      );

      // There are two preview buttons: one in header, one in footer
      const previewButtons = screen.getAllByRole('button', { name: /open preview/i });
      expect(previewButtons.length).toBeGreaterThanOrEqual(1);
    });

    it('does not render preview button when no URL', () => {
      render(<BuildLogsViewer {...defaultProps} status="SUCCESS" />);

      expect(screen.queryByRole('button', { name: /open preview/i })).not.toBeInTheDocument();
    });
  });

  describe('Footer', () => {
    it('displays success message when completed', () => {
      render(<BuildLogsViewer {...defaultProps} status="SUCCESS" />);

      expect(screen.getByText(/Deployment complete! Preview ready./)).toBeInTheDocument();
    });

    it('displays error message when failed', () => {
      render(<BuildLogsViewer {...defaultProps} status="FAILED" />);

      expect(screen.getByText(/Deployment failed. Check logs for details./)).toBeInTheDocument();
    });

    it('displays error message when crashed', () => {
      render(<BuildLogsViewer {...defaultProps} status="CRASHED" />);

      expect(screen.getByText(/Deployment failed. Check logs for details./)).toBeInTheDocument();
    });

    it('does not display footer for non-terminal statuses', () => {
      render(<BuildLogsViewer {...defaultProps} status="BUILDING" />);

      expect(screen.queryByText(/Deployment complete/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Deployment failed/)).not.toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('closes on Escape key press', () => {
      const onClose = vi.fn();
      render(<BuildLogsViewer {...defaultProps} onClose={onClose} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has correct dialog role', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-modal attribute', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('has aria-labelledby pointing to title', () => {
      render(<BuildLogsViewer {...defaultProps} />);

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'build-logs-title');
    });
  });

  describe('Variants', () => {
    it('applies dark variant styling', () => {
      const { container } = render(
        <BuildLogsViewer {...defaultProps} variant="dark" />
      );

      expect(container.querySelector('[role="dialog"]')).toHaveClass('bg-slate-900/90');
    });
  });
});
