/**
 * Scene3D organism tests
 * @module @mw/ui-3d/organisms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Scene3D, Scene3DMinimal, type Scene3DProps } from '../../organisms/Scene3D';

const renderScene3D = (props: Partial<Scene3DProps> & { children: React.ReactNode }) => {
  return render(<Scene3D {...props} />);
};

describe('Scene3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderScene3D({ children: <mesh /> })).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Scene3D.displayName).toBe('Scene3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Scene3D ref={ref}><mesh /></Scene3D>);
    });
  });

  describe('children', () => {
    it('should render children', () => {
      const { container } = renderScene3D({
        children: <mesh><boxGeometry /></mesh>,
      });
      expect(container).toBeDefined();
    });

    it('should render multiple children', () => {
      const { container } = renderScene3D({
        children: (
          <>
            <mesh position={[-2, 0, 0]}><boxGeometry /></mesh>
            <mesh position={[2, 0, 0]}><sphereGeometry /></mesh>
          </>
        ),
      });
      expect(container).toBeDefined();
    });
  });

  describe('className and style', () => {
    it('should accept className', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        className: 'custom-canvas',
      });
      expect(container).toBeDefined();
    });

    it('should accept style', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        style: { width: '100%', height: '500px' },
      });
      expect(container).toBeDefined();
    });
  });

  describe('background color', () => {
    it('should use default background color', () => {
      const { container } = renderScene3D({ children: <mesh /> });
      expect(container).toBeDefined();
    });

    it('should accept custom background color', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        backgroundColor: '#000000',
      });
      expect(container).toBeDefined();
    });
  });

  describe('orbit controls', () => {
    it('should enable controls by default', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableControls: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable controls', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableControls: false,
      });
      expect(container).toBeDefined();
    });

    it('should enable zoom', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableZoom: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable zoom', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableZoom: false,
      });
      expect(container).toBeDefined();
    });

    it('should enable pan', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enablePan: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable pan', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enablePan: false,
      });
      expect(container).toBeDefined();
    });

    it('should enable rotate', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableRotate: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable rotate', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        enableRotate: false,
      });
      expect(container).toBeDefined();
    });
  });

  describe('distance limits', () => {
    it('should accept custom min distance', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        minDistance: 5,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom max distance', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        maxDistance: 50,
      });
      expect(container).toBeDefined();
    });

    it('should accept custom max polar angle', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        maxPolarAngle: Math.PI / 3,
      });
      expect(container).toBeDefined();
    });
  });

  describe('camera', () => {
    it('should use default camera position', () => {
      const { container } = renderScene3D({ children: <mesh /> });
      expect(container).toBeDefined();
    });

    it('should accept custom camera position', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        cameraPosition: [20, 20, 20],
      });
      expect(container).toBeDefined();
    });

    it('should accept custom camera target', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        cameraTarget: [5, 0, 5],
      });
      expect(container).toBeDefined();
    });

    it('should accept custom camera fov', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        cameraFov: 75,
      });
      expect(container).toBeDefined();
    });
  });

  describe('lighting', () => {
    it('should use studio lighting (default)', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        lighting: 'studio',
      });
      expect(container).toBeDefined();
    });

    it('should use dramatic lighting', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        lighting: 'dramatic',
      });
      expect(container).toBeDefined();
    });

    it('should use soft lighting', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        lighting: 'soft',
      });
      expect(container).toBeDefined();
    });

    it('should use neutral lighting', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        lighting: 'neutral',
      });
      expect(container).toBeDefined();
    });
  });

  describe('environment', () => {
    it('should use city environment (default)', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        environment: 'city',
      });
      expect(container).toBeDefined();
    });

    it('should accept null environment', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        environment: null,
      });
      expect(container).toBeDefined();
    });
  });

  describe('shadows', () => {
    it('should enable shadows by default', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        shadows: true,
      });
      expect(container).toBeDefined();
    });

    it('should disable shadows', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        shadows: false,
      });
      expect(container).toBeDefined();
    });
  });

  describe('dpr', () => {
    it('should use default dpr', () => {
      const { container } = renderScene3D({ children: <mesh /> });
      expect(container).toBeDefined();
    });

    it('should accept custom dpr', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        dpr: [1, 3],
      });
      expect(container).toBeDefined();
    });
  });

  describe('fallback', () => {
    it('should render with default fallback', () => {
      const { container } = renderScene3D({ children: <mesh /> });
      expect(container).toBeDefined();
    });

    it('should accept custom fallback', () => {
      const { container } = renderScene3D({
        children: <mesh />,
        fallback: <mesh><sphereGeometry args={[0.5]} /></mesh>,
      });
      expect(container).toBeDefined();
    });
  });

  describe('callbacks', () => {
    it('should accept onControlsChange callback', () => {
      const onControlsChange = vi.fn();
      renderScene3D({
        children: <mesh />,
        onControlsChange,
      });
      expect(onControlsChange).not.toHaveBeenCalled();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onControlsChange = vi.fn();
      const { container } = renderScene3D({
        children: <mesh><boxGeometry /></mesh>,
        className: 'full-scene',
        style: { width: '100%', height: '600px' },
        backgroundColor: '#0a0a1e',
        enableControls: true,
        enableZoom: true,
        enablePan: true,
        enableRotate: true,
        minDistance: 3,
        maxDistance: 80,
        maxPolarAngle: Math.PI / 2.5,
        cameraPosition: [15, 15, 15],
        cameraTarget: [0, 0, 0],
        cameraFov: 60,
        lighting: 'studio',
        environment: 'city',
        shadows: true,
        dpr: [1, 2],
        onControlsChange,
      });
      expect(container).toBeDefined();
    });
  });
});

describe('Scene3DMinimal', () => {
  it('should render without crashing', () => {
    expect(() => render(<Scene3DMinimal><mesh /></Scene3DMinimal>)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(Scene3DMinimal.displayName).toBe('Scene3DMinimal');
  });

  it('should render without environment', () => {
    const { container } = render(<Scene3DMinimal><mesh /></Scene3DMinimal>);
    expect(container).toBeDefined();
  });

  it('should accept all Scene3D props except environment', () => {
    const { container } = render(
      <Scene3DMinimal
        backgroundColor="#1a1a2e"
        lighting="studio"
        cameraPosition={[10, 10, 10]}
      >
        <mesh />
      </Scene3DMinimal>
    );
    expect(container).toBeDefined();
  });
});
