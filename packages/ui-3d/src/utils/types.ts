/**
 * Type utilities for React Three Fiber components
 * @module @mw/ui-3d/utils/types
 *
 * These utilities help with type compatibility issues between
 * different versions of Three.js types in the ecosystem.
 */

import type { ForwardedRef, RefObject, MutableRefObject } from 'react';

/**
 * Type helper to safely cast Three.js refs.
 * Due to version conflicts between @types/three and react-three/fiber,
 * we need to cast refs to avoid type errors.
 *
 * @example
 * ```tsx
 * const meshRef = useRef<THREE.Mesh>(null);
 * <mesh ref={asThreeRef(meshRef)} />
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function asThreeRef<T>(ref: RefObject<T> | MutableRefObject<T> | ForwardedRef<T>): any {
  return ref;
}

/**
 * Type helper for forwarded refs
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function asForwardRef<T>(ref: ForwardedRef<T>): any {
  return ref;
}

/**
 * Generic Three.js element ref type
 * Use this instead of directly typing with THREE types to avoid version conflicts
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
export type ThreeRef<_T = unknown> = any;

/**
 * Mesh ref type alias
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MeshRef = any;

/**
 * Group ref type alias
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type GroupRef = any;

/**
 * Light ref type alias
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LightRef = any;
