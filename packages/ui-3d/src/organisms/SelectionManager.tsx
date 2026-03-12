/**
 * SelectionManager
 *
 * Multi-select management component with box selection support.
 * Renders selection indicators and handles selection state.
 */

import { forwardRef, useRef, useState, useCallback, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { tokens3D } from '../theme/tokens';

// Selection box visual indicator (exported for future use in overlay rendering)
export interface SelectionBoxProps {
  start: THREE.Vector2;
  end: THREE.Vector2;
  visible: boolean;
}

export function SelectionBox({ start, end, visible }: SelectionBoxProps) {
  if (!visible) return null;

  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        border: '1px solid #00ffff',
        backgroundColor: 'rgba(0, 255, 255, 0.1)',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    />
  );
}

// Selection highlight ring component
interface SelectionRingProps {
  position: [number, number, number];
  radius?: number;
  color?: string;
  animated?: boolean;
}

export const SelectionRing = forwardRef<THREE.Mesh, SelectionRingProps>(
  ({ position, radius = 0.8, color = tokens3D.status.selected, animated = true }, ref) => {
    const ringRef = useRef<THREE.Mesh>(null);
    // Use internal ref for animation, external ref for forwarding
    const meshRef = (ref || ringRef) as React.RefObject<THREE.Mesh>;

    useFrame((_, delta) => {
      const mesh = meshRef.current || ringRef.current;
      if (!animated || !mesh) return;
      mesh.rotation.z += delta * 0.5;
    });

    return (
      <mesh
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={meshRef as any}
        position={position}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[radius - 0.05, radius, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }
);

SelectionRing.displayName = 'SelectionRing';

// Selection outline effect
interface SelectionOutlineProps {
  position: [number, number, number];
  size?: number;
  color?: string;
  pulseSpeed?: number;
}

export function SelectionOutline({
  position,
  size = 1,
  color = tokens3D.status.selected,
  pulseSpeed = 1,
}: SelectionOutlineProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const scale = 1 + Math.sin(state.clock.elapsedTime * pulseSpeed * 2) * 0.05;
    meshRef.current.scale.setScalar(size * scale);
  });

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <mesh ref={meshRef as any} position={position}>
      <octahedronGeometry args={[0.6]} />
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

// Main SelectionManager props
export interface SelectionManagerProps {
  /** Array of selected object IDs */
  selectedIds: string[];
  /** Map of object IDs to their 3D positions */
  objectPositions: Map<string, [number, number, number]>;
  /** Callback when selection changes via box select */
  onSelectionChange?: (ids: string[]) => void;
  /** Enable box selection (click and drag) */
  enableBoxSelect?: boolean;
  /** Selection indicator style */
  indicatorStyle?: 'ring' | 'outline' | 'glow';
  /** Selection color */
  selectionColor?: string;
  /** Enable multi-select with ctrl/cmd key */
  enableMultiSelect?: boolean;
  /** Custom selection ring radius */
  selectionRadius?: number;
  /** Children - typically the 3D scene content */
  children?: React.ReactNode;
}

export function SelectionManager({
  selectedIds,
  objectPositions,
  onSelectionChange,
  enableBoxSelect = true,
  indicatorStyle = 'ring',
  selectionColor = tokens3D.status.selected,
  enableMultiSelect = true,
  selectionRadius = 0.8,
  children,
}: SelectionManagerProps) {
  const { camera, gl, size } = useThree();
  const [boxStart, setBoxStart] = useState<THREE.Vector2 | null>(null);
  const [boxEnd, setBoxEnd] = useState<THREE.Vector2 | null>(null);
  const [isBoxSelecting, setIsBoxSelecting] = useState(false);

  // Convert 3D position to screen coordinates
  const worldToScreen = useCallback(
    (position: [number, number, number]): THREE.Vector2 => {
      const vector = new THREE.Vector3(...position);
      // Cast camera to any to avoid Three.js version conflicts
      vector.project(camera as unknown as THREE.Camera);

      return new THREE.Vector2(
        ((vector.x + 1) / 2) * size.width,
        ((-vector.y + 1) / 2) * size.height
      );
    },
    [camera, size]
  );

  // Check if a point is inside the selection box
  const isInSelectionBox = useCallback(
    (position: [number, number, number]): boolean => {
      if (!boxStart || !boxEnd) return false;

      const screenPos = worldToScreen(position);
      const minX = Math.min(boxStart.x, boxEnd.x);
      const maxX = Math.max(boxStart.x, boxEnd.x);
      const minY = Math.min(boxStart.y, boxEnd.y);
      const maxY = Math.max(boxStart.y, boxEnd.y);

      return (
        screenPos.x >= minX &&
        screenPos.x <= maxX &&
        screenPos.y >= minY &&
        screenPos.y <= maxY
      );
    },
    [boxStart, boxEnd, worldToScreen]
  );

  // Handle mouse down for box selection
  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (!enableBoxSelect) return;
      if (e.button !== 0) return; // Only left click

      // Only start box select if clicking on empty space
      // This is determined by the parent component
      setBoxStart(new THREE.Vector2(e.clientX, e.clientY));
      setIsBoxSelecting(true);
    },
    [enableBoxSelect]
  );

  // Handle mouse move during box selection
  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isBoxSelecting) return;
      setBoxEnd(new THREE.Vector2(e.clientX, e.clientY));
    },
    [isBoxSelecting]
  );

  // Handle mouse up to complete box selection
  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      if (!isBoxSelecting) return;

      // Calculate selection
      if (boxStart && boxEnd && onSelectionChange) {
        const newSelection: string[] = [];

        objectPositions.forEach((position, id) => {
          if (isInSelectionBox(position)) {
            newSelection.push(id);
          }
        });

        // Handle multi-select with ctrl/cmd
        if (enableMultiSelect && (e.ctrlKey || e.metaKey)) {
          const combined = new Set([...selectedIds, ...newSelection]);
          onSelectionChange(Array.from(combined));
        } else {
          onSelectionChange(newSelection);
        }
      }

      setIsBoxSelecting(false);
      setBoxStart(null);
      setBoxEnd(null);
    },
    [
      isBoxSelecting,
      boxStart,
      boxEnd,
      onSelectionChange,
      objectPositions,
      isInSelectionBox,
      enableMultiSelect,
      selectedIds,
    ]
  );

  // Attach event listeners
  useEffect(() => {
    const canvas = gl.domElement;

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [gl, handlePointerDown, handlePointerMove, handlePointerUp]);

  // Render selection indicators
  const renderSelectionIndicators = () => {
    return selectedIds.map((id) => {
      const position = objectPositions.get(id);
      if (!position) return null;

      switch (indicatorStyle) {
        case 'ring':
          return (
            <SelectionRing
              key={`selection-${id}`}
              position={position}
              radius={selectionRadius}
              color={selectionColor}
            />
          );
        case 'outline':
          return (
            <SelectionOutline
              key={`selection-${id}`}
              position={position}
              color={selectionColor}
            />
          );
        case 'glow':
          return (
            <mesh key={`selection-${id}`} position={position}>
              <sphereGeometry args={[selectionRadius * 1.2, 32, 32]} />
              <meshBasicMaterial
                color={selectionColor}
                transparent
                opacity={0.2}
              />
            </mesh>
          );
        default:
          return null;
      }
    });
  };

  return (
    <group>
      {children}
      {renderSelectionIndicators()}
    </group>
  );
}

// Utility component for clearing selection on empty space click
export interface SelectionClearerProps {
  onClear: () => void;
  children?: React.ReactNode;
}

export function SelectionClearer({ onClear, children }: SelectionClearerProps) {
  const { gl } = useThree();
  const mouseRef = useRef(new THREE.Vector2());

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      // Only clear on left click without modifiers
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;

      // Check if click was on an object
      const rect = gl.domElement.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // If raycaster doesn't hit anything interactive, clear selection
      // This is a simplified check - in real usage, you'd check against selectable objects
    };

    gl.domElement.addEventListener('click', handleClick);
    return () => gl.domElement.removeEventListener('click', handleClick);
  }, [gl, onClear]);

  return <>{children}</>;
}

export default SelectionManager;
