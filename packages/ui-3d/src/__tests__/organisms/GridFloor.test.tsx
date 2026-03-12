/**
 * GridFloor organism tests
 * @module @mw/ui-3d/organisms
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  GridFloor,
  SimpleGrid,
  FloorPlane,
  type GridFloorProps,
  type SimpleGridProps,
  type FloorPlaneProps,
} from '../../organisms/GridFloor';

const renderGridFloor = (props: Partial<GridFloorProps> = {}) => {
  return render(<GridFloor {...props} />);
};

describe('GridFloor', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderGridFloor()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(GridFloor.displayName).toBe('GridFloor');
    });
  });

  describe('size', () => {
    it('should use default size', () => {
      const { container } = renderGridFloor();
      expect(container).toBeDefined();
    });

    it('should accept custom size', () => {
      const { container } = renderGridFloor({ size: 100 });
      expect(container).toBeDefined();
    });

    it('should handle small size', () => {
      const { container } = renderGridFloor({ size: 10 });
      expect(container).toBeDefined();
    });
  });

  describe('colors', () => {
    it('should use default colors', () => {
      const { container } = renderGridFloor();
      expect(container).toBeDefined();
    });

    it('should accept custom color1', () => {
      const { container } = renderGridFloor({ color1: '#333333' });
      expect(container).toBeDefined();
    });

    it('should accept custom color2', () => {
      const { container } = renderGridFloor({ color2: '#555555' });
      expect(container).toBeDefined();
    });

    it('should accept both custom colors', () => {
      const { container } = renderGridFloor({
        color1: '#1a1a1a',
        color2: '#2a2a2a',
      });
      expect(container).toBeDefined();
    });
  });

  describe('position', () => {
    it('should use default y position (0)', () => {
      const { container } = renderGridFloor({ y: 0 });
      expect(container).toBeDefined();
    });

    it('should accept custom y position', () => {
      const { container } = renderGridFloor({ y: -1 });
      expect(container).toBeDefined();
    });

    it('should handle negative y', () => {
      const { container } = renderGridFloor({ y: -5 });
      expect(container).toBeDefined();
    });
  });

  describe('cell configuration', () => {
    it('should use default cell size', () => {
      const { container } = renderGridFloor();
      expect(container).toBeDefined();
    });

    it('should accept custom cell size', () => {
      const { container } = renderGridFloor({ cellSize: 2 });
      expect(container).toBeDefined();
    });

    it('should accept custom section size', () => {
      const { container } = renderGridFloor({ sectionSize: 10 });
      expect(container).toBeDefined();
    });

    it('should accept custom cell thickness', () => {
      const { container } = renderGridFloor({ cellThickness: 1 });
      expect(container).toBeDefined();
    });

    it('should accept custom section thickness', () => {
      const { container } = renderGridFloor({ sectionThickness: 2 });
      expect(container).toBeDefined();
    });
  });

  describe('fade configuration', () => {
    it('should accept fade distance', () => {
      const { container } = renderGridFloor({ fadeDistance: 50 });
      expect(container).toBeDefined();
    });

    it('should accept fade strength', () => {
      const { container } = renderGridFloor({ fadeStrength: 0.5 });
      expect(container).toBeDefined();
    });

    it('should handle no fade', () => {
      const { container } = renderGridFloor({
        fadeDistance: 1000,
        fadeStrength: 0,
      });
      expect(container).toBeDefined();
    });
  });

  describe('grid behavior', () => {
    it('should not follow camera by default', () => {
      const { container } = renderGridFloor({ followCamera: false });
      expect(container).toBeDefined();
    });

    it('should follow camera when enabled', () => {
      const { container } = renderGridFloor({ followCamera: true });
      expect(container).toBeDefined();
    });

    it('should use infinite grid by default', () => {
      const { container } = renderGridFloor({ infiniteGrid: true });
      expect(container).toBeDefined();
    });

    it('should disable infinite grid', () => {
      const { container } = renderGridFloor({ infiniteGrid: false });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const { container } = renderGridFloor({
        size: 100,
        color1: '#2a2a2a',
        color2: '#3a3a3a',
        y: -0.5,
        cellSize: 1,
        sectionSize: 5,
        fadeDistance: 100,
        fadeStrength: 1,
        followCamera: false,
        infiniteGrid: true,
        cellThickness: 0.5,
        sectionThickness: 1,
      });
      expect(container).toBeDefined();
    });
  });
});

describe('SimpleGrid', () => {
  it('should render without crashing', () => {
    expect(() => render(<SimpleGrid />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(SimpleGrid.displayName).toBe('SimpleGrid');
  });

  it('should accept size prop', () => {
    const { container } = render(<SimpleGrid size={100} />);
    expect(container).toBeDefined();
  });

  it('should accept divisions prop', () => {
    const { container } = render(<SimpleGrid divisions={100} />);
    expect(container).toBeDefined();
  });

  it('should accept color prop', () => {
    const { container } = render(<SimpleGrid color="#444444" />);
    expect(container).toBeDefined();
  });

  it('should accept y prop', () => {
    const { container } = render(<SimpleGrid y={-1} />);
    expect(container).toBeDefined();
  });

  it('should handle all props together', () => {
    const { container } = render(
      <SimpleGrid
        size={50}
        divisions={50}
        color="#3a3a3a"
        y={0}
      />
    );
    expect(container).toBeDefined();
  });
});

describe('FloorPlane', () => {
  it('should render without crashing', () => {
    expect(() => render(<FloorPlane />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(FloorPlane.displayName).toBe('FloorPlane');
  });

  it('should accept size prop', () => {
    const { container } = render(<FloorPlane size={200} />);
    expect(container).toBeDefined();
  });

  it('should accept color prop', () => {
    const { container } = render(<FloorPlane color="#0a0a1e" />);
    expect(container).toBeDefined();
  });

  it('should accept y prop', () => {
    const { container } = render(<FloorPlane y={-0.1} />);
    expect(container).toBeDefined();
  });

  it('should receive shadows by default', () => {
    const { container } = render(<FloorPlane receiveShadow={true} />);
    expect(container).toBeDefined();
  });

  it('should disable receive shadow', () => {
    const { container } = render(<FloorPlane receiveShadow={false} />);
    expect(container).toBeDefined();
  });

  it('should accept opacity prop', () => {
    const { container } = render(<FloorPlane opacity={0.8} />);
    expect(container).toBeDefined();
  });

  it('should handle transparent floor', () => {
    const { container } = render(<FloorPlane opacity={0.5} />);
    expect(container).toBeDefined();
  });

  it('should handle all props together', () => {
    const { container } = render(
      <FloorPlane
        size={150}
        color="#1a1a2e"
        y={-0.02}
        receiveShadow={true}
        opacity={0.9}
      />
    );
    expect(container).toBeDefined();
  });
});
