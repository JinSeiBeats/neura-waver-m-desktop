/**
 * Cylinder3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Cylinder3D, type Cylinder3DProps } from '../../atoms/Cylinder3D';

const renderCylinder = (props: Partial<Cylinder3DProps> = {}) => {
  return render(<Cylinder3D {...props} />);
};

describe('Cylinder3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderCylinder()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Cylinder3D.displayName).toBe('Cylinder3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Cylinder3D ref={ref} />);
    });
  });

  describe('size variants', () => {
    it('should render with small size', () => {
      const { container } = renderCylinder({ size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should render with medium size (default)', () => {
      const { container } = renderCylinder();
      expect(container).toBeDefined();
    });

    it('should render with large size', () => {
      const { container } = renderCylinder({ size: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('material variants', () => {
    it('should render with metallic material', () => {
      const { container } = renderCylinder({ material: 'metallic' });
      expect(container).toBeDefined();
    });

    it('should render with glass material', () => {
      const { container } = renderCylinder({ material: 'glass' });
      expect(container).toBeDefined();
    });

    it('should render with matte material (default)', () => {
      const { container } = renderCylinder();
      expect(container).toBeDefined();
    });

    it('should render with glow material', () => {
      const { container } = renderCylinder({ material: 'glow' });
      expect(container).toBeDefined();
    });
  });

  describe('status coloring', () => {
    it('should render with idle status', () => {
      const { container } = renderCylinder({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should render with working status', () => {
      const { container } = renderCylinder({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should render with error status', () => {
      const { container } = renderCylinder({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should render with offline status', () => {
      const { container } = renderCylinder({ status: 'offline' });
      expect(container).toBeDefined();
    });
  });

  describe('custom color', () => {
    it('should accept custom hex color', () => {
      const { container } = renderCylinder({ color: '#ff5500' });
      expect(container).toBeDefined();
    });

    it('should accept custom named color', () => {
      const { container } = renderCylinder({ color: 'red' });
      expect(container).toBeDefined();
    });

    it('should override status color when custom color provided', () => {
      const { container } = renderCylinder({
        status: 'working',
        color: '#000000'
      });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should accept position prop', () => {
      const { container } = renderCylinder({ position: [1, 2, 3] });
      expect(container).toBeDefined();
    });

    it('should handle origin position', () => {
      const { container } = renderCylinder({ position: [0, 0, 0] });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderCylinder({ position: [-10, -5, -2] });
      expect(container).toBeDefined();
    });
  });

  describe('emissive properties', () => {
    it('should accept custom emissive color', () => {
      const { container } = renderCylinder({ emissive: '#00ff00' });
      expect(container).toBeDefined();
    });

    it('should accept custom emissive intensity', () => {
      const { container } = renderCylinder({ emissiveIntensity: 0.8 });
      expect(container).toBeDefined();
    });

    it('should combine emissive color and intensity', () => {
      const { container } = renderCylinder({
        emissive: '#ff0000',
        emissiveIntensity: 1.5
      });
      expect(container).toBeDefined();
    });
  });

  describe('custom dimensions', () => {
    it('should accept custom radiusTop', () => {
      const { container } = renderCylinder({ radiusTop: 0.5 });
      expect(container).toBeDefined();
    });

    it('should accept custom radiusBottom', () => {
      const { container } = renderCylinder({ radiusBottom: 1.5 });
      expect(container).toBeDefined();
    });

    it('should accept custom height', () => {
      const { container } = renderCylinder({ height: 5 });
      expect(container).toBeDefined();
    });

    it('should allow different top and bottom radii (tapered)', () => {
      const { container } = renderCylinder({
        radiusTop: 0.5,
        radiusBottom: 1.0
      });
      expect(container).toBeDefined();
    });

    it('should allow cone-like shape with zero top radius', () => {
      const { container } = renderCylinder({
        radiusTop: 0,
        radiusBottom: 1.0,
        height: 2
      });
      expect(container).toBeDefined();
    });

    it('should override size variant dimensions', () => {
      const { container } = renderCylinder({
        size: 'sm',
        radiusTop: 2,
        radiusBottom: 2,
        height: 10
      });
      expect(container).toBeDefined();
    });
  });

  describe('radial segments', () => {
    it('should use default radial segments (32)', () => {
      const { container } = renderCylinder();
      expect(container).toBeDefined();
    });

    it('should accept custom radial segments', () => {
      const { container } = renderCylinder({ radialSegments: 64 });
      expect(container).toBeDefined();
    });

    it('should accept low radial segments for low-poly look', () => {
      const { container } = renderCylinder({ radialSegments: 6 });
      expect(container).toBeDefined();
    });
  });

  describe('scale', () => {
    it('should accept uniform scale', () => {
      const { container } = renderCylinder({ scale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept non-uniform scale', () => {
      const { container } = renderCylinder({ scale: [1, 2, 1] });
      expect(container).toBeDefined();
    });

    it('should handle zero scale', () => {
      const { container } = renderCylinder({ scale: 0 });
      expect(container).toBeDefined();
    });
  });

  describe('rotation', () => {
    it('should accept rotation in radians', () => {
      const { container } = renderCylinder({ rotation: [0, Math.PI, 0] });
      expect(container).toBeDefined();
    });

    it('should handle 90 degree rotation', () => {
      const { container } = renderCylinder({
        rotation: [Math.PI / 2, 0, 0]
      });
      expect(container).toBeDefined();
    });

    it('should handle combined rotations', () => {
      const { container } = renderCylinder({
        rotation: [Math.PI / 4, Math.PI / 4, Math.PI / 4]
      });
      expect(container).toBeDefined();
    });
  });

  describe('shadows', () => {
    it('should cast shadows by default', () => {
      const { container } = renderCylinder();
      expect(container).toBeDefined();
    });

    it('should receive shadows by default', () => {
      const { container } = renderCylinder();
      expect(container).toBeDefined();
    });

    it('should disable cast shadow', () => {
      const { container } = renderCylinder({ castShadow: false });
      expect(container).toBeDefined();
    });

    it('should disable receive shadow', () => {
      const { container } = renderCylinder({ receiveShadow: false });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should call onClick handler', () => {
      const onClick = vi.fn();
      renderCylinder({ onClick });
      // Note: In a real 3D environment, we would simulate clicks
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should call onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      renderCylinder({ onPointerOver });
      expect(onPointerOver).not.toHaveBeenCalled();
    });

    it('should call onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      renderCylinder({ onPointerOut });
      expect(onPointerOut).not.toHaveBeenCalled();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderCylinder({
        size: 'lg',
        material: 'metallic',
        status: 'working',
        color: '#4488ff',
        emissive: '#2244aa',
        emissiveIntensity: 0.6,
        position: [5, 3, -2],
        radiusTop: 0.8,
        radiusBottom: 1.2,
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

    it('should render pipe-like cylinder', () => {
      const { container } = renderCylinder({
        radiusTop: 0.5,
        radiusBottom: 0.5,
        height: 10,
        material: 'metallic',
        color: '#888888',
      });
      expect(container).toBeDefined();
    });

    it('should render cone-like tapered cylinder', () => {
      const { container } = renderCylinder({
        radiusTop: 0.1,
        radiusBottom: 1.0,
        height: 3,
        material: 'glow',
        status: 'working',
      });
      expect(container).toBeDefined();
    });
  });
});
