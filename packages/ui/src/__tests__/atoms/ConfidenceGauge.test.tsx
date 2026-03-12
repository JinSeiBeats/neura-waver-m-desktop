/**
 * ConfidenceGauge Component Tests
 */

import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConfidenceGauge } from '../../atoms/ConfidenceGauge';

describe('ConfidenceGauge', () => {
  describe('rendering', () => {
    it('should render circular gauge by default', () => {
      render(<ConfidenceGauge value={50} />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toBeInTheDocument();
      expect(gauge).toHaveAttribute('aria-valuenow', '50');
    });

    it('should render linear gauge variant', () => {
      render(<ConfidenceGauge value={75} variant="linear" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toBeInTheDocument();
    });

    it('should clamp value to 0-100 range', () => {
      const { rerender } = render(<ConfidenceGauge value={150} />);
      expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');

      rerender(<ConfidenceGauge value={-50} />);
      expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
    });

    it('should have proper aria attributes', () => {
      render(<ConfidenceGauge value={85} />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveAttribute('aria-valuemin', '0');
      expect(gauge).toHaveAttribute('aria-valuemax', '100');
      expect(gauge).toHaveAttribute('aria-label', 'Confidence: 85%');
    });
  });

  describe('label display', () => {
    it('should not show label by default', () => {
      render(<ConfidenceGauge value={50} />);
      expect(screen.queryByText('50%')).not.toBeInTheDocument();
    });

    it('should show label when showLabel is true', () => {
      render(<ConfidenceGauge value={50} showLabel />);
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('should use custom label formatter', () => {
      render(
        <ConfidenceGauge
          value={85.7}
          showLabel
          formatLabel={(v) => `${v.toFixed(1)}% confidence`}
        />
      );
      expect(screen.getByText('85.7% confidence')).toBeInTheDocument();
    });
  });

  describe('sizes', () => {
    it('should apply sm size', () => {
      render(<ConfidenceGauge value={50} size="sm" />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveClass('w-8', 'h-8');
    });

    it('should apply md size by default', () => {
      render(<ConfidenceGauge value={50} />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveClass('w-12', 'h-12');
    });

    it('should apply lg size', () => {
      render(<ConfidenceGauge value={50} size="lg" />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveClass('w-16', 'h-16');
    });

    it('should apply xl size', () => {
      render(<ConfidenceGauge value={50} size="xl" />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveClass('w-24', 'h-24');
    });
  });

  describe('thresholds and colors', () => {
    it('should apply error color for low values', () => {
      render(<ConfidenceGauge value={20} showLabel />);
      const label = screen.getByText('20%');
      expect(label).toHaveClass('text-weaver-error');
    });

    it('should apply warning color for medium values', () => {
      render(<ConfidenceGauge value={50} showLabel />);
      const label = screen.getByText('50%');
      expect(label).toHaveClass('text-weaver-warning');
    });

    it('should apply success color for high values', () => {
      render(<ConfidenceGauge value={85} showLabel />);
      const label = screen.getByText('85%');
      expect(label).toHaveClass('text-weaver-success');
    });

    it('should respect custom thresholds', () => {
      render(
        <ConfidenceGauge
          value={40}
          showLabel
          thresholds={{ low: 25, medium: 50 }}
        />
      );
      const label = screen.getByText('40%');
      expect(label).toHaveClass('text-weaver-warning');
    });
  });

  describe('linear variant', () => {
    it('should render linear gauge with correct width', () => {
      render(<ConfidenceGauge value={75} variant="linear" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveStyle({ width: '75%' });
    });

    it('should show label for linear variant', () => {
      render(<ConfidenceGauge value={65} variant="linear" showLabel />);
      expect(screen.getByText('65%')).toBeInTheDocument();
    });
  });

  describe('dark mode', () => {
    it('should apply dark mode classes', () => {
      render(<ConfidenceGauge value={50} darkMode showLabel />);
      const label = screen.getByText('50%');
      expect(label).toHaveClass('text-white');
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      render(<ConfidenceGauge value={50} className="custom-class" />);
      const gauge = screen.getByRole('meter');
      expect(gauge).toHaveClass('custom-class');
    });
  });
});
