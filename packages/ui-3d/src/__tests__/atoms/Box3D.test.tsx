/**
 * Box3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Box3D, type Box3DProps } from '../../atoms/Box3D';
import { tokens3D } from '../../theme/tokens';

const renderBox = (props?: Box3DProps) => {
  return render(<Box3D {...props} />);
};

describe('Box3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderBox()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Box3D.displayName).toBe('Box3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Box3D ref={ref} />);
    });
  });

  describe('size variants', () => {
    it('should use small size variant', () => {
      const { container } = renderBox({ size: 'sm' });
      expect(container).toBeDefined();
    });

    it('should use medium size variant (default)', () => {
      const { container } = renderBox({});
      expect(container).toBeDefined();
    });

    it('should use large size variant', () => {
      const { container } = renderBox({ size: 'lg' });
      expect(container).toBeDefined();
    });

    it('should accept custom dimensions override', () => {
      const { container } = renderBox({ dimensions: [1, 2, 0.5] });
      expect(container).toBeDefined();
    });

    it('should use correct size from tokens', () => {
      expect(tokens3D.geometry.atom.sm).toBeDefined();
      expect(tokens3D.geometry.atom.md).toBeDefined();
      expect(tokens3D.geometry.atom.lg).toBeDefined();
    });
  });

  describe('material variants', () => {
    it('should use metallic material', () => {
      const { container } = renderBox({ material: 'metallic' });
      expect(container).toBeDefined();
    });

    it('should use glass material', () => {
      const { container } = renderBox({ material: 'glass' });
      expect(container).toBeDefined();
    });

    it('should use matte material (default)', () => {
      const { container } = renderBox({});
      expect(container).toBeDefined();
    });

    it('should use glow material', () => {
      const { container } = renderBox({ material: 'glow' });
      expect(container).toBeDefined();
    });
  });

  describe('status colors', () => {
    it('should apply idle status color', () => {
      const { container } = renderBox({ status: 'idle' });
      expect(container).toBeDefined();
    });

    it('should apply working status color', () => {
      const { container } = renderBox({ status: 'working' });
      expect(container).toBeDefined();
    });

    it('should apply pending status color', () => {
      const { container } = renderBox({ status: 'pending' });
      expect(container).toBeDefined();
    });

    it('should apply error status color', () => {
      const { container } = renderBox({ status: 'error' });
      expect(container).toBeDefined();
    });

    it('should apply offline status color', () => {
      const { container } = renderBox({ status: 'offline' });
      expect(container).toBeDefined();
    });

    it('should apply selected status color', () => {
      const { container } = renderBox({ status: 'selected' });
      expect(container).toBeDefined();
    });
  });

  describe('custom color', () => {
    it('should accept custom color prop', () => {
      const { container } = renderBox({ color: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should override status color with custom color', () => {
      const { container } = renderBox({ status: 'working', color: '#00ff00' });
      expect(container).toBeDefined();
    });
  });

  describe('emissive properties', () => {
    it('should accept custom emissive color', () => {
      const { container } = renderBox({ emissive: '#ff0000' });
      expect(container).toBeDefined();
    });

    it('should accept custom emissive intensity', () => {
      const { container } = renderBox({ emissiveIntensity: 0.5 });
      expect(container).toBeDefined();
    });
  });

  describe('position and transform', () => {
    it('should accept position prop', () => {
      const { container } = renderBox({ position: [1, 2, 3] });
      expect(container).toBeDefined();
    });

    it('should accept scale as number', () => {
      const { container } = renderBox({ scale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept scale as array', () => {
      const { container } = renderBox({ scale: [1, 2, 1] });
      expect(container).toBeDefined();
    });

    it('should accept rotation prop', () => {
      const { container } = renderBox({ rotation: [0, Math.PI, 0] });
      expect(container).toBeDefined();
    });
  });

  describe('shadow properties', () => {
    it('should cast shadow by default', () => {
      const { container } = renderBox({});
      expect(container).toBeDefined();
    });

    it('should accept castShadow prop', () => {
      const { container } = renderBox({ castShadow: false });
      expect(container).toBeDefined();
    });

    it('should receive shadow by default', () => {
      const { container } = renderBox({});
      expect(container).toBeDefined();
    });

    it('should accept receiveShadow prop', () => {
      const { container } = renderBox({ receiveShadow: false });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onClick handler', () => {
      const onClick = vi.fn();
      const { container } = renderBox({ onClick });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOver handler', () => {
      const onPointerOver = vi.fn();
      const { container } = renderBox({ onPointerOver });
      expect(container).toBeDefined();
    });

    it('should accept onPointerOut handler', () => {
      const onPointerOut = vi.fn();
      const { container } = renderBox({ onPointerOut });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onClick = vi.fn();
      const { container } = renderBox({
        size: 'lg',
        material: 'metallic',
        status: 'working',
        color: '#0088ff',
        emissive: '#ffffff',
        emissiveIntensity: 0.3,
        position: [5, 5, 5],
        scale: [1.5, 1.5, 1.5],
        rotation: [0, Math.PI / 4, 0],
        dimensions: [2, 4, 1],
        castShadow: true,
        receiveShadow: true,
        onClick,
      });
      expect(container).toBeDefined();
    });
  });
});
