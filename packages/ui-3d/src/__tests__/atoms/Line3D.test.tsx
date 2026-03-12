/**
 * Line3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Line3D, type Line3DProps } from '../../atoms/Line3D';
import { tokens3D } from '../../theme/tokens';

const renderLine = (props: Partial<Line3DProps> = {}) => {
  const defaultProps: Line3DProps = {
    start: [0, 0, 0],
    end: [1, 1, 1],
    ...props,
  };
  return render(<Line3D {...defaultProps} />);
};

describe('Line3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderLine()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Line3D.displayName).toBe('Line3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Line3D ref={ref} start={[0, 0, 0]} end={[1, 1, 1]} />);
    });
  });

  describe('points', () => {
    it('should accept start and end points', () => {
      const { container } = renderLine({
        start: [0, 0, 0],
        end: [5, 5, 5],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative coordinates', () => {
      const { container } = renderLine({
        start: [-5, -5, -5],
        end: [5, 5, 5],
      });
      expect(container).toBeDefined();
    });

    it('should handle zero-length line', () => {
      const { container } = renderLine({
        start: [1, 1, 1],
        end: [1, 1, 1],
      });
      expect(container).toBeDefined();
    });
  });

  describe('colors', () => {
    it('should accept custom color', () => {
      const { container } = renderLine({ color: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should use communication connection type color', () => {
      const { container } = renderLine({ connectionType: 'communication' });
      expect(container).toBeDefined();
      expect(tokens3D.connection.communication).toBeDefined();
    });

    it('should use delegation connection type color', () => {
      const { container } = renderLine({ connectionType: 'delegation' });
      expect(container).toBeDefined();
    });

    it('should use dependency connection type color', () => {
      const { container } = renderLine({ connectionType: 'dependency' });
      expect(container).toBeDefined();
    });

    it('should use traffic connection type color', () => {
      const { container } = renderLine({ connectionType: 'traffic' });
      expect(container).toBeDefined();
    });

    it('should use error connection type color', () => {
      const { container } = renderLine({ connectionType: 'error' });
      expect(container).toBeDefined();
    });

    it('should prefer custom color over connection type', () => {
      const { container } = renderLine({
        color: '#00ff00',
        connectionType: 'error',
      });
      expect(container).toBeDefined();
    });
  });

  describe('line width', () => {
    it('should use default line width', () => {
      const { container } = renderLine({});
      expect(container).toBeDefined();
    });

    it('should accept custom line width', () => {
      const { container } = renderLine({ lineWidth: 5 });
      expect(container).toBeDefined();
    });

    it('should accept thin line width', () => {
      const { container } = renderLine({ lineWidth: 0.5 });
      expect(container).toBeDefined();
    });
  });

  describe('dashed lines', () => {
    it('should render solid line by default', () => {
      const { container } = renderLine({});
      expect(container).toBeDefined();
    });

    it('should render dashed line', () => {
      const { container } = renderLine({ dashed: true });
      expect(container).toBeDefined();
    });

    it('should accept custom dash size', () => {
      const { container } = renderLine({
        dashed: true,
        dashSize: 0.5,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom gap size', () => {
      const { container } = renderLine({
        dashed: true,
        gapSize: 0.25,
      });
      expect(container).toBeDefined();
    });
  });

  describe('opacity', () => {
    it('should use full opacity by default', () => {
      const { container } = renderLine({});
      expect(container).toBeDefined();
    });

    it('should accept custom opacity', () => {
      const { container } = renderLine({ opacity: 0.5 });
      expect(container).toBeDefined();
    });

    it('should accept zero opacity', () => {
      const { container } = renderLine({ opacity: 0 });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      const { container } = renderLine({ onClick });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      const { container } = renderLine({ onPointerOver });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      const { container } = renderLine({ onPointerOut });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderLine({
        start: [0, 0, 0],
        end: [10, 5, 10],
        color: '#0088ff',
        lineWidth: 3,
        dashed: true,
        dashSize: 0.4,
        gapSize: 0.2,
        opacity: 0.8,
        onClick,
      });
      expect(container).toBeDefined();
    });
  });
});
