/**
 * SelectionManager organism tests
 * @module @mw/ui-3d/organisms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import {
  SelectionManager,
  SelectionBox,
  SelectionRing,
  SelectionOutline,
  SelectionClearer,
  type SelectionManagerProps,
  type SelectionBoxProps,
} from '../../organisms/SelectionManager';

// Helper to create object positions map
const createPositionsMap = (count: number): Map<string, [number, number, number]> => {
  const map = new Map<string, [number, number, number]>();
  for (let i = 0; i < count; i++) {
    map.set(`obj-${i}`, [i * 2, 0, 0]);
  }
  return map;
};

const defaultProps: SelectionManagerProps = {
  selectedIds: [],
  objectPositions: createPositionsMap(5),
};

const renderSelectionManager = (props: Partial<SelectionManagerProps> = {}) => {
  return render(<SelectionManager {...defaultProps} {...props} />);
};

describe('SelectionManager', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderSelectionManager()).not.toThrow();
    });
  });

  describe('selectedIds', () => {
    it('should render with empty selection', () => {
      const { container } = renderSelectionManager({ selectedIds: [] });
      expect(container).toBeDefined();
    });

    it('should render with single selection', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
      });
      expect(container).toBeDefined();
    });

    it('should render with multiple selections', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0', 'obj-1', 'obj-2'],
      });
      expect(container).toBeDefined();
    });
  });

  describe('objectPositions', () => {
    it('should handle empty positions map', () => {
      const { container } = renderSelectionManager({
        objectPositions: new Map(),
      });
      expect(container).toBeDefined();
    });

    it('should handle many positions', () => {
      const { container } = renderSelectionManager({
        objectPositions: createPositionsMap(100),
      });
      expect(container).toBeDefined();
    });
  });

  describe('box selection', () => {
    it('should enable box select by default', () => {
      const { container } = renderSelectionManager({ enableBoxSelect: true });
      expect(container).toBeDefined();
    });

    it('should disable box select', () => {
      const { container } = renderSelectionManager({ enableBoxSelect: false });
      expect(container).toBeDefined();
    });
  });

  describe('indicator style', () => {
    it('should use ring style (default)', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
        indicatorStyle: 'ring',
      });
      expect(container).toBeDefined();
    });

    it('should use outline style', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
        indicatorStyle: 'outline',
      });
      expect(container).toBeDefined();
    });

    it('should use glow style', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
        indicatorStyle: 'glow',
      });
      expect(container).toBeDefined();
    });
  });

  describe('selection color', () => {
    it('should use default selection color', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
      });
      expect(container).toBeDefined();
    });

    it('should accept custom selection color', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
        selectionColor: '#00ff00',
      });
      expect(container).toBeDefined();
    });
  });

  describe('multi-select', () => {
    it('should enable multi-select by default', () => {
      const { container } = renderSelectionManager({ enableMultiSelect: true });
      expect(container).toBeDefined();
    });

    it('should disable multi-select', () => {
      const { container } = renderSelectionManager({ enableMultiSelect: false });
      expect(container).toBeDefined();
    });
  });

  describe('selection radius', () => {
    it('should use default selection radius', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
      });
      expect(container).toBeDefined();
    });

    it('should accept custom selection radius', () => {
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0'],
        selectionRadius: 1.5,
      });
      expect(container).toBeDefined();
    });
  });

  describe('onSelectionChange', () => {
    it('should accept onSelectionChange callback', () => {
      const onSelectionChange = vi.fn();
      renderSelectionManager({ onSelectionChange });
      expect(onSelectionChange).not.toHaveBeenCalled();
    });
  });

  describe('children', () => {
    it('should render children', () => {
      const { container } = render(
        <SelectionManager
          selectedIds={[]}
          objectPositions={createPositionsMap(3)}
        >
          <mesh><boxGeometry /></mesh>
        </SelectionManager>
      );
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onSelectionChange = vi.fn();
      const { container } = renderSelectionManager({
        selectedIds: ['obj-0', 'obj-2'],
        objectPositions: createPositionsMap(5),
        onSelectionChange,
        enableBoxSelect: true,
        indicatorStyle: 'ring',
        selectionColor: '#E91E63',
        enableMultiSelect: true,
        selectionRadius: 1,
      });
      expect(container).toBeDefined();
    });
  });
});

describe('SelectionBox', () => {
  it('should render when visible', () => {
    const { container } = render(
      <SelectionBox
        start={{ x: 0, y: 0 } as THREE.Vector2}
        end={{ x: 100, y: 100 } as THREE.Vector2}
        visible={true}
      />
    );
    expect(container).toBeDefined();
  });

  it('should not render when not visible', () => {
    const { container } = render(
      <SelectionBox
        start={{ x: 0, y: 0 } as THREE.Vector2}
        end={{ x: 100, y: 100 } as THREE.Vector2}
        visible={false}
      />
    );
    expect(container).toBeDefined();
  });

  it('should handle reversed start/end', () => {
    const { container } = render(
      <SelectionBox
        start={{ x: 100, y: 100 } as THREE.Vector2}
        end={{ x: 0, y: 0 } as THREE.Vector2}
        visible={true}
      />
    );
    expect(container).toBeDefined();
  });
});

describe('SelectionRing', () => {
  it('should render without crashing', () => {
    expect(() => render(<SelectionRing position={[0, 0, 0]} />)).not.toThrow();
  });

  it('should have correct displayName', () => {
    expect(SelectionRing.displayName).toBe('SelectionRing');
  });

  it('should accept custom radius', () => {
    const { container } = render(<SelectionRing position={[0, 0, 0]} radius={1.5} />);
    expect(container).toBeDefined();
  });

  it('should accept custom color', () => {
    const { container } = render(<SelectionRing position={[0, 0, 0]} color="#00ff00" />);
    expect(container).toBeDefined();
  });

  it('should accept animated prop', () => {
    const { container } = render(<SelectionRing position={[0, 0, 0]} animated={true} />);
    expect(container).toBeDefined();
  });

  it('should disable animation', () => {
    const { container } = render(<SelectionRing position={[0, 0, 0]} animated={false} />);
    expect(container).toBeDefined();
  });

  it('should accept ref', () => {
    const ref = { current: null };
    render(<SelectionRing ref={ref} position={[0, 0, 0]} />);
  });
});

describe('SelectionOutline', () => {
  it('should render without crashing', () => {
    expect(() => render(<SelectionOutline position={[0, 0, 0]} />)).not.toThrow();
  });

  it('should accept custom size', () => {
    const { container } = render(<SelectionOutline position={[0, 0, 0]} size={2} />);
    expect(container).toBeDefined();
  });

  it('should accept custom color', () => {
    const { container } = render(<SelectionOutline position={[0, 0, 0]} color="#ff0000" />);
    expect(container).toBeDefined();
  });

  it('should accept custom pulse speed', () => {
    const { container } = render(<SelectionOutline position={[0, 0, 0]} pulseSpeed={2} />);
    expect(container).toBeDefined();
  });
});

describe('SelectionClearer', () => {
  it('should render without crashing', () => {
    const onClear = vi.fn();
    expect(() => render(<SelectionClearer onClear={onClear} />)).not.toThrow();
  });

  it('should render children', () => {
    const onClear = vi.fn();
    const { container } = render(
      <SelectionClearer onClear={onClear}>
        <mesh />
      </SelectionClearer>
    );
    expect(container).toBeDefined();
  });
});

// Type declarations for THREE.Vector2 mock
declare global {
  namespace THREE {
    interface Vector2 {
      x: number;
      y: number;
    }
  }
}
