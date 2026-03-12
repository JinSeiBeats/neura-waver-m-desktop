/**
 * GateIndicator Component Tests
 */

import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GateIndicator, type GateStatus } from '../../atoms/GateIndicator';

describe('GateIndicator', () => {
  describe('rendering', () => {
    it('should render with status', () => {
      render(<GateIndicator status="pass" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toBeInTheDocument();
    });

    it('should have proper aria-label', () => {
      render(<GateIndicator status="fail" />);
      expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Gate status: fail');
    });
  });

  describe('status variants', () => {
    const statuses: GateStatus[] = ['pass', 'fail', 'pending', 'blocked', 'skipped'];

    statuses.forEach((status) => {
      it(`should render ${status} status with correct styling`, () => {
        render(<GateIndicator status={status} />);
        const indicator = screen.getByRole('status');
        expect(indicator).toBeInTheDocument();
      });
    });

    it('should apply pass styling', () => {
      render(<GateIndicator status="pass" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('bg-weaver-success/20');
      expect(indicator).toHaveClass('border-weaver-success');
    });

    it('should apply fail styling', () => {
      render(<GateIndicator status="fail" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('bg-weaver-error/20');
      expect(indicator).toHaveClass('border-weaver-error');
    });

    it('should apply pending styling', () => {
      render(<GateIndicator status="pending" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('bg-weaver-warning/20');
      expect(indicator).toHaveClass('border-weaver-warning');
    });

    it('should apply blocked styling', () => {
      render(<GateIndicator status="blocked" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('bg-muted');
      expect(indicator).toHaveClass('border-muted-foreground');
    });
  });

  describe('sizes', () => {
    it('should apply sm size', () => {
      render(<GateIndicator status="pass" size="sm" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('w-4', 'h-4');
    });

    it('should apply md size by default', () => {
      render(<GateIndicator status="pass" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('w-6', 'h-6');
    });

    it('should apply lg size', () => {
      render(<GateIndicator status="pass" size="lg" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('w-8', 'h-8');
    });

    it('should apply xl size', () => {
      render(<GateIndicator status="pass" size="xl" />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('w-10', 'h-10');
    });
  });

  describe('animation', () => {
    it('should apply pulse animation for pending when animated', () => {
      render(<GateIndicator status="pending" animated />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('animate-pulse');
    });

    it('should apply bounce animation for pass when animated', () => {
      render(<GateIndicator status="pass" animated />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('animate-bounce');
    });

    it('should not animate by default', () => {
      render(<GateIndicator status="pending" />);
      const indicator = screen.getByRole('status');
      expect(indicator).not.toHaveClass('animate-pulse');
    });
  });

  describe('label', () => {
    it('should not show label by default', () => {
      render(<GateIndicator status="pass" />);
      expect(screen.queryByText('Test Gate')).not.toBeInTheDocument();
    });

    it('should show label when provided', () => {
      render(<GateIndicator status="pass" label="Test Gate" />);
      expect(screen.getByText('Test Gate')).toBeInTheDocument();
    });

    it('should apply muted foreground to label', () => {
      render(<GateIndicator status="pass" label="Verification" />);
      const label = screen.getByText('Verification');
      expect(label).toHaveClass('text-muted-foreground');
    });
  });

  describe('icons', () => {
    it('should show icon by default', () => {
      render(<GateIndicator status="pass" />);
      const indicator = screen.getByRole('status');
      const svg = indicator.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should hide icon when showIcon is false', () => {
      render(<GateIndicator status="pass" showIcon={false} />);
      const indicator = screen.getByRole('status');
      const svg = indicator.querySelector('svg');
      expect(svg).not.toBeInTheDocument();
    });

    it('should use custom icon when provided', () => {
      const customIcon = <span data-testid="custom-icon">*</span>;
      render(<GateIndicator status="pass" icon={customIcon} />);
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });
  });

  describe('dark mode', () => {
    it('should apply dark mode ring', () => {
      render(<GateIndicator status="pass" darkMode />);
      const indicator = screen.getByRole('status');
      expect(indicator).toHaveClass('ring-1', 'ring-black/10');
    });
  });

  describe('custom className', () => {
    it('should apply custom className to wrapper', () => {
      const { container } = render(
        <GateIndicator status="pass" className="custom-wrapper" />
      );
      const wrapper = container.firstChild;
      expect(wrapper).toHaveClass('custom-wrapper');
    });
  });

  describe('forwarded ref', () => {
    it('should forward ref to wrapper div', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<GateIndicator ref={ref} status="pass" />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
