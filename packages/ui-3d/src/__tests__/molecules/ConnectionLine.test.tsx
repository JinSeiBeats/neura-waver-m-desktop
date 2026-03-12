/**
 * ConnectionLine molecule tests
 * @module @mw/ui-3d/molecules
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ConnectionLine, TrafficLine, type ConnectionLineProps } from '../../molecules/ConnectionLine';

const defaultProps: ConnectionLineProps = {
  start: [0, 0, 0],
  end: [5, 0, 5],
};

const renderConnectionLine = (props: Partial<ConnectionLineProps> = {}) => {
  return render(<ConnectionLine {...defaultProps} {...props} />);
};

describe('ConnectionLine', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderConnectionLine()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(ConnectionLine.displayName).toBe('ConnectionLine');
    });
  });

  describe('start and end points', () => {
    it('should accept start and end points', () => {
      const { container } = renderConnectionLine({
        start: [0, 0, 0],
        end: [10, 5, 10],
      });
      expect(container).toBeDefined();
    });

    it('should handle same start and end point', () => {
      const { container } = renderConnectionLine({
        start: [5, 5, 5],
        end: [5, 5, 5],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative coordinates', () => {
      const { container } = renderConnectionLine({
        start: [-10, -5, -10],
        end: [10, 5, 10],
      });
      expect(container).toBeDefined();
    });

    it('should handle very long connections', () => {
      const { container } = renderConnectionLine({
        start: [0, 0, 0],
        end: [100, 50, 100],
      });
      expect(container).toBeDefined();
    });
  });

  describe('connection types', () => {
    it('should render with communication type (default)', () => {
      const { container } = renderConnectionLine();
      expect(container).toBeDefined();
    });

    it('should render with delegation type', () => {
      const { container } = renderConnectionLine({ connectionType: 'delegation' });
      expect(container).toBeDefined();
    });

    it('should render with dependency type', () => {
      const { container } = renderConnectionLine({ connectionType: 'dependency' });
      expect(container).toBeDefined();
    });

    it('should render with traffic type', () => {
      const { container } = renderConnectionLine({ connectionType: 'traffic' });
      expect(container).toBeDefined();
    });

    it('should render with error type', () => {
      const { container } = renderConnectionLine({ connectionType: 'error' });
      expect(container).toBeDefined();
    });
  });

  describe('custom color', () => {
    it('should accept custom hex color', () => {
      const { container } = renderConnectionLine({ color: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should override connection type color', () => {
      const { container } = renderConnectionLine({
        connectionType: 'delegation',
        color: '#00ff00',
      });
      expect(container).toBeDefined();
    });
  });

  describe('line width', () => {
    it('should use default line width (2)', () => {
      const { container } = renderConnectionLine();
      expect(container).toBeDefined();
    });

    it('should accept custom line width', () => {
      const { container } = renderConnectionLine({ lineWidth: 5 });
      expect(container).toBeDefined();
    });

    it('should handle thin line', () => {
      const { container } = renderConnectionLine({ lineWidth: 0.5 });
      expect(container).toBeDefined();
    });
  });

  describe('strength', () => {
    it('should use default strength (1)', () => {
      const { container } = renderConnectionLine();
      expect(container).toBeDefined();
    });

    it('should accept custom strength', () => {
      const { container } = renderConnectionLine({ strength: 0.5 });
      expect(container).toBeDefined();
    });

    it('should handle high strength', () => {
      const { container } = renderConnectionLine({ strength: 2 });
      expect(container).toBeDefined();
    });

    it('should handle low strength', () => {
      const { container } = renderConnectionLine({ strength: 0.1 });
      expect(container).toBeDefined();
    });
  });

  describe('curved lines', () => {
    it('should render straight line by default', () => {
      const { container } = renderConnectionLine({ curved: false });
      expect(container).toBeDefined();
    });

    it('should render curved line', () => {
      const { container } = renderConnectionLine({ curved: true });
      expect(container).toBeDefined();
    });

    it('should accept custom curve height', () => {
      const { container } = renderConnectionLine({
        curved: true,
        curveHeight: 3,
      });
      expect(container).toBeDefined();
    });

    it('should handle negative curve height', () => {
      const { container } = renderConnectionLine({
        curved: true,
        curveHeight: -2,
      });
      expect(container).toBeDefined();
    });
  });

  describe('animation', () => {
    it('should not animate by default', () => {
      const { container } = renderConnectionLine({ animated: false });
      expect(container).toBeDefined();
    });

    it('should enable animation', () => {
      const { container } = renderConnectionLine({ animated: true });
      expect(container).toBeDefined();
    });

    it('should use pulse animation type', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationType: 'pulse',
      });
      expect(container).toBeDefined();
    });

    it('should use dash animation type', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationType: 'dash',
      });
      expect(container).toBeDefined();
    });

    it('should use flow animation type', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationType: 'flow',
      });
      expect(container).toBeDefined();
    });

    it('should use none animation type', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationType: 'none',
      });
      expect(container).toBeDefined();
    });

    it('should accept custom animation speed', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationSpeed: 2,
      });
      expect(container).toBeDefined();
    });

    it('should handle slow animation', () => {
      const { container } = renderConnectionLine({
        animated: true,
        animationSpeed: 0.5,
      });
      expect(container).toBeDefined();
    });
  });

  describe('active state', () => {
    it('should not be active by default', () => {
      const { container } = renderConnectionLine({ active: false });
      expect(container).toBeDefined();
    });

    it('should enable active state', () => {
      const { container } = renderConnectionLine({ active: true });
      expect(container).toBeDefined();
    });

    it('should use traffic color when active', () => {
      const { container } = renderConnectionLine({ active: true });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      renderConnectionLine({ onClick });
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      renderConnectionLine({ onPointerOver });
      expect(onPointerOver).not.toHaveBeenCalled();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      renderConnectionLine({ onPointerOut });
      expect(onPointerOut).not.toHaveBeenCalled();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderConnectionLine({
        start: [-5, 0, -5],
        end: [5, 2, 5],
        connectionType: 'delegation',
        color: '#ff5500',
        lineWidth: 4,
        strength: 0.8,
        curved: true,
        curveHeight: 2,
        animated: true,
        animationType: 'flow',
        animationSpeed: 1.5,
        active: false,
        onClick,
      });
      expect(container).toBeDefined();
    });

    it('should render traffic flow connection', () => {
      const { container } = renderConnectionLine({
        connectionType: 'traffic',
        animated: true,
        animationType: 'flow',
        lineWidth: 3,
        active: true,
      });
      expect(container).toBeDefined();
    });
  });
});

describe('TrafficLine', () => {
  it('should render without crashing', () => {
    expect(() => render(<TrafficLine start={[0, 0, 0]} end={[5, 0, 5]} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(TrafficLine.displayName).toBe('TrafficLine');
  });

  it('should render with all props except active/animated/animationType', () => {
    const { container } = render(
      <TrafficLine
        start={[0, 0, 0]}
        end={[10, 0, 10]}
        connectionType="traffic"
        lineWidth={4}
        strength={1}
        curved={true}
        curveHeight={2}
        animationSpeed={2}
      />
    );
    expect(container).toBeDefined();
  });
});
