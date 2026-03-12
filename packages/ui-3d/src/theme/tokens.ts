/**
 * 3D Design Tokens for Master-Weaver UI
 * Provides consistent styling across all 3D visualization components
 */

export interface GeometryScale {
  sm: number;
  md: number;
  lg: number;
}

export interface MaterialProps {
  metalness: number;
  roughness: number;
  transparent?: boolean;
  opacity?: number;
}

export interface LightConfig {
  position: [number, number, number];
  intensity: number;
  angle?: number;
}

export interface LightingPreset {
  ambient: number;
  point?: LightConfig[];
  spot?: LightConfig;
}

/**
 * 3D Design Token System
 */
export const tokens3D = {
  // Geometry sizes following atomic design scale
  geometry: {
    atom: { sm: 0.2, md: 0.4, lg: 0.6 } as GeometryScale,
    molecule: { sm: 0.5, md: 0.8, lg: 1.2 } as GeometryScale,
    organism: { sm: 1.0, md: 1.5, lg: 2.0 } as GeometryScale,
  },

  // Material property presets
  material: {
    metallic: { metalness: 0.8, roughness: 0.2 } as MaterialProps,
    glass: { metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.8 } as MaterialProps,
    matte: { metalness: 0.0, roughness: 0.8 } as MaterialProps,
    glow: { metalness: 0.3, roughness: 0.4 } as MaterialProps,
  },

  // Status colors (consistent across all 3D apps)
  status: {
    idle: '#4CAF50',      // Green - available
    working: '#2196F3',   // Blue - busy
    pending: '#FF9800',   // Orange - waiting
    error: '#F44336',     // Red - failed
    offline: '#9E9E9E',   // Gray - disconnected
    selected: '#E91E63',  // Pink - user selected
  } as const,

  // Node type colors for different visualizations
  nodeType: {
    // Agent types
    orchestrator: '#9C27B0',  // Purple
    worker: '#2196F3',        // Blue
    manager: '#4CAF50',       // Green
    specialist: '#FF9800',    // Orange
    // K8s resource types
    pod: '#00BCD4',           // Cyan
    service: '#9C27B0',       // Purple
    deployment: '#4CAF50',    // Green
    ingress: '#FF9800',       // Orange
    configmap: '#607D8B',     // Blue Gray
    secret: '#795548',        // Brown
    pvc: '#3F51B5',           // Indigo
    // Code types
    typescript: '#3178C6',    // TypeScript blue
    javascript: '#F7DF1E',    // JavaScript yellow
    css: '#264DE4',           // CSS blue
    json: '#000000',          // Black
    markdown: '#083FA1',      // Markdown blue
    test: '#15C213',          // Green
    config: '#6D6D6D',        // Gray
  } as const,

  // Connection line colors
  connection: {
    communication: '#4a4a6e',  // Purple-gray
    delegation: '#6e4a6e',     // Purple
    dependency: '#4a6e4a',     // Green
    traffic: '#00ff00',        // Bright green for traffic flow
    error: '#ff0000',          // Red for errors
  } as const,

  // Emissive intensity for different states
  emissive: {
    none: 0,
    subtle: 0.1,
    normal: 0.3,
    bright: 0.5,
    intense: 0.8,
  } as const,

  // Animation timings
  animation: {
    hover: { duration: 0.2, easing: 'easeOut' },
    select: { duration: 0.3, easing: 'easeInOut' },
    pulse: { duration: 1.5, repeat: Infinity },
    rotate: { duration: 3, repeat: Infinity },
    bounce: { duration: 0.6, easing: 'easeInOut' },
    fadeIn: { duration: 0.4, easing: 'easeOut' },
  } as const,

  // Camera defaults
  camera: {
    defaultPosition: [10, 10, 10] as [number, number, number],
    defaultTarget: [0, 0, 0] as [number, number, number],
    near: 0.1,
    far: 1000,
    fov: 50,
    minDistance: 2,
    maxDistance: 100,
    maxPolarAngle: Math.PI / 2 - 0.1, // Prevent looking from below
  } as const,

  // Grid floor defaults
  grid: {
    size: 50,
    divisions: 50,
    color1: '#2a2a2a',
    color2: '#3a3a3a',
  } as const,

  // Force simulation parameters
  physics: {
    repulsion: {
      strength: 0.5,
      minDistance: 1.0,
    },
    attraction: {
      strength: 0.02,
      restLength: 3.0,
    },
    center: {
      strength: 0.01,
    },
    damping: 0.95,
  } as const,

  // Lighting presets
  lighting: {
    studio: {
      ambient: 0.4,
      point: [
        { position: [10, 10, 10] as [number, number, number], intensity: 0.8 },
        { position: [-10, 5, -10] as [number, number, number], intensity: 0.5 },
      ],
    } as LightingPreset,
    dramatic: {
      ambient: 0.2,
      point: [
        { position: [5, 15, 5] as [number, number, number], intensity: 1.0 },
      ],
      spot: { position: [0, 20, 0] as [number, number, number], angle: 0.5, intensity: 0.8 },
    } as LightingPreset,
    soft: {
      ambient: 0.6,
      point: [
        { position: [10, 10, 10] as [number, number, number], intensity: 0.4 },
        { position: [-10, 10, -10] as [number, number, number], intensity: 0.4 },
        { position: [0, -10, 0] as [number, number, number], intensity: 0.2 },
      ],
    } as LightingPreset,
    neutral: {
      ambient: 0.5,
      point: [
        { position: [0, 10, 0] as [number, number, number], intensity: 0.6 },
      ],
    } as LightingPreset,
  },
} as const;

// Type exports for external use
export type StatusType = keyof typeof tokens3D.status;
export type NodeTypeKey = keyof typeof tokens3D.nodeType;
export type ConnectionType = keyof typeof tokens3D.connection;
export type MaterialType = keyof typeof tokens3D.material;
export type LightingPresetKey = keyof typeof tokens3D.lighting;
