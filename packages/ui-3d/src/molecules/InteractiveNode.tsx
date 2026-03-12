/**
 * InteractiveNode - A hoverable, selectable 3D node component
 * @module @mw/ui-3d/molecules
 */

import { forwardRef, useState, useCallback, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { cva, type VariantProps } from 'class-variance-authority';
import { Sphere3D, Box3D, Cone3D, Text3D } from '../atoms';
import { tokens3D, type StatusType, type NodeTypeKey } from '../theme/tokens';
import type { Vector3 } from '../utils/physics';

const nodeVariants = cva([], {
  variants: {
    geometry: {
      sphere: 'geometry-sphere',
      cube: 'geometry-cube',
      pyramid: 'geometry-pyramid',
      octahedron: 'geometry-octahedron',
    },
    size: {
      sm: 'size-sm',
      md: 'size-md',
      lg: 'size-lg',
    },
    material: {
      metallic: 'material-metallic',
      glass: 'material-glass',
      matte: 'material-matte',
      glow: 'material-glow',
    },
  },
  defaultVariants: {
    geometry: 'sphere',
    size: 'md',
    material: 'matte',
  },
});

export interface InteractiveNodeProps extends VariantProps<typeof nodeVariants> {
  /** Unique node identifier */
  id: string;
  /** Node label text */
  label?: string;
  /** Position in 3D space */
  position?: Vector3;
  /** Node color (overrides nodeType color) */
  color?: string;
  /** Node type for preset color */
  nodeType?: NodeTypeKey;
  /** Status for state-based styling */
  status?: StatusType;
  /** Whether the node is currently selected */
  selected?: boolean;
  /** Whether the node is currently hovered (controlled) */
  hovered?: boolean;
  /** Click handler */
  onClick?: (id: string, e: ThreeEvent<MouseEvent>) => void;
  /** Double click handler */
  onDoubleClick?: (id: string, e: ThreeEvent<MouseEvent>) => void;
  /** Pointer enter handler */
  onHoverStart?: (id: string) => void;
  /** Pointer leave handler */
  onHoverEnd?: (id: string) => void;
  /** Whether to show label */
  showLabel?: boolean;
  /** Label offset from node center */
  labelOffset?: Vector3;
  /** Whether to animate the node */
  animated?: boolean;
  /** Custom children to render inside the group */
  children?: React.ReactNode;
}

// Size mappings
const sizeMap = {
  sm: tokens3D.geometry.atom.sm,
  md: tokens3D.geometry.atom.md,
  lg: tokens3D.geometry.atom.lg,
};

/**
 * InteractiveNode - A reusable 3D node with hover, selection, and animation
 *
 * @example
 * ```tsx
 * <InteractiveNode
 *   id="node-1"
 *   label="Worker Agent"
 *   nodeType="worker"
 *   status="working"
 *   onClick={(id) => console.log(`Clicked ${id}`)}
 * />
 * ```
 */
export const InteractiveNode = forwardRef<Group, InteractiveNodeProps>(
  (
    {
      id,
      label,
      position = [0, 0, 0],
      color,
      nodeType,
      status,
      selected = false,
      hovered: controlledHovered,
      geometry = 'sphere',
      size = 'md',
      material = 'matte',
      onClick,
      onDoubleClick,
      onHoverStart,
      onHoverEnd,
      showLabel = true,
      labelOffset = [0, 1, 0],
      animated = true,
      children,
    },
    _ref
  ) => {
    const groupRef = useRef<Group>(null);
    const meshRef = useRef<Mesh>(null);
    const [internalHovered, setInternalHovered] = useState(false);

    // Use controlled hover state if provided, otherwise internal state
    const isHovered = controlledHovered ?? internalHovered;

    // Calculate node color
    const nodeColor = useMemo(() => {
      if (color) return color;
      if (nodeType) return tokens3D.nodeType[nodeType];
      return '#888888';
    }, [color, nodeType]);

    // Handle hover
    const handlePointerOver = useCallback(
      (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setInternalHovered(true);
        onHoverStart?.(id);
      },
      [id, onHoverStart]
    );

    const handlePointerOut = useCallback(
      (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setInternalHovered(false);
        onHoverEnd?.(id);
      },
      [id, onHoverEnd]
    );

    // Handle click
    const handleClick = useCallback(
      (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClick?.(id, e);
      },
      [id, onClick]
    );

    // Note: onDoubleClick is exposed in the interface for future use
    // but not yet wired to the mesh onDoubleClick event
    void onDoubleClick;

    // Animation
    useFrame((state, delta) => {
      if (!animated || !meshRef.current) return;

      // Hover scale animation
      const targetScale = isHovered ? 1.15 : 1;
      meshRef.current.scale.x += (targetScale - meshRef.current.scale.x) * 0.1;
      meshRef.current.scale.y += (targetScale - meshRef.current.scale.y) * 0.1;
      meshRef.current.scale.z += (targetScale - meshRef.current.scale.z) * 0.1;

      // Working status animation - gentle float
      if (status === 'working' && groupRef.current) {
        groupRef.current.position.y =
          position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      }

      // Selected status - rotation
      if (selected && meshRef.current) {
        meshRef.current.rotation.y += delta * 0.5;
      }
    });

    // Render geometry based on type
    const renderGeometry = () => {
      const commonProps = {
        ref: meshRef,
        color: nodeColor,
        status,
        material,
        size,
        onClick: handleClick,
        onPointerOver: handlePointerOver,
        onPointerOut: handlePointerOut,
      };

      switch (geometry) {
        case 'cube':
          return <Box3D {...commonProps} />;
        case 'pyramid':
          return <Cone3D {...commonProps} />;
        case 'octahedron':
          return (
            <mesh
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ref={meshRef as any}
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
              <octahedronGeometry args={[sizeMap[size!], 0]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={status === 'working' ? nodeColor : undefined}
                emissiveIntensity={status === 'working' ? 0.3 : 0}
              />
            </mesh>
          );
        case 'sphere':
        default:
          return <Sphere3D {...commonProps} />;
      }
    };

    // Calculate label position
    const labelPosition: Vector3 = [
      labelOffset[0],
      labelOffset[1] + sizeMap[size!],
      labelOffset[2],
    ];

    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <group ref={groupRef as any} position={position}>
        {/* Main geometry */}
        {renderGeometry()}

        {/* Selection ring */}
        {selected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -sizeMap[size!] * 0.8, 0]}>
            <ringGeometry args={[sizeMap[size!] * 1.3, sizeMap[size!] * 1.5, 32]} />
            <meshBasicMaterial
              color={tokens3D.status.selected}
              transparent
              opacity={0.8}
              side={2}
            />
          </mesh>
        )}

        {/* Hover glow ring */}
        {isHovered && !selected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -sizeMap[size!] * 0.8, 0]}>
            <ringGeometry args={[sizeMap[size!] * 1.2, sizeMap[size!] * 1.35, 32]} />
            <meshBasicMaterial
              color={nodeColor}
              transparent
              opacity={0.5}
              side={2}
            />
          </mesh>
        )}

        {/* Label */}
        {showLabel && label && (
          <Text3D position={labelPosition} size="sm" variant="label">
            {label}
          </Text3D>
        )}

        {/* Custom children */}
        {children}
      </group>
    );
  }
);

InteractiveNode.displayName = 'InteractiveNode';
