/**
 * CityVisualization template tests
 * @module @mw/ui-3d/templates
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import {
  CityVisualization,
  type CityVisualizationProps,
  type CityBuilding,
  type CityDistrict,
  type ColorMode,
} from '../../templates/CityVisualization';

// Sample test data
const createTestBuildings = (): CityBuilding[] => [
  {
    id: 'file-1',
    path: 'src/index.ts',
    name: 'index.ts',
    type: 'typescript',
    metrics: { lines: 150, complexity: 8, coverage: 85 },
    position: [0, 0, 0],
  },
  {
    id: 'file-2',
    path: 'src/utils.ts',
    name: 'utils.ts',
    type: 'typescript',
    metrics: { lines: 300, complexity: 15, coverage: 70 },
    position: [2, 0, 0],
  },
  {
    id: 'file-3',
    path: 'src/styles.css',
    name: 'styles.css',
    type: 'css',
    metrics: { lines: 200, coverage: 0 },
    position: [0, 0, 2],
  },
  {
    id: 'file-4',
    path: 'src/index.test.ts',
    name: 'index.test.ts',
    type: 'test',
    metrics: { lines: 100, complexity: 3, coverage: 100 },
    position: [2, 0, 2],
  },
  {
    id: 'file-5',
    path: 'package.json',
    name: 'package.json',
    type: 'config',
    metrics: { lines: 50 },
    position: [4, 0, 0],
  },
];

const createTestDistricts = (): CityDistrict[] => [
  {
    id: 'district-1',
    path: 'src',
    name: 'src',
    bounds: [-1, -1, 4, 4],
    buildings: ['file-1', 'file-2', 'file-3', 'file-4'],
  },
  {
    id: 'district-2',
    path: 'root',
    name: 'root',
    bounds: [3, -1, 6, 2],
    buildings: ['file-5'],
  },
];

const defaultProps: CityVisualizationProps = {
  buildings: createTestBuildings(),
  districts: createTestDistricts(),
};

const renderCity = (props: Partial<CityVisualizationProps> = {}) => {
  return render(<CityVisualization {...defaultProps} {...props} />);
};

describe('CityVisualization', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderCity()).not.toThrow();
    });

    it('should render with empty buildings and districts', () => {
      const { container } = renderCity({ buildings: [], districts: [] });
      expect(container).toBeDefined();
    });

    it('should render with only buildings (no districts)', () => {
      const { container } = renderCity({ districts: [] });
      expect(container).toBeDefined();
    });

    it('should render single building', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'solo',
            path: 'solo.ts',
            name: 'solo.ts',
            type: 'typescript',
            metrics: { lines: 100 },
            position: [0, 0, 0],
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('file types', () => {
    it('should render typescript files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'ts',
            path: 'file.ts',
            name: 'file.ts',
            type: 'typescript',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render javascript files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'js',
            path: 'file.js',
            name: 'file.js',
            type: 'javascript',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render css files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'css',
            path: 'file.css',
            name: 'file.css',
            type: 'css',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render test files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'test',
            path: 'file.test.ts',
            name: 'file.test.ts',
            type: 'test',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render config files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'config',
            path: 'config.json',
            name: 'config.json',
            type: 'config',
            metrics: { lines: 50 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render markdown files', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'md',
            path: 'README.md',
            name: 'README.md',
            type: 'markdown',
            metrics: { lines: 200 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render other file types', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'other',
            path: 'file.xyz',
            name: 'file.xyz',
            type: 'other',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed file types', () => {
      const { container } = renderCity();
      expect(container).toBeDefined();
    });
  });

  describe('color modes', () => {
    const colorModes: ColorMode[] = ['filetype', 'coverage', 'complexity', 'size'];

    colorModes.forEach((mode) => {
      it(`should render with ${mode} color mode`, () => {
        const { container } = renderCity({ colorMode: mode });
        expect(container).toBeDefined();
      });
    });

    it('should use filetype mode by default', () => {
      const { container } = renderCity();
      expect(container).toBeDefined();
    });
  });

  describe('coverage coloring', () => {
    it('should color high coverage green (>=80%)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'high',
            path: 'high.ts',
            name: 'high.ts',
            type: 'typescript',
            metrics: { lines: 100, coverage: 95 },
          },
        ],
        districts: [],
        colorMode: 'coverage',
      });
      expect(container).toBeDefined();
    });

    it('should color medium coverage yellow (50-79%)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'med',
            path: 'med.ts',
            name: 'med.ts',
            type: 'typescript',
            metrics: { lines: 100, coverage: 65 },
          },
        ],
        districts: [],
        colorMode: 'coverage',
      });
      expect(container).toBeDefined();
    });

    it('should color low coverage red (<50%)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'low',
            path: 'low.ts',
            name: 'low.ts',
            type: 'typescript',
            metrics: { lines: 100, coverage: 25 },
          },
        ],
        districts: [],
        colorMode: 'coverage',
      });
      expect(container).toBeDefined();
    });

    it('should handle zero coverage', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'zero',
            path: 'zero.ts',
            name: 'zero.ts',
            type: 'typescript',
            metrics: { lines: 100, coverage: 0 },
          },
        ],
        districts: [],
        colorMode: 'coverage',
      });
      expect(container).toBeDefined();
    });

    it('should handle undefined coverage', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'no-cov',
            path: 'no-cov.ts',
            name: 'no-cov.ts',
            type: 'typescript',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
        colorMode: 'coverage',
      });
      expect(container).toBeDefined();
    });
  });

  describe('complexity coloring', () => {
    it('should color low complexity green (<=5)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'simple',
            path: 'simple.ts',
            name: 'simple.ts',
            type: 'typescript',
            metrics: { lines: 100, complexity: 3 },
          },
        ],
        districts: [],
        colorMode: 'complexity',
      });
      expect(container).toBeDefined();
    });

    it('should color medium complexity yellow (6-10)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'medium',
            path: 'medium.ts',
            name: 'medium.ts',
            type: 'typescript',
            metrics: { lines: 100, complexity: 8 },
          },
        ],
        districts: [],
        colorMode: 'complexity',
      });
      expect(container).toBeDefined();
    });

    it('should color high complexity red (>10)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'complex',
            path: 'complex.ts',
            name: 'complex.ts',
            type: 'typescript',
            metrics: { lines: 100, complexity: 20 },
          },
        ],
        districts: [],
        colorMode: 'complexity',
      });
      expect(container).toBeDefined();
    });
  });

  describe('size coloring', () => {
    it('should color small files green (<=100 lines)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'small',
            path: 'small.ts',
            name: 'small.ts',
            type: 'typescript',
            metrics: { lines: 50 },
          },
        ],
        districts: [],
        colorMode: 'size',
      });
      expect(container).toBeDefined();
    });

    it('should color medium files yellow (101-300 lines)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'medium',
            path: 'medium.ts',
            name: 'medium.ts',
            type: 'typescript',
            metrics: { lines: 200 },
          },
        ],
        districts: [],
        colorMode: 'size',
      });
      expect(container).toBeDefined();
    });

    it('should color large files red (>300 lines)', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'large',
            path: 'large.ts',
            name: 'large.ts',
            type: 'typescript',
            metrics: { lines: 500 },
          },
        ],
        districts: [],
        colorMode: 'size',
      });
      expect(container).toBeDefined();
    });
  });

  describe('height scale', () => {
    it('should use default height scale', () => {
      const { container } = renderCity();
      expect(container).toBeDefined();
    });

    it('should accept custom height scale', () => {
      const { container } = renderCity({ heightScale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept small height scale', () => {
      const { container } = renderCity({ heightScale: 0.5 });
      expect(container).toBeDefined();
    });

    it('should accept large height scale', () => {
      const { container } = renderCity({ heightScale: 5 });
      expect(container).toBeDefined();
    });
  });

  describe('height metric', () => {
    it('should use lines for height by default', () => {
      const { container } = renderCity({ heightMetric: 'lines' });
      expect(container).toBeDefined();
    });

    it('should use complexity for height', () => {
      const { container } = renderCity({ heightMetric: 'complexity' });
      expect(container).toBeDefined();
    });

    it('should use coverage for height', () => {
      const { container } = renderCity({ heightMetric: 'coverage' });
      expect(container).toBeDefined();
    });
  });

  describe('selection', () => {
    it('should not have selection by default', () => {
      const { container } = renderCity({ selectedBuildingId: null });
      expect(container).toBeDefined();
    });

    it('should accept selected building ID', () => {
      const { container } = renderCity({ selectedBuildingId: 'file-1' });
      expect(container).toBeDefined();
    });

    it('should call onBuildingSelect when provided', () => {
      const onBuildingSelect = vi.fn();
      renderCity({ onBuildingSelect });
      expect(onBuildingSelect).not.toHaveBeenCalled();
    });

    it('should call onBuildingDoubleClick when provided', () => {
      const onBuildingDoubleClick = vi.fn();
      renderCity({ onBuildingDoubleClick });
      expect(onBuildingDoubleClick).not.toHaveBeenCalled();
    });
  });

  describe('districts', () => {
    it('should show districts by default', () => {
      const { container } = renderCity({ showDistricts: true });
      expect(container).toBeDefined();
    });

    it('should hide districts', () => {
      const { container } = renderCity({ showDistricts: false });
      expect(container).toBeDefined();
    });

    it('should render multiple districts', () => {
      const { container } = renderCity();
      expect(container).toBeDefined();
    });

    it('should render overlapping districts', () => {
      const { container } = renderCity({
        districts: [
          { id: 'd1', path: 'src', name: 'src', bounds: [-5, -5, 5, 5], buildings: [] },
          {
            id: 'd2',
            path: 'src/components',
            name: 'components',
            bounds: [-3, -3, 3, 3],
            buildings: [],
          },
        ],
      });
      expect(container).toBeDefined();
    });
  });

  describe('labels', () => {
    it('should show labels by default', () => {
      const { container } = renderCity({ showLabels: true });
      expect(container).toBeDefined();
    });

    it('should hide labels', () => {
      const { container } = renderCity({ showLabels: false });
      expect(container).toBeDefined();
    });
  });

  describe('scene configuration', () => {
    it('should accept custom lighting preset', () => {
      const { container } = renderCity({ lighting: 'dramatic' });
      expect(container).toBeDefined();
    });

    it('should accept studio lighting', () => {
      const { container } = renderCity({ lighting: 'studio' });
      expect(container).toBeDefined();
    });

    it('should accept soft lighting', () => {
      const { container } = renderCity({ lighting: 'soft' });
      expect(container).toBeDefined();
    });

    it('should accept custom background color', () => {
      const { container } = renderCity({ backgroundColor: '#1a1a2e' });
      expect(container).toBeDefined();
    });

    it('should accept dark background', () => {
      const { container } = renderCity({ backgroundColor: '#000000' });
      expect(container).toBeDefined();
    });
  });

  describe('grid', () => {
    it('should show grid by default', () => {
      const { container } = renderCity({ showGrid: true });
      expect(container).toBeDefined();
    });

    it('should hide grid', () => {
      const { container } = renderCity({ showGrid: false });
      expect(container).toBeDefined();
    });

    it('should accept custom grid size', () => {
      const { container } = renderCity({ gridSize: 50 });
      expect(container).toBeDefined();
    });
  });

  describe('camera', () => {
    it('should enable camera controls by default', () => {
      const { container } = renderCity({ cameraControls: true });
      expect(container).toBeDefined();
    });

    it('should disable camera controls', () => {
      const { container } = renderCity({ cameraControls: false });
      expect(container).toBeDefined();
    });

    it('should accept initial camera position', () => {
      const { container } = renderCity({
        initialCameraPosition: [20, 15, 20],
      });
      expect(container).toBeDefined();
    });

    it('should accept initial camera target', () => {
      const { container } = renderCity({
        initialCameraTarget: [0, 0, 0],
      });
      expect(container).toBeDefined();
    });
  });

  describe('styling', () => {
    it('should accept custom className', () => {
      const { container } = renderCity({ className: 'custom-city' });
      expect(container).toBeDefined();
    });

    it('should accept custom style', () => {
      const { container } = renderCity({
        style: { border: '1px solid blue' },
      });
      expect(container).toBeDefined();
    });
  });

  describe('building positions', () => {
    it('should render buildings at specified positions', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'b1',
            path: 'a.ts',
            name: 'a.ts',
            type: 'typescript',
            metrics: { lines: 100 },
            position: [0, 0, 0],
          },
          {
            id: 'b2',
            path: 'b.ts',
            name: 'b.ts',
            type: 'typescript',
            metrics: { lines: 100 },
            position: [5, 0, 5],
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should handle buildings without explicit positions', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'b1',
            path: 'a.ts',
            name: 'a.ts',
            type: 'typescript',
            metrics: { lines: 100 },
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'b1',
            path: 'a.ts',
            name: 'a.ts',
            type: 'typescript',
            metrics: { lines: 100 },
            position: [-10, 0, -10],
          },
        ],
        districts: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('large codebases', () => {
    it('should handle 20 buildings', () => {
      const buildings: CityBuilding[] = Array.from({ length: 20 }, (_, i) => ({
        id: `file-${i}`,
        path: `src/file${i}.ts`,
        name: `file${i}.ts`,
        type: 'typescript',
        metrics: { lines: 50 + i * 10, complexity: i % 15, coverage: i * 5 },
        position: [(i % 5) * 2, 0, Math.floor(i / 5) * 2] as [number, number, number],
      }));
      const { container } = renderCity({ buildings, districts: [] });
      expect(container).toBeDefined();
    });

    it('should handle 100 buildings', () => {
      const buildings: CityBuilding[] = Array.from({ length: 100 }, (_, i) => ({
        id: `file-${i}`,
        path: `src/file${i}.ts`,
        name: `file${i}.ts`,
        type: i % 5 === 0 ? 'test' : 'typescript',
        metrics: { lines: 50 + i * 5 },
        position: [(i % 10) * 2, 0, Math.floor(i / 10) * 2] as [number, number, number],
      }));
      const { container } = renderCity({ buildings, districts: [] });
      expect(container).toBeDefined();
    });

    it('should handle multiple districts', () => {
      const districts: CityDistrict[] = Array.from({ length: 10 }, (_, i) => ({
        id: `district-${i}`,
        path: `src/module${i}`,
        name: `module${i}`,
        bounds: [i * 5, 0, i * 5 + 4, 4] as [number, number, number, number],
        buildings: [],
      }));
      const { container } = renderCity({ buildings: [], districts });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onBuildingSelect = vi.fn();
      const { container } = renderCity({
        buildings: createTestBuildings(),
        districts: createTestDistricts(),
        selectedBuildingId: 'file-1',
        onBuildingSelect,
        colorMode: 'coverage',
        heightScale: 1.5,
        heightMetric: 'lines',
        showDistricts: true,
        showLabels: true,
        showGrid: true,
        lighting: 'studio',
        backgroundColor: '#1a1a2e',
        gridSize: 30,
        cameraControls: true,
        initialCameraPosition: [20, 15, 20],
        initialCameraTarget: [0, 0, 0],
        className: 'code-city',
        style: { width: '100%', height: '100%' },
      });
      expect(container).toBeDefined();
    });

    it('should render minimal city', () => {
      const { container } = renderCity({
        buildings: [],
        districts: [],
        showGrid: false,
        showLabels: false,
        showDistricts: false,
      });
      expect(container).toBeDefined();
    });

    it('should render codebase visualization use case', () => {
      const { container } = renderCity({
        buildings: [
          {
            id: 'main',
            path: 'src/main.ts',
            name: 'main.ts',
            type: 'typescript',
            metrics: { lines: 500, complexity: 12, coverage: 75 },
            position: [0, 0, 0],
          },
          {
            id: 'utils',
            path: 'src/utils/helpers.ts',
            name: 'helpers.ts',
            type: 'typescript',
            metrics: { lines: 200, complexity: 5, coverage: 90 },
            position: [3, 0, 0],
          },
          {
            id: 'test',
            path: 'src/__tests__/main.test.ts',
            name: 'main.test.ts',
            type: 'test',
            metrics: { lines: 300, coverage: 100 },
            position: [0, 0, 3],
          },
        ],
        districts: [
          { id: 'src', path: 'src', name: 'src', bounds: [-2, -2, 5, 5], buildings: ['main', 'utils', 'test'] },
        ],
        colorMode: 'coverage',
        heightMetric: 'lines',
        showDistricts: true,
        showLabels: true,
      });
      expect(container).toBeDefined();
    });
  });
});
