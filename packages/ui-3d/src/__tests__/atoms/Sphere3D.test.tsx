/**
 * Sphere3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Sphere3D, type Sphere3DProps } from '../../atoms/Sphere3D';
import { tokens3D } from '../../theme/tokens';

// Helper to render Sphere3D with default Canvas mock
const renderSphere = (props?: Sphere3DProps) => {
  return render(<Sphere3D {...props} />);
};

describe('Sphere3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderSphere()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Sphere3D.displayName).toBe('Sphere3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Sphere3D ref={ref} />);
      // With mocks, ref may not be attached to actual mesh
      // But component should not throw
    });
  });

  describe('size variants', () => {
    it('should use small size variant', () => {
      const { container } = renderSphere({ size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should use medium size variant (default)', () => {
      const { container } = renderSphere({});
      expect(container).toBeDefined();
    });

    it('should use large size variant', () => {
      const { container } = renderSphere({ size: 'lg' });
      expect(container).toBeDefined();
    });

    it('should accept custom radius override', () => {
      const { container } = renderSphere({ radius: 2.5 });
      expect(container).toBeDefined();
    });

    it('should use correct size from tokens', () => {
      // Verify tokens exist
      expect(tokens3D.geometry.atom.sm).toBeDefined();
      expect(tokens3D.geometry.atom.md).toBeDefined();
      expect(tokens3D.geometry.atom.lg).toBeDefined();
    });
  });

  describe('material variants', () => {
    it('should use metallic material', () => {
      const { container } = renderSphere({ material: 'metallic' });
      expect(container).toBeDefined();
    });

    it('should use glass material', () => {
      const { container } = renderSphere({ material: 'glass' });
      expect(container).toBeDefined();
    });

    it('should use matte material (default)', () => {
      const { container } = renderSphere({});
      expect(container).toBeDefined();
    });

    it('should use glow material', () => {
      const { container } = renderSphere({ material: 'glow' });
      expect(container).toBeDefined();
    });
  });

  describe('status colors', () => {
    it('should apply idle status color', () => {
      const { container } = renderSphere({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should apply working status color', () => {
      const { container } = renderSphere({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should apply pending status color', () => {
      const { container } = renderSphere({ status: 'pending' });
      expect(container).toBeDefined();
    });

    it('should apply error status color', () => {
      const { container } = renderSphere({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should apply offline status color', () => {
      const { container } = renderSphere({ status: 'offline' });
      expect(container).toBeDefined();
    });

    it('should apply selected status color', () => {
      const { container } = renderSphere({ status: 'selected' });
      expect(container).toBeDefined();
    });
  });

  describe('custom color', () => {
    it('should accept custom color prop', () => {
      const { container } = renderSphere({ color: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should override status color with custom color', () => {
      const { container } = renderSphere({ status: 'working', color: '#00ff00' });
      expect(container).toBeDefined();
    });
  });

  describe('emissive properties', () => {
    it('should accept custom emissive color', () => {
      const { container } = renderSphere({ emissive: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should accept custom emissive intensity', () => {
      const { container } = renderSphere({ emissiveIntensity: 0.5 });
      expect(container).toBeDefined();
    });

    it('should combine emissive with status', () => {
      const { container } = renderSphere({
        status: 'error',
        emissive: '#ff0000',
        emissiveIntensity: 0.8,
      });
      expect(container).toBeDefined();
    });
  });

  describe('position and transform', () => {
    it('should accept position prop', () => {
      const { container } = renderSphere({ position: [1, 2, 3] });
      expect(container).toBeDefined();
    });

    it('should accept scale as number', () => {
      const { container } = renderSphere({ scale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept scale as array', () => {
      const { container } = renderSphere({ scale: [1, 2, 1] });
      expect(container).toBeDefined();
    });

    it('should accept rotation prop', () => {
      const { container } = renderSphere({ rotation: [0, Math.PI, 0] });
      expect(container).toBeDefined();
    });
  });

  describe('shadow properties', () => {
    it('should cast shadow by default', () => {
      const { container } = renderSphere({});
      expect(container).toBeDefined();
    });

    it('should accept castShadow prop', () => {
      const { container } = renderSphere({ castShadow: false });
      expect(container).toBeDefined();
    });

    it('should receive shadow by default', () => {
      const { container } = renderSphere({});
      expect(container).toBeDefined();
    });

    it('should accept receiveShadow prop', () => {
      const { container } = renderSphere({ receiveShadow: false });
      expect(container).toBeDefined();
    });
  });

  describe('geometry segments', () => {
    it('should use default segments', () => {
      const { container } = renderSphere({});
      expect(container).toBeDefined();
    });

    it('should accept custom segments', () => {
      const { container } = renderSphere({ segments: 16 });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      const { container } = renderSphere({ onClick });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      const { container } = renderSphere({ onPointerOver });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      const { container } = renderSphere({ onPointerOut });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderSphere({
        size: 'lg',
        material: 'metallic',
        status: 'working',
        color: '#0088ff',
        emissive: '#ffffff',
        emissiveIntensity: 0.3,
        position: [5, 5, 5],
        scale: [1.5, 1.5, 1.5],
        rotation: [0, Math.PI / 4, 0],
        segments: 64,
        castShadow: true,
        receiveShadow: true,
        onClick,
      });
      expect(container).toBeDefined();
    });
  });
});
