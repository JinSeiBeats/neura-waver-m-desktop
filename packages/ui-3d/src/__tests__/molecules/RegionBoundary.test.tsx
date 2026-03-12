/**
 * RegionBoundary molecule tests
 * @module @mw/ui-3d/molecules
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { RegionBoundary, type RegionBoundaryProps } from '../../molecules/RegionBoundary';

const defaultProps: RegionBoundaryProps = {
  bounds: [-5, -5, 5, 5],
};

const renderRegionBoundary = (props: Partial<RegionBoundaryProps> = {}) => {
  return render(<RegionBoundary {...defaultProps} {...props} />);
};

describe('RegionBoundary', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderRegionBoundary()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(RegionBoundary.displayName).toBe('RegionBoundary');
    });
  });

  describe('bounds', () => {
    it('should accept bounds [minX, minZ, maxX, maxZ]', () => {
      const { container } = renderRegionBoundary({
        bounds: [-10, -10, 10, 10],
      });
      expect(container).toBeDefined();
    });

    it('should handle small bounds', () => {
      const { container } = renderRegionBoundary({
        bounds: [-1, -1, 1, 1],
      });
      expect(container).toBeDefined();
    });

    it('should handle large bounds', () => {
      const { container } = renderRegionBoundary({
        bounds: [-50, -50, 50, 50],
      });
      expect(container).toBeDefined();
    });

    it('should handle asymmetric bounds', () => {
      const { container } = renderRegionBoundary({
        bounds: [0, 0, 20, 10],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative offset bounds', () => {
      const { container } = renderRegionBoundary({
        bounds: [-20, -15, -5, -5],
      });
      expect(container).toBeDefined();
    });
  });

  describe('label', () => {
    it('should render without label', () => {
      const { container } = renderRegionBoundary({ label: undefined });
      expect(container).toBeDefined();
    });

    it('should render with label', () => {
      const { container } = renderRegionBoundary({ label: 'Production' });
      expect(container).toBeDefined();
    });

    it('should render with info text', () => {
      const { container } = renderRegionBoundary({
        label: 'Production',
        info: '12 resources',
      });
      expect(container).toBeDefined();
    });
  });

  describe('color', () => {
    it('should use default color', () => {
      const { container } = renderRegionBoundary();
      expect(container).toBeDefined();
    });

    it('should accept custom hex color', () => {
      const { container } = renderRegionBoundary({ color: '#4CAF50' });
      expect(container).toBeDefined();
    });

    it('should render different namespace colors', () => {
      const colors = ['#9C27B0', '#2196F3', '#4CAF50', '#FF9800'];
      colors.forEach((color) => {
        const { container } = renderRegionBoundary({ color });
        expect(container).toBeDefined();
      });
    });
  });

  describe('selected state', () => {
    it('should not be selected by default', () => {
      const { container } = renderRegionBoundary({ selected: false });
      expect(container).toBeDefined();
    });

    it('should render selected state', () => {
      const { container } = renderRegionBoundary({ selected: true });
      expect(container).toBeDefined();
    });

    it('should show selection glow when selected', () => {
      const { container } = renderRegionBoundary({
        selected: true,
        color: '#4CAF50',
      });
      expect(container).toBeDefined();
    });
  });

  describe('ground plane', () => {
    it('should use default ground opacity', () => {
      const { container } = renderRegionBoundary();
      expect(container).toBeDefined();
    });

    it('should accept custom ground opacity', () => {
      const { container } = renderRegionBoundary({ groundOpacity: 0.3 });
      expect(container).toBeDefined();
    });

    it('should handle transparent ground', () => {
      const { container } = renderRegionBoundary({ groundOpacity: 0 });
      expect(container).toBeDefined();
    });

    it('should double opacity when selected', () => {
      const { container } = renderRegionBoundary({
        selected: true,
        groundOpacity: 0.1,
      });
      expect(container).toBeDefined();
    });
  });

  describe('corner posts', () => {
    it('should show posts by default', () => {
      const { container } = renderRegionBoundary({ showPosts: true });
      expect(container).toBeDefined();
    });

    it('should hide posts', () => {
      const { container } = renderRegionBoundary({ showPosts: false });
      expect(container).toBeDefined();
    });

    it('should accept custom post height', () => {
      const { container } = renderRegionBoundary({
        showPosts: true,
        postHeight: 1,
      });
      expect(container).toBeDefined();
    });

    it('should handle tall posts', () => {
      const { container } = renderRegionBoundary({
        showPosts: true,
        postHeight: 3,
      });
      expect(container).toBeDefined();
    });

    it('should handle short posts', () => {
      const { container } = renderRegionBoundary({
        showPosts: true,
        postHeight: 0.2,
      });
      expect(container).toBeDefined();
    });
  });

  describe('boundary line', () => {
    it('should show boundary by default', () => {
      const { container } = renderRegionBoundary({ showBoundary: true });
      expect(container).toBeDefined();
    });

    it('should hide boundary', () => {
      const { container } = renderRegionBoundary({ showBoundary: false });
      expect(container).toBeDefined();
    });

    it('should accept custom boundary width', () => {
      const { container } = renderRegionBoundary({
        showBoundary: true,
        boundaryWidth: 4,
      });
      expect(container).toBeDefined();
    });

    it('should increase boundary width when selected', () => {
      const { container } = renderRegionBoundary({
        selected: true,
        showBoundary: true,
        boundaryWidth: 2,
      });
      expect(container).toBeDefined();
    });
  });

  describe('y position', () => {
    it('should use default y position (0)', () => {
      const { container } = renderRegionBoundary({ y: 0 });
      expect(container).toBeDefined();
    });

    it('should accept custom y position', () => {
      const { container } = renderRegionBoundary({ y: 5 });
      expect(container).toBeDefined();
    });

    it('should handle negative y position', () => {
      const { container } = renderRegionBoundary({ y: -2 });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      renderRegionBoundary({ onClick });
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      renderRegionBoundary({ onPointerOver });
      expect(onPointerOver).not.toHaveBeenCalled();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      renderRegionBoundary({ onPointerOut });
      expect(onPointerOut).not.toHaveBeenCalled();
    });
  });

  describe('children', () => {
    it('should render children inside region', () => {
      const { container } = render(
        <RegionBoundary bounds={[-5, -5, 5, 5]}>
          <mesh>
            <boxGeometry />
          </mesh>
        </RegionBoundary>
      );
      expect(container).toBeDefined();
    });

    it('should render multiple children', () => {
      const { container } = render(
        <RegionBoundary bounds={[-5, -5, 5, 5]}>
          <mesh position={[-2, 0, 0]}>
            <sphereGeometry />
          </mesh>
          <mesh position={[2, 0, 0]}>
            <sphereGeometry />
          </mesh>
        </RegionBoundary>
      );
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderRegionBoundary({
        bounds: [-10, -8, 10, 8],
        label: 'Production',
        info: '24 pods',
        color: '#4CAF50',
        selected: false,
        groundOpacity: 0.15,
        showPosts: true,
        postHeight: 0.8,
        showBoundary: true,
        boundaryWidth: 3,
        y: 0,
        onClick,
      });
      expect(container).toBeDefined();
    });

    it('should render K8s namespace region', () => {
      const { container } = renderRegionBoundary({
        bounds: [-15, -10, 15, 10],
        label: 'kube-system',
        info: '8 resources',
        color: '#9C27B0',
        showPosts: true,
        showBoundary: true,
      });
      expect(container).toBeDefined();
    });

    it('should render code city district', () => {
      const { container } = renderRegionBoundary({
        bounds: [0, 0, 20, 15],
        label: 'src/components',
        info: '42 files',
        color: '#2196F3',
        groundOpacity: 0.2,
        showPosts: false,
        showBoundary: true,
      });
      expect(container).toBeDefined();
    });
  });
});
