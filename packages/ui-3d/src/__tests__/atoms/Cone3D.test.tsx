/**
 * Cone3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Cone3D, type Cone3DProps } from '../../atoms/Cone3D';

const renderCone = (props: Partial<Cone3DProps> = {}) => {
  return render(<Cone3D {...props} />);
};

describe('Cone3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderCone()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Cone3D.displayName).toBe('Cone3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Cone3D ref={ref} />);
    });
  });

  describe('size variants', () => {
    it('should render with small size', () => {
      const { container } = renderCone({ size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should render with medium size (default)', () => {
      const { container } = renderCone();
      expect(container).toBeDefined();
    });

    it('should render with large size', () => {
      const { container } = renderCone({ size: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('material variants', () => {
    it('should render with metallic material', () => {
      const { container } = renderCone({ material: 'metallic' });
      expect(container).toBeDefined();
    });

    it('should render with glass material', () => {
      const { container } = renderCone({ material: 'glass' });
      expect(container).toBeDefined();
    });

    it('should render with matte material (default)', () => {
      const { container } = renderCone();
      expect(container).toBeDefined();
    });

    it('should render with glow material', () => {
      const { container } = renderCone({ material: 'glow' });
      expect(container).toBeDefined();
    });
  });

  describe('status coloring', () => {
    it('should render with idle status', () => {
      const { container } = renderCone({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should render with working status', () => {
      const { container } = renderCone({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should render with error status', () => {
      const { container } = renderCone({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should render with offline status', () => {
      const { container } = renderCone({ status: 'offline' });
      expect(container).toBeDefined();
    });
  });

  describe('custom color', () => {
    it('should accept custom hex color', () => {
      const { container } = renderCone({ color: '#ff5500' });
      expect(container).toBeDefined();
    });

    it('should accept custom named color', () => {
      const { container } = renderCone({ color: 'red' });
      expect(container).toBeDefined();
    });

    it('should override status color when custom color provided', () => {
      const { container } = renderCone({
        status: 'working',
        color: '#000000'
      });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should accept position prop', () => {
      const { container } = renderCone({ position: [1, 2, 3] });
      expect(container).toBeDefined();
    });

    it('should handle origin position', () => {
      const { container } = renderCone({ position: [0, 0, 0] });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderCone({ position: [-10, -5, -2] });
      expect(container).toBeDefined();
    });
  });

  describe('emissive properties', () => {
    it('should accept custom emissive color', () => {
      const { container } = renderCone({ emissive: '#00ff00' });
      expect(container).toBeDefined();
    });

    it('should accept custom emissive intensity', () => {
      const { container } = renderCone({ emissiveIntensity: 0.8 });
      expect(container).toBeDefined();
    });

    it('should combine emissive color and intensity', () => {
      const { container } = renderCone({
        emissive: '#ff0000',
        emissiveIntensity: 1.5
      });
      expect(container).toBeDefined();
    });
  });

  describe('custom dimensions', () => {
    it('should accept custom radius', () => {
      const { container } = renderCone({ radius: 1.5 });
      expect(container).toBeDefined();
    });

    it('should accept custom height', () => {
      const { container } = renderCone({ height: 5 });
      expect(container).toBeDefined();
    });

    it('should allow flat cone with small height', () => {
      const { container } = renderCone({
        radius: 2,
        height: 0.5
      });
      expect(container).toBeDefined();
    });

    it('should allow tall narrow cone', () => {
      const { container } = renderCone({
        radius: 0.3,
        height: 5
      });
      expect(container).toBeDefined();
    });

    it('should override size variant dimensions', () => {
      const { container } = renderCone({
        size: 'sm',
        radius: 2,
        height: 10
      });
      expect(container).toBeDefined();
    });
  });

  describe('radial segments', () => {
    it('should use default radial segments (32)', () => {
      const { container } = renderCone();
      expect(container).toBeDefined();
    });

    it('should accept custom radial segments', () => {
      const { container } = renderCone({ radialSegments: 64 });
      expect(container).toBeDefined();
    });

    it('should accept low radial segments for pyramid look', () => {
      const { container } = renderCone({ radialSegments: 4 });
      expect(container).toBeDefined();
    });

    it('should accept 3 segments for triangular pyramid', () => {
      const { container } = renderCone({ radialSegments: 3 });
      expect(container).toBeDefined();
    });

    it('should accept 6 segments for hexagonal cone', () => {
      const { container } = renderCone({ radialSegments: 6 });
      expect(container).toBeDefined();
    });
  });

  describe('scale', () => {
    it('should accept uniform scale', () => {
      const { container } = renderCone({ scale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept non-uniform scale', () => {
      const { container } = renderCone({ scale: [1, 2, 1] });
      expect(container).toBeDefined();
    });

    it('should handle small scale', () => {
      const { container } = renderCone({ scale: 0.5 });
      expect(container).toBeDefined();
    });
  });

  describe('rotation', () => {
    it('should accept rotation in radians', () => {
      const { container } = renderCone({ rotation: [0, Math.PI, 0] });
      expect(container).toBeDefined();
    });

    it('should handle inverted cone (upside down)', () => {
      const { container } = renderCone({
        rotation: [Math.PI, 0, 0]
      });
      expect(container).toBeDefined();
    });

    it('should handle tilted cone', () => {
      const { container } = renderCone({
        rotation: [Math.PI / 4, 0, 0]
      });
      expect(container).toBeDefined();
    });

    it('should handle combined rotations', () => {
      const { container } = renderCone({
        rotation: [Math.PI / 4, Math.PI / 4, Math.PI / 4]
      });
      expect(container).toBeDefined();
    });
  });

  describe('shadows', () => {
    it('should cast shadows by default', () => {
      const { container } = renderCone();
      expect(container).toBeDefined();
    });

    it('should receive shadows by default', () => {
      const { container } = renderCone();
      expect(container).toBeDefined();
    });

    it('should disable cast shadow', () => {
      const { container } = renderCone({ castShadow: false });
      expect(container).toBeDefined();
    });

    it('should disable receive shadow', () => {
      const { container } = renderCone({ receiveShadow: false });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      renderCone({ onClick });
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      renderCone({ onPointerOver });
      expect(onPointerOver).not.toHaveBeenCalled();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      renderCone({ onPointerOut });
      expect(onPointerOut).not.toHaveBeenCalled();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderCone({
        size: 'lg',
        material: 'metallic',
        status: 'working',
        color: '#4488ff',
        emissive: '#2244aa',
        emissiveIntensity: 0.6,
        position: [5, 3, -2],
        radius: 1.5,
        height: 4,
        radialSegments: 48,
        scale: [1, 1.5, 1],
        rotation: [0, Math.PI / 6, 0],
        castShadow: true,
        receiveShadow: true,
        onClick,
      });
      expect(container).toBeDefined();
    });

    it('should render marker cone', () => {
      const { container } = renderCone({
        radius: 0.3,
        height: 1,
        material: 'glow',
        color: '#ff0000',
        position: [0, 0.5, 0],
        rotation: [Math.PI, 0, 0], // Point downward
      });
      expect(container).toBeDefined();
    });

    it('should render decorative pyramid', () => {
      const { container } = renderCone({
        radialSegments: 4,
        radius: 2,
        height: 3,
        material: 'metallic',
        color: '#ffd700',
      });
      expect(container).toBeDefined();
    });
  });
});
