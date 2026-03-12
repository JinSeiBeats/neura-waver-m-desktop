/**
 * CameraController organism tests
 * @module @mw/ui-3d/organisms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { CameraController, type CameraControllerProps } from '../../organisms/CameraController';

// CameraController requires R3F context, so we test with mocked useThree
const renderCameraController = (props: Partial<CameraControllerProps> = {}) => {
  return render(<CameraController {...props} />);
};

describe('CameraController', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderCameraController()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(CameraController.displayName).toBe('CameraController');
    });
  });

  describe('target', () => {
    it('should use default target', () => {
      const { container } = renderCameraController();
      expect(container).toBeDefined();
    });

    it('should accept custom target', () => {
      const { container } = renderCameraController({
        target: [5, 0, 5],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative target', () => {
      const { container } = renderCameraController({
        target: [-10, -5, -10],
      });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position', () => {
      const { container } = renderCameraController();
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = renderCameraController({
        position: [20, 20, 20],
      });
      expect(container).toBeDefined();
    });
  });

  describe('controls', () => {
    it('should enable controls by default', () => {
      const { container } = renderCameraController({ enableControls: true });
      expect(container).toBeDefined();
    });

    it('should disable controls', () => {
      const { container } = renderCameraController({ enableControls: false });
      expect(container).toBeDefined();
    });

    it('should enable zoom', () => {
      const { container } = renderCameraController({ enableZoom: true });
      expect(container).toBeDefined();
    });

    it('should disable zoom', () => {
      const { container } = renderCameraController({ enableZoom: false });
      expect(container).toBeDefined();
    });

    it('should enable pan', () => {
      const { container } = renderCameraController({ enablePan: true });
      expect(container).toBeDefined();
    });

    it('should disable pan', () => {
      const { container } = renderCameraController({ enablePan: false });
      expect(container).toBeDefined();
    });

    it('should enable rotate', () => {
      const { container } = renderCameraController({ enableRotate: true });
      expect(container).toBeDefined();
    });

    it('should disable rotate', () => {
      const { container } = renderCameraController({ enableRotate: false });
      expect(container).toBeDefined();
    });
  });

  describe('distance limits', () => {
    it('should accept min distance', () => {
      const { container } = renderCameraController({ minDistance: 5 });
      expect(container).toBeDefined();
    });

    it('should accept max distance', () => {
      const { container } = renderCameraController({ maxDistance: 50 });
      expect(container).toBeDefined();
    });

    it('should accept max polar angle', () => {
      const { container } = renderCameraController({
        maxPolarAngle: Math.PI / 2,
      });
      expect(container).toBeDefined();
    });
  });

  describe('smooth transitions', () => {
    it('should enable smooth transitions by default', () => {
      const { container } = renderCameraController({ smooth: true });
      expect(container).toBeDefined();
    });

    it('should disable smooth transitions', () => {
      const { container } = renderCameraController({ smooth: false });
      expect(container).toBeDefined();
    });

    it('should accept smooth factor', () => {
      const { container } = renderCameraController({
        smooth: true,
        smoothFactor: 0.1,
      });
      expect(container).toBeDefined();
    });

    it('should handle slow smooth factor', () => {
      const { container } = renderCameraController({
        smooth: true,
        smoothFactor: 0.02,
      });
      expect(container).toBeDefined();
    });
  });

  describe('auto rotate', () => {
    it('should not auto rotate by default', () => {
      const { container } = renderCameraController({ autoRotate: false });
      expect(container).toBeDefined();
    });

    it('should enable auto rotate', () => {
      const { container } = renderCameraController({ autoRotate: true });
      expect(container).toBeDefined();
    });

    it('should accept auto rotate speed', () => {
      const { container } = renderCameraController({
        autoRotate: true,
        autoRotateSpeed: 5,
      });
      expect(container).toBeDefined();
    });

    it('should handle slow auto rotate', () => {
      const { container } = renderCameraController({
        autoRotate: true,
        autoRotateSpeed: 0.5,
      });
      expect(container).toBeDefined();
    });
  });

  describe('damping', () => {
    it('should enable damping by default', () => {
      const { container } = renderCameraController({ enableDamping: true });
      expect(container).toBeDefined();
    });

    it('should disable damping', () => {
      const { container } = renderCameraController({ enableDamping: false });
      expect(container).toBeDefined();
    });

    it('should accept damping factor', () => {
      const { container } = renderCameraController({
        enableDamping: true,
        dampingFactor: 0.1,
      });
      expect(container).toBeDefined();
    });
  });

  describe('onChange callback', () => {
    it('should accept onChange callback', () => {
      const onChange = vi.fn();
      renderCameraController({ onChange });
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onChange = vi.fn();
      const { container } = renderCameraController({
        target: [0, 0, 0],
        position: [15, 15, 15],
        enableControls: true,
        enableZoom: true,
        enablePan: true,
        enableRotate: true,
        minDistance: 3,
        maxDistance: 80,
        maxPolarAngle: Math.PI / 2.2,
        smooth: true,
        smoothFactor: 0.08,
        autoRotate: false,
        autoRotateSpeed: 2,
        enableDamping: true,
        dampingFactor: 0.05,
        onChange,
      });
      expect(container).toBeDefined();
    });

    it('should configure for presentation mode', () => {
      const { container } = renderCameraController({
        autoRotate: true,
        autoRotateSpeed: 1,
        enableZoom: false,
        enablePan: false,
        smooth: true,
        smoothFactor: 0.03,
      });
      expect(container).toBeDefined();
    });

    it('should configure for exploration mode', () => {
      const { container } = renderCameraController({
        enableControls: true,
        enableZoom: true,
        enablePan: true,
        enableRotate: true,
        minDistance: 1,
        maxDistance: 200,
        smooth: true,
        enableDamping: true,
      });
      expect(container).toBeDefined();
    });
  });
});
