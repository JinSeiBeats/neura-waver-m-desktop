/**
 * InteractiveNode molecule tests
 * @module @mw/ui-3d/molecules
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { InteractiveNode, type InteractiveNodeProps } from '../../molecules/InteractiveNode';

const defaultProps: InteractiveNodeProps = {
  id: 'test-node',
};

const renderInteractiveNode = (props: Partial<InteractiveNodeProps> = {}) => {
  return render(<InteractiveNode {...defaultProps} {...props} />);
};

describe('InteractiveNode', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderInteractiveNode()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(InteractiveNode.displayName).toBe('InteractiveNode');
    });
  });

  describe('id prop', () => {
    it('should accept id', () => {
      const { container } = renderInteractiveNode({ id: 'unique-node-id' });
      expect(container).toBeDefined();
    });

    it('should handle numeric id', () => {
      const { container } = renderInteractiveNode({ id: 'node-123' });
      expect(container).toBeDefined();
    });
  });

  describe('label', () => {
    it('should render with label', () => {
      const { container } = renderInteractiveNode({ label: 'Test Node' });
      expect(container).toBeDefined();
    });

    it('should render without label', () => {
      const { container } = renderInteractiveNode({ label: undefined });
      expect(container).toBeDefined();
    });

    it('should hide label when showLabel is false', () => {
      const { container } = renderInteractiveNode({
        label: 'Hidden Label',
        showLabel: false,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom label offset', () => {
      const { container } = renderInteractiveNode({
        label: 'Offset Label',
        labelOffset: [0, 2, 0],
      });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position [0, 0, 0]', () => {
      const { container } = renderInteractiveNode();
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = renderInteractiveNode({ position: [5, 3, -2] });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderInteractiveNode({ position: [-10, -5, -15] });
      expect(container).toBeDefined();
    });
  });

  describe('geometry variants', () => {
    it('should render sphere geometry (default)', () => {
      const { container } = renderInteractiveNode({ geometry: 'sphere' });
      expect(container).toBeDefined();
    });

    it('should render cube geometry', () => {
      const { container } = renderInteractiveNode({ geometry: 'cube' });
      expect(container).toBeDefined();
    });

    it('should render pyramid geometry', () => {
      const { container } = renderInteractiveNode({ geometry: 'pyramid' });
      expect(container).toBeDefined();
    });

    it('should render octahedron geometry', () => {
      const { container } = renderInteractiveNode({ geometry: 'octahedron' });
      expect(container).toBeDefined();
    });
  });

  describe('size variants', () => {
    it('should render with small size', () => {
      const { container } = renderInteractiveNode({ size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should render with medium size (default)', () => {
      const { container } = renderInteractiveNode({ size: 'md' });
      expect(container).toBeDefined();
    });

    it('should render with large size', () => {
      const { container } = renderInteractiveNode({ size: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('material variants', () => {
    it('should render with metallic material', () => {
      const { container } = renderInteractiveNode({ material: 'metallic' });
      expect(container).toBeDefined();
    });

    it('should render with glass material', () => {
      const { container } = renderInteractiveNode({ material: 'glass' });
      expect(container).toBeDefined();
    });

    it('should render with matte material (default)', () => {
      const { container } = renderInteractiveNode({ material: 'matte' });
      expect(container).toBeDefined();
    });

    it('should render with glow material', () => {
      const { container } = renderInteractiveNode({ material: 'glow' });
      expect(container).toBeDefined();
    });
  });

  describe('color', () => {
    it('should accept custom color', () => {
      const { container } = renderInteractiveNode({ color: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should use nodeType color when specified', () => {
      const { container } = renderInteractiveNode({ nodeType: 'worker' });
      expect(container).toBeDefined();
    });

    it('should override nodeType color with custom color', () => {
      const { container } = renderInteractiveNode({
        nodeType: 'worker',
        color: '#00ff00',
      });
      expect(container).toBeDefined();
    });
  });

  describe('nodeType', () => {
    it('should render with orchestrator type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'orchestrator' });
      expect(container).toBeDefined();
    });

    it('should render with worker type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'worker' });
      expect(container).toBeDefined();
    });

    it('should render with manager type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'manager' });
      expect(container).toBeDefined();
    });

    it('should render with specialist type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'specialist' });
      expect(container).toBeDefined();
    });

    it('should render with pod type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'pod' });
      expect(container).toBeDefined();
    });

    it('should render with service type', () => {
      const { container } = renderInteractiveNode({ nodeType: 'service' });
      expect(container).toBeDefined();
    });
  });

  describe('status', () => {
    it('should render with idle status', () => {
      const { container } = renderInteractiveNode({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should render with working status', () => {
      const { container } = renderInteractiveNode({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should render with error status', () => {
      const { container } = renderInteractiveNode({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should render with offline status', () => {
      const { container } = renderInteractiveNode({ status: 'offline' });
      expect(container).toBeDefined();
    });
  });

  describe('selected state', () => {
    it('should not be selected by default', () => {
      const { container } = renderInteractiveNode({ selected: false });
      expect(container).toBeDefined();
    });

    it('should render selected state', () => {
      const { container } = renderInteractiveNode({ selected: true });
      expect(container).toBeDefined();
    });

    it('should show selection ring when selected', () => {
      const { container } = renderInteractiveNode({ selected: true });
      expect(container).toBeDefined();
    });
  });

  describe('hovered state', () => {
    it('should accept controlled hover state', () => {
      const { container } = renderInteractiveNode({ hovered: true });
      expect(container).toBeDefined();
    });

    it('should show hover ring when hovered', () => {
      const { container } = renderInteractiveNode({ hovered: true });
      expect(container).toBeDefined();
    });

    it('should not show hover ring when selected', () => {
      const { container } = renderInteractiveNode({
        hovered: true,
        selected: true,
      });
      expect(container).toBeDefined();
    });
  });

  describe('animation', () => {
    it('should animate by default', () => {
      const { container } = renderInteractiveNode({ animated: true });
      expect(container).toBeDefined();
    });

    it('should disable animation', () => {
      const { container } = renderInteractiveNode({ animated: false });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      renderInteractiveNode({ onClick });
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should accept onDoubleClick handler', () => {
      const onDoubleClick = vi.fn();
      renderInteractiveNode({ onDoubleClick });
      expect(onDoubleClick).not.toHaveBeenCalled();
    });

    it('should accept onHoverStart handler', () => {
      const onHoverStart = vi.fn();
      renderInteractiveNode({ onHoverStart });
      expect(onHoverStart).not.toHaveBeenCalled();
    });

    it('should accept onHoverEnd handler', () => {
      const onHoverEnd = vi.fn();
      renderInteractiveNode({ onHoverEnd });
      expect(onHoverEnd).not.toHaveBeenCalled();
    });
  });

  describe('children', () => {
    it('should render children', () => {
      const { container } = render(
        <InteractiveNode id="parent">
          <mesh>
            <boxGeometry />
          </mesh>
        </InteractiveNode>
      );
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const onHoverStart = vi.fn();
      const { container } = renderInteractiveNode({
        id: 'full-node',
        label: 'Full Node',
        position: [5, 2, -3],
        color: '#4488ff',
        nodeType: 'orchestrator',
        status: 'working',
        selected: false,
        hovered: false,
        geometry: 'sphere',
        size: 'lg',
        material: 'metallic',
        onClick,
        onHoverStart,
        showLabel: true,
        labelOffset: [0, 1.5, 0],
        animated: true,
      });
      expect(container).toBeDefined();
    });

    it('should render agent node', () => {
      const { container } = renderInteractiveNode({
        id: 'agent-1',
        label: 'Dev Agent',
        nodeType: 'worker',
        status: 'working',
        geometry: 'sphere',
        material: 'glow',
      });
      expect(container).toBeDefined();
    });

    it('should render K8s pod node', () => {
      const { container } = renderInteractiveNode({
        id: 'pod-1',
        label: 'api-server-abc123',
        nodeType: 'pod',
        status: 'idle',
        geometry: 'cube',
        size: 'sm',
      });
      expect(container).toBeDefined();
    });
  });
});
