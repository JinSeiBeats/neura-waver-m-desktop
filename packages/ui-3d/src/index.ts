/**
 * @mw/ui-3d - Master-Weaver 3D Visualization Component Library
 *
 * A comprehensive library of 3D components built on React Three Fiber
 * for creating interactive visualizations.
 *
 * @example
 * ```tsx
 * import { Scene3D, ForceGraph, InteractiveNode, tokens3D } from '@mw/ui-3d';
 *
 * function MyVisualization() {
 *   return (
 *     <Scene3D lighting="studio">
 *       <ForceGraph nodes={nodes} connections={connections} />
 *     </Scene3D>
 *   );
 * }
 * ```
 */

// Theme
export * from './theme';

// Utils
export * from './utils';

// Hooks
export * from './hooks';

// Atoms - Basic 3D primitives
export * from './atoms';

// Molecules - Composite components
export * from './molecules';

// Organisms - Complex components
export * from './organisms';

// Templates - Full visualization templates
export * from './templates';
