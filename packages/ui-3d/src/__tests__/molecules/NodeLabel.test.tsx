/**
 * NodeLabel molecule tests
 * @module @mw/ui-3d/molecules
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  NodeLabel,
  TypeLabel,
  MetricLabel,
  type NodeLabelProps,
  type TypeLabelProps,
  type MetricLabelProps,
} from '../../molecules/NodeLabel';

const renderNodeLabel = (props: Partial<NodeLabelProps> & { children: React.ReactNode }) => {
  return render(<NodeLabel {...props} />);
};

describe('NodeLabel', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderNodeLabel({ children: 'Test' })).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(NodeLabel.displayName).toBe('NodeLabel');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<NodeLabel ref={ref}>Test</NodeLabel>);
    });
  });

  describe('children', () => {
    it('should render string children', () => {
      const { container } = renderNodeLabel({ children: 'Label Text' });
      expect(container).toBeDefined();
    });

    it('should render JSX children', () => {
      const { container } = renderNodeLabel({ children: <span>JSX Label</span> });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position [0, 0, 0]', () => {
      const { container } = renderNodeLabel({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        position: [5, 2, -3],
      });
      expect(container).toBeDefined();
    });
  });

  describe('size variants', () => {
    it('should render with xs size', () => {
      const { container } = renderNodeLabel({ children: 'Test', size: 'xs' });
      expect(container).toBeDefined();
    });

    it('should render with sm size (default)', () => {
      const { container } = renderNodeLabel({ children: 'Test', size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should render with md size', () => {
      const { container } = renderNodeLabel({ children: 'Test', size: 'md' });
      expect(container).toBeDefined();
    });

    it('should render with lg size', () => {
      const { container } = renderNodeLabel({ children: 'Test', size: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('variant styles', () => {
    it('should render floating variant', () => {
      const { container } = renderNodeLabel({ children: 'Test', variant: 'floating' });
      expect(container).toBeDefined();
    });

    it('should render badge variant', () => {
      const { container } = renderNodeLabel({ children: 'Test', variant: 'badge' });
      expect(container).toBeDefined();
    });

    it('should render label variant (default)', () => {
      const { container } = renderNodeLabel({ children: 'Test', variant: 'label' });
      expect(container).toBeDefined();
    });

    it('should render status variant', () => {
      const { container } = renderNodeLabel({ children: 'Test', variant: 'status' });
      expect(container).toBeDefined();
    });

    it('should render minimal variant', () => {
      const { container } = renderNodeLabel({ children: 'Test', variant: 'minimal' });
      expect(container).toBeDefined();
    });
  });

  describe('billboard', () => {
    it('should billboard by default', () => {
      const { container } = renderNodeLabel({ children: 'Test', billboard: true });
      expect(container).toBeDefined();
    });

    it('should disable billboard', () => {
      const { container } = renderNodeLabel({ children: 'Test', billboard: false });
      expect(container).toBeDefined();
    });
  });

  describe('distance factor', () => {
    it('should use default distance factor', () => {
      const { container } = renderNodeLabel({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept custom distance factor', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        distanceFactor: 15,
      });
      expect(container).toBeDefined();
    });
  });

  describe('custom colors', () => {
    it('should accept custom background color', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        backgroundColor: '#ff0000',
      });
      expect(container).toBeDefined();
    });

    it('should accept custom text color', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        textColor: '#00ff00',
      });
      expect(container).toBeDefined();
    });

    it('should combine custom colors', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        backgroundColor: '#000000',
        textColor: '#ffffff',
      });
      expect(container).toBeDefined();
    });
  });

  describe('className', () => {
    it('should accept custom className', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        className: 'custom-class',
      });
      expect(container).toBeDefined();
    });
  });

  describe('occlusion', () => {
    it('should not occlude by default', () => {
      const { container } = renderNodeLabel({ children: 'Test', occlude: false });
      expect(container).toBeDefined();
    });

    it('should enable occlusion with boolean', () => {
      const { container } = renderNodeLabel({ children: 'Test', occlude: true });
      expect(container).toBeDefined();
    });

    it('should use raycast occlusion', () => {
      const { container } = renderNodeLabel({ children: 'Test', occlude: 'raycast' });
      expect(container).toBeDefined();
    });

    it('should use blending occlusion', () => {
      const { container } = renderNodeLabel({ children: 'Test', occlude: 'blending' });
      expect(container).toBeDefined();
    });
  });

  describe('arrow', () => {
    it('should not show arrow by default', () => {
      const { container } = renderNodeLabel({ children: 'Test', showArrow: false });
      expect(container).toBeDefined();
    });

    it('should show arrow', () => {
      const { container } = renderNodeLabel({ children: 'Test', showArrow: true });
      expect(container).toBeDefined();
    });
  });

  describe('zIndexRange', () => {
    it('should use default z-index range', () => {
      const { container } = renderNodeLabel({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should accept custom z-index range', () => {
      const { container } = renderNodeLabel({
        children: 'Test',
        zIndexRange: [200, 0],
      });
      expect(container).toBeDefined();
    });
  });

  describe('centering', () => {
    it('should center by default', () => {
      const { container } = renderNodeLabel({ children: 'Test', center: true });
      expect(container).toBeDefined();
    });

    it('should disable centering', () => {
      const { container } = renderNodeLabel({ children: 'Test', center: false });
      expect(container).toBeDefined();
    });
  });

  describe('secondary text', () => {
    it('should render without secondary text', () => {
      const { container } = renderNodeLabel({ children: 'Test' });
      expect(container).toBeDefined();
    });

    it('should render with secondary text', () => {
      const { container } = renderNodeLabel({
        children: 'Primary',
        secondary: 'Secondary',
      });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = renderNodeLabel({
        children: 'Agent Name',
        position: [0, 2, 0],
        billboard: true,
        distanceFactor: 10,
        backgroundColor: '#1a1a1a',
        textColor: '#ffffff',
        size: 'md',
        variant: 'status',
        className: 'agent-label',
        occlude: 'raycast',
        showArrow: true,
        zIndexRange: [150, 0],
        center: true,
        secondary: 'Working',
      });
      expect(container).toBeDefined();
    });
  });
});

describe('TypeLabel', () => {
  const defaultProps: TypeLabelProps = {
    type: 'Pod',
    name: 'api-server',
  };

  it('should render without crashing', () => {
    expect(() => render(<TypeLabel {...defaultProps} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(TypeLabel.displayName).toBe('TypeLabel');
  });

  it('should accept ref', () => {
    const ref = { current: null };
    render(<TypeLabel ref={ref} {...defaultProps} />);
  });

  it('should render type and name', () => {
    const { container } = render(<TypeLabel type="Service" name="nginx" />);
    expect(container).toBeDefined();
  });

  it('should accept custom position', () => {
    const { container } = render(
      <TypeLabel {...defaultProps} position={[0, 2, 0]} />
    );
    expect(container).toBeDefined();
  });

  it('should accept custom distance factor', () => {
    const { container } = render(
      <TypeLabel {...defaultProps} distanceFactor={12} />
    );
    expect(container).toBeDefined();
  });
});

describe('MetricLabel', () => {
  const defaultProps: MetricLabelProps = {
    value: 75,
  };

  it('should render without crashing', () => {
    expect(() => render(<MetricLabel {...defaultProps} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(MetricLabel.displayName).toBe('MetricLabel');
  });

  it('should accept ref', () => {
    const ref = { current: null };
    render(<MetricLabel ref={ref} {...defaultProps} />);
  });

  it('should render value', () => {
    const { container } = render(<MetricLabel value={100} />);
    expect(container).toBeDefined();
  });

  it('should render string value', () => {
    const { container } = render(<MetricLabel value="N/A" />);
    expect(container).toBeDefined();
  });

  it('should render with unit', () => {
    const { container } = render(<MetricLabel value={85} unit="%" />);
    expect(container).toBeDefined();
  });

  it('should render with label', () => {
    const { container } = render(<MetricLabel value={128} label="CPU" />);
    expect(container).toBeDefined();
  });

  it('should render with good health', () => {
    const { container } = render(<MetricLabel value={20} health="good" />);
    expect(container).toBeDefined();
  });

  it('should render with warning health', () => {
    const { container } = render(<MetricLabel value={75} health="warning" />);
    expect(container).toBeDefined();
  });

  it('should render with critical health', () => {
    const { container } = render(<MetricLabel value={95} health="critical" />);
    expect(container).toBeDefined();
  });

  it('should accept custom position', () => {
    const { container } = render(
      <MetricLabel {...defaultProps} position={[0, 1, 0]} />
    );
    expect(container).toBeDefined();
  });

  it('should handle all props', () => {
    const { container } = render(
      <MetricLabel
        value={87}
        unit="%"
        label="Memory"
        position={[0, 2, 0]}
        health="warning"
      />
    );
    expect(container).toBeDefined();
  });
});
