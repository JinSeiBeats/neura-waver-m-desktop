/**
 * CityVisualization Template
 *
 * Complete "code city" visualization template for codebase structure,
 * with buildings representing files and districts representing directories.
 */

import { useState, useCallback, useMemo } from 'react';
import { Scene3D, type Scene3DProps } from '../organisms/Scene3D';
import { GridFloor } from '../organisms/GridFloor';
import { Box3D } from '../atoms/Box3D';
import { Text3D } from '../atoms/Text3D';
import { RegionBoundary } from '../molecules/RegionBoundary';
import { tokens3D } from '../theme/tokens';

// File type colors
const fileTypeColors: Record<string, string> = {
  typescript: '#3178c6',
  javascript: '#f7df1e',
  css: '#264de4',
  test: '#15c213',
  config: '#808080',
  markdown: '#ffffff',
  other: '#666666',
};

// Building (file) data type
export interface CityBuilding {
  id: string;
  path: string;
  name: string;
  type: string;
  metrics: {
    lines: number;
    complexity?: number;
    coverage?: number;
  };
  position?: [number, number, number];
}

// District (directory) data type
export interface CityDistrict {
  id: string;
  path: string;
  name: string;
  bounds: [number, number, number, number]; // [minX, minZ, maxX, maxZ]
  buildings: string[];
}

// Color modes
export type ColorMode = 'filetype' | 'coverage' | 'complexity' | 'size';

// Template props
export interface CityVisualizationProps {
  /** Buildings (files) to display */
  buildings: CityBuilding[];
  /** Districts (directories) to display */
  districts: CityDistrict[];
  /** Callback when a building is selected */
  onBuildingSelect?: (buildingId: string | null) => void;
  /** Callback when a building is double-clicked */
  onBuildingDoubleClick?: (buildingId: string) => void;
  /** Currently selected building ID */
  selectedBuildingId?: string | null;
  /** Color mode for buildings */
  colorMode?: ColorMode;
  /** Height scale multiplier */
  heightScale?: number;
  /** Height metric (what determines building height) */
  heightMetric?: 'lines' | 'complexity' | 'coverage';
  /** Show district boundaries */
  showDistricts?: boolean;
  /** Show building labels */
  showLabels?: boolean;
  /** Show grid floor */
  showGrid?: boolean;
  /** Scene lighting preset */
  lighting?: Scene3DProps['lighting'];
  /** Scene background color */
  backgroundColor?: string;
  /** Grid size */
  gridSize?: number;
  /** Camera controls enabled */
  cameraControls?: boolean;
  /** Initial camera position */
  initialCameraPosition?: [number, number, number];
  /** Initial camera target */
  initialCameraTarget?: [number, number, number];
  /** Custom className */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
}

// Get color for building based on mode
function getBuildingColor(
  building: CityBuilding,
  colorMode: ColorMode,
  isSelected: boolean,
  isHovered: boolean
): string {
  if (isSelected) {
    return tokens3D.status.selected;
  }

  let color: string;
  switch (colorMode) {
    case 'filetype':
      color = fileTypeColors[building.type] || fileTypeColors.other;
      break;
    case 'coverage': {
      const coverage = building.metrics.coverage ?? 0;
      if (coverage >= 80) color = '#00ff00';
      else if (coverage >= 50) color = '#ffff00';
      else color = '#ff0000';
      break;
    }
    case 'complexity': {
      const complexity = building.metrics.complexity ?? 0;
      if (complexity <= 5) color = '#00ff00';
      else if (complexity <= 10) color = '#ffff00';
      else color = '#ff0000';
      break;
    }
    case 'size': {
      const lines = building.metrics.lines;
      if (lines <= 100) color = '#00ff00';
      else if (lines <= 300) color = '#ffff00';
      else color = '#ff0000';
      break;
    }
    default:
      color = fileTypeColors.other;
  }

  // Lighten on hover
  if (isHovered) {
    color = `${color}cc`;
  }

  return color;
}

export function CityVisualization({
  buildings,
  districts,
  onBuildingSelect,
  onBuildingDoubleClick: _onBuildingDoubleClick,
  selectedBuildingId = null,
  colorMode = 'filetype',
  heightScale = 1,
  heightMetric = 'lines',
  showDistricts = true,
  showLabels = true,
  showGrid = true,
  lighting = 'studio',
  backgroundColor = '#1a1a2e',
  gridSize = 30,
  cameraControls = true,
  initialCameraPosition = [20, 15, 20],
  initialCameraTarget = [0, 0, 0],
  className,
  style,
}: CityVisualizationProps) {
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);

  // Handle building click
  const handleBuildingClick = useCallback(
    (buildingId: string) => {
      if (onBuildingSelect) {
        onBuildingSelect(buildingId === selectedBuildingId ? null : buildingId);
      }
    },
    [onBuildingSelect, selectedBuildingId]
  );

  // Calculate building heights
  const buildingHeights = useMemo(() => {
    const heights = new Map<string, number>();
    buildings.forEach(building => {
      const metricValue = building.metrics[heightMetric] || building.metrics.lines;
      const height = Math.max(0.2, (metricValue / 100) * heightScale);
      heights.set(building.id, height);
    });
    return heights;
  }, [buildings, heightMetric, heightScale]);

  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Scene3D
        lighting={lighting}
        backgroundColor={backgroundColor}
        enableControls={cameraControls}
        cameraPosition={initialCameraPosition}
        cameraTarget={initialCameraTarget}
      >
        {showGrid && <GridFloor size={gridSize} />}

        {/* Districts */}
        {showDistricts &&
          districts.map(district => (
            <RegionBoundary
              key={district.id}
              bounds={district.bounds}
              label={district.name}
              color="#4a4a6e"
            />
          ))}

        {/* Buildings */}
        {buildings.map(building => {
          const height = buildingHeights.get(building.id) || 1;
          const position = building.position || [0, 0, 0];
          const isSelected = building.id === selectedBuildingId;
          const isHovered = building.id === hoveredBuildingId;
          const color = getBuildingColor(building, colorMode, isSelected, isHovered);

          return (
            <group key={building.id} position={[position[0], 0, position[2]]}>
              <Box3D
                position={[0, height / 2, 0]}
                dimensions={[0.8, height, 0.8]}
                color={color}
                onClick={() => handleBuildingClick(building.id)}
                onPointerOver={() => setHoveredBuildingId(building.id)}
                onPointerOut={() => setHoveredBuildingId(null)}
              />
              {showLabels && (isHovered || isSelected) && (
                <Text3D position={[0, height + 0.3, 0]} size="sm">
                  {building.name}
                </Text3D>
              )}
            </group>
          );
        })}
      </Scene3D>
    </div>
  );
}

export default CityVisualization;
