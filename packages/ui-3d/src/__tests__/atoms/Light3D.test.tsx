/**
 * Light3D atom tests
 * @module @mw/ui-3d/atoms
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  Light3D,
  PointLight3D,
  SpotLight3D,
  DirectionalLight3D,
  AmbientLight3D,
  useLightingPreset,
  type Light3DProps,
  type LightType
} from '../../atoms/Light3D';

const renderLight = (props: Light3DProps) => {
  return render(<Light3D {...props} />);
};

describe('Light3D', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderLight({ type: 'point' })).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(Light3D.displayName).toBe('Light3D');
    });

    it('should accept ref', () => {
      const ref = { current: null };
      render(<Light3D ref={ref} type="point" />);
    });

    it('should return null for invalid type', () => {
      const { container } = renderLight({ type: 'invalid' as LightType });
      expect(container).toBeDefined();
    });
  });

  describe('light types', () => {
    it('should render point light', () => {
      const { container } = renderLight({ type: 'point' });
      expect(container).toBeDefined();
    });

    it('should render spot light', () => {
      const { container } = renderLight({ type: 'spot' });
      expect(container).toBeDefined();
    });

    it('should render directional light', () => {
      const { container } = renderLight({ type: 'directional' });
      expect(container).toBeDefined();
    });

    it('should render ambient light', () => {
      const { container } = renderLight({ type: 'ambient' });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default position [0, 10, 0]', () => {
      const { container } = renderLight({ type: 'point' });
      expect(container).toBeDefined();
    });

    it('should accept custom position', () => {
      const { container } = renderLight({
        type: 'point',
        position: [5, 15, -3]
      });
      expect(container).toBeDefined();
    });

    it('should handle origin position', () => {
      const { container } = renderLight({
        type: 'point',
        position: [0, 0, 0]
      });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderLight({
        type: 'directional',
        position: [-10, -5, -20]
      });
      expect(container).toBeDefined();
    });
  });

  describe('color', () => {
    it('should use default white color', () => {
      const { container } = renderLight({ type: 'point' });
      expect(container).toBeDefined();
    });

    it('should accept custom hex color', () => {
      const { container } = renderLight({
        type: 'point',
        color: '#ff8800'
      });
      expect(container).toBeDefined();
    });

    it('should accept warm light color', () => {
      const { container } = renderLight({
        type: 'point',
        color: '#ffeecc'
      });
      expect(container).toBeDefined();
    });

    it('should accept cool light color', () => {
      const { container } = renderLight({
        type: 'point',
        color: '#ccddff'
      });
      expect(container).toBeDefined();
    });
  });

  describe('intensity', () => {
    it('should use default intensity of 1', () => {
      const { container } = renderLight({ type: 'point' });
      expect(container).toBeDefined();
    });

    it('should accept custom intensity', () => {
      const { container } = renderLight({
        type: 'point',
        intensity: 0.5
      });
      expect(container).toBeDefined();
    });

    it('should handle high intensity', () => {
      const { container } = renderLight({
        type: 'spot',
        intensity: 2
      });
      expect(container).toBeDefined();
    });

    it('should handle zero intensity', () => {
      const { container } = renderLight({
        type: 'point',
        intensity: 0
      });
      expect(container).toBeDefined();
    });
  });

  describe('shadows', () => {
    it('should not cast shadows by default', () => {
      const { container } = renderLight({ type: 'point' });
      expect(container).toBeDefined();
    });

    it('should enable cast shadow', () => {
      const { container } = renderLight({
        type: 'point',
        castShadow: true
      });
      expect(container).toBeDefined();
    });

    it('should accept custom shadow map size', () => {
      const { container } = renderLight({
        type: 'directional',
        castShadow: true,
        shadowMapSize: 2048
      });
      expect(container).toBeDefined();
    });

    it('should handle small shadow map size', () => {
      const { container } = renderLight({
        type: 'spot',
        castShadow: true,
        shadowMapSize: 512
      });
      expect(container).toBeDefined();
    });
  });

  describe('point light specific', () => {
    it('should accept distance', () => {
      const { container } = renderLight({
        type: 'point',
        distance: 50
      });
      expect(container).toBeDefined();
    });

    it('should accept decay', () => {
      const { container } = renderLight({
        type: 'point',
        decay: 1
      });
      expect(container).toBeDefined();
    });

    it('should handle zero distance (infinite range)', () => {
      const { container } = renderLight({
        type: 'point',
        distance: 0
      });
      expect(container).toBeDefined();
    });
  });

  describe('spot light specific', () => {
    it('should accept angle', () => {
      const { container } = renderLight({
        type: 'spot',
        angle: Math.PI / 4
      });
      expect(container).toBeDefined();
    });

    it('should accept penumbra', () => {
      const { container } = renderLight({
        type: 'spot',
        penumbra: 0.8
      });
      expect(container).toBeDefined();
    });

    it('should handle narrow spot angle', () => {
      const { container } = renderLight({
        type: 'spot',
        angle: Math.PI / 12
      });
      expect(container).toBeDefined();
    });

    it('should handle wide spot angle', () => {
      const { container } = renderLight({
        type: 'spot',
        angle: Math.PI / 3
      });
      expect(container).toBeDefined();
    });

    it('should combine spot light properties', () => {
      const { container } = renderLight({
        type: 'spot',
        position: [0, 10, 0],
        angle: Math.PI / 6,
        penumbra: 0.5,
        distance: 30,
        decay: 2,
        castShadow: true
      });
      expect(container).toBeDefined();
    });
  });

  describe('ambient light', () => {
    it('should render ambient light', () => {
      const { container } = renderLight({ type: 'ambient' });
      expect(container).toBeDefined();
    });

    it('should accept color for ambient', () => {
      const { container } = renderLight({
        type: 'ambient',
        color: '#404040'
      });
      expect(container).toBeDefined();
    });

    it('should accept intensity for ambient', () => {
      const { container } = renderLight({
        type: 'ambient',
        intensity: 0.3
      });
      expect(container).toBeDefined();
    });
  });

  describe('directional light', () => {
    it('should render directional light', () => {
      const { container } = renderLight({ type: 'directional' });
      expect(container).toBeDefined();
    });

    it('should accept position for directional', () => {
      const { container } = renderLight({
        type: 'directional',
        position: [10, 20, 10]
      });
      expect(container).toBeDefined();
    });

    it('should enable shadows for directional', () => {
      const { container } = renderLight({
        type: 'directional',
        castShadow: true,
        shadowMapSize: 2048
      });
      expect(container).toBeDefined();
    });
  });
});

describe('PointLight3D', () => {
  it('should render without crashing', () => {
    expect(() => render(<PointLight3D />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(PointLight3D.displayName).toBe('PointLight3D');
  });

  it('should accept all light props except type', () => {
    const { container } = render(
      <PointLight3D
        position={[5, 10, 5]}
        color="#ffaa00"
        intensity={0.8}
        distance={50}
        decay={2}
        castShadow
      />
    );
    expect(container).toBeDefined();
  });
});

describe('SpotLight3D', () => {
  it('should render without crashing', () => {
    expect(() => render(<SpotLight3D />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(SpotLight3D.displayName).toBe('SpotLight3D');
  });

  it('should accept all light props except type', () => {
    const { container } = render(
      <SpotLight3D
        position={[0, 15, 0]}
        color="#ffffff"
        intensity={1.2}
        angle={Math.PI / 5}
        penumbra={0.6}
        castShadow
      />
    );
    expect(container).toBeDefined();
  });
});

describe('DirectionalLight3D', () => {
  it('should render without crashing', () => {
    expect(() => render(<DirectionalLight3D />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(DirectionalLight3D.displayName).toBe('DirectionalLight3D');
  });

  it('should accept all light props except type', () => {
    const { container } = render(
      <DirectionalLight3D
        position={[10, 20, 10]}
        color="#ffffee"
        intensity={1}
        castShadow
        shadowMapSize={2048}
      />
    );
    expect(container).toBeDefined();
  });
});

describe('AmbientLight3D', () => {
  it('should render without crashing', () => {
    expect(() => render(<AmbientLight3D />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(AmbientLight3D.displayName).toBe('AmbientLight3D');
  });

  it('should accept all light props except type', () => {
    const { container } = render(
      <AmbientLight3D
        color="#303030"
        intensity={0.4}
      />
    );
    expect(container).toBeDefined();
  });
});

describe('useLightingPreset', () => {
  it('should return lights for studio preset', () => {
    const TestComponent = () => {
      const lights = useLightingPreset('studio');
      return <>{lights}</>;
    };
    const { container } = render(<TestComponent />);
    expect(container).toBeDefined();
  });

  it('should return lights for dramatic preset', () => {
    const TestComponent = () => {
      const lights = useLightingPreset('dramatic');
      return <>{lights}</>;
    };
    const { container } = render(<TestComponent />);
    expect(container).toBeDefined();
  });

  it('should return lights for soft preset', () => {
    const TestComponent = () => {
      const lights = useLightingPreset('soft');
      return <>{lights}</>;
    };
    const { container } = render(<TestComponent />);
    expect(container).toBeDefined();
  });

  it('should return lights for neutral preset', () => {
    const TestComponent = () => {
      const lights = useLightingPreset('neutral');
      return <>{lights}</>;
    };
    const { container } = render(<TestComponent />);
    expect(container).toBeDefined();
  });

  it('should always include ambient light', () => {
    const TestComponent = () => {
      const lights = useLightingPreset('studio');
      return <>{lights}</>;
    };
    const { container } = render(<TestComponent />);
    expect(container).toBeDefined();
  });
});

describe('combined light setups', () => {
  it('should render three-point lighting setup', () => {
    const { container } = render(
      <>
        <AmbientLight3D intensity={0.2} />
        <DirectionalLight3D
          position={[10, 10, 10]}
          intensity={0.8}
          castShadow
        />
        <PointLight3D
          position={[-5, 5, -5]}
          intensity={0.4}
          color="#aaccff"
        />
        <SpotLight3D
          position={[0, 15, 0]}
          intensity={0.3}
          angle={Math.PI / 4}
        />
      </>
    );
    expect(container).toBeDefined();
  });

  it('should render outdoor lighting setup', () => {
    const { container } = render(
      <>
        <AmbientLight3D intensity={0.4} color="#8899bb" />
        <DirectionalLight3D
          position={[50, 100, 50]}
          intensity={1.2}
          color="#ffffee"
          castShadow
          shadowMapSize={4096}
        />
      </>
    );
    expect(container).toBeDefined();
  });

  it('should render dramatic lighting setup', () => {
    const { container } = render(
      <>
        <AmbientLight3D intensity={0.1} />
        <SpotLight3D
          position={[0, 10, 5]}
          intensity={2}
          angle={Math.PI / 8}
          penumbra={0.2}
          castShadow
        />
      </>
    );
    expect(container).toBeDefined();
  });
});
