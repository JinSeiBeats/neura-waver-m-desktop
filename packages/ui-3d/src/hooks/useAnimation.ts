/**
 * useAnimation hook
 *
 * Common animation patterns for 3D components including
 * pulses, rotations, scales, and transitions.
 */

import { useRef, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { tokens3D } from '../theme/tokens';

// Animation easing functions
export const easings = {
  linear: (t: number) => t,
  easeIn: (t: number) => t * t,
  easeOut: (t: number) => 1 - (1 - t) * (1 - t),
  easeInOut: (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  elastic: (t: number) => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 :
      -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4);
  },
  bounce: (t: number) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
} as const;

export type EasingFunction = keyof typeof easings;

// Animation state
interface AnimationState {
  active: boolean;
  startTime: number;
  duration: number;
  repeat: boolean;
  easing: EasingFunction;
}

// Hook options
export interface UseAnimationOptions {
  duration?: number;
  repeat?: boolean;
  easing?: EasingFunction;
  autoStart?: boolean;
}

// Animation types
export type AnimationType = 'pulse' | 'rotate' | 'scale' | 'float' | 'orbit';

/**
 * Generic animation hook that provides frame-by-frame progress values
 */
export function useAnimation(options: UseAnimationOptions = {}) {
  const {
    duration = 1000,
    repeat = false,
    easing = 'easeInOut',
    autoStart = false,
  } = options;

  const stateRef = useRef<AnimationState>({
    active: autoStart,
    startTime: 0,
    duration,
    repeat,
    easing,
  });

  const progressRef = useRef(0);

  const start = useCallback(() => {
    stateRef.current.active = true;
    stateRef.current.startTime = performance.now();
  }, []);

  const stop = useCallback(() => {
    stateRef.current.active = false;
    progressRef.current = 0;
  }, []);

  const reset = useCallback(() => {
    stateRef.current.startTime = performance.now();
    progressRef.current = 0;
  }, []);

  useFrame(() => {
    if (!stateRef.current.active) return;

    const elapsed = performance.now() - stateRef.current.startTime;
    let rawProgress = elapsed / stateRef.current.duration;

    if (rawProgress >= 1) {
      if (stateRef.current.repeat) {
        stateRef.current.startTime = performance.now();
        rawProgress = 0;
      } else {
        rawProgress = 1;
        stateRef.current.active = false;
      }
    }

    const easingFn = easings[stateRef.current.easing];
    progressRef.current = easingFn(rawProgress);
  });

  return {
    progress: progressRef,
    isActive: () => stateRef.current.active,
    start,
    stop,
    reset,
  };
}

/**
 * Pulse animation - scale up and down
 */
export function usePulseAnimation(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    minScale?: number;
    maxScale?: number;
    speed?: number;
    active?: boolean;
  } = {}
) {
  const {
    minScale = 1,
    maxScale = 1.2,
    speed = tokens3D.animation.pulse.duration,
    active = true,
  } = options;

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;

    timeRef.current += delta;
    const progress = (Math.sin(timeRef.current * (1 / speed) * Math.PI * 2) + 1) / 2;
    const scale = minScale + (maxScale - minScale) * progress;

    meshRef.current.scale.setScalar(scale);
  });

  return { timeRef };
}

/**
 * Rotation animation - continuous rotation around an axis
 */
export function useRotationAnimation(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    axis?: 'x' | 'y' | 'z';
    speed?: number;
    active?: boolean;
  } = {}
) {
  const {
    axis = 'y',
    speed = tokens3D.animation.rotate.duration,
    active = true,
  } = options;

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;

    const rotation = (delta / speed) * Math.PI * 2;
    meshRef.current.rotation[axis] += rotation;
  });
}

/**
 * Float animation - gentle up/down movement
 */
export function useFloatAnimation(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    amplitude?: number;
    speed?: number;
    active?: boolean;
  } = {}
) {
  const {
    amplitude = 0.2,
    speed = 2,
    active = true,
  } = options;

  const timeRef = useRef(0);
  const baseYRef = useRef<number | null>(null);

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;

    if (baseYRef.current === null) {
      baseYRef.current = meshRef.current.position.y;
    }

    timeRef.current += delta;
    const offset = Math.sin(timeRef.current * speed) * amplitude;
    meshRef.current.position.y = baseYRef.current + offset;
  });

  return { timeRef, baseYRef };
}

/**
 * Scale transition animation
 */
export function useScaleTransition(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    from?: number;
    to?: number;
    duration?: number;
    easing?: EasingFunction;
  } = {}
) {
  const {
    from = 0,
    to = 1,
    duration = 300,
    easing = 'easeOut',
  } = options;

  const animation = useAnimation({ duration, easing });

  useFrame(() => {
    if (!meshRef.current) return;

    const progress = animation.progress.current;
    const scale = from + (to - from) * progress;
    meshRef.current.scale.setScalar(scale);
  });

  return animation;
}

/**
 * Orbit animation - rotate around a center point
 */
export function useOrbitAnimation(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    center?: [number, number, number];
    radius?: number;
    speed?: number;
    axis?: 'xz' | 'xy' | 'yz';
    active?: boolean;
  } = {}
) {
  const {
    center = [0, 0, 0],
    radius = 5,
    speed = 10,
    axis = 'xz',
    active = true,
  } = options;

  const angleRef = useRef(0);

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;

    angleRef.current += (delta / speed) * Math.PI * 2;

    const [cx, cy, cz] = center;

    switch (axis) {
      case 'xz':
        meshRef.current.position.x = cx + Math.cos(angleRef.current) * radius;
        meshRef.current.position.z = cz + Math.sin(angleRef.current) * radius;
        break;
      case 'xy':
        meshRef.current.position.x = cx + Math.cos(angleRef.current) * radius;
        meshRef.current.position.y = cy + Math.sin(angleRef.current) * radius;
        break;
      case 'yz':
        meshRef.current.position.y = cy + Math.cos(angleRef.current) * radius;
        meshRef.current.position.z = cz + Math.sin(angleRef.current) * radius;
        break;
    }
  });

  return { angleRef };
}

/**
 * Hover scale animation
 */
export function useHoverScale(
  meshRef: React.RefObject<THREE.Mesh | THREE.Group | null>,
  options: {
    hovered: boolean;
    normalScale?: number;
    hoverScale?: number;
    speed?: number;
  }
) {
  const {
    hovered,
    normalScale = 1,
    hoverScale = 1.1,
    speed = 0.1,
  } = options;

  const currentScaleRef = useRef(normalScale);
  const targetScale = hovered ? hoverScale : normalScale;

  useFrame(() => {
    if (!meshRef.current) return;

    // Smooth interpolation
    currentScaleRef.current += (targetScale - currentScaleRef.current) * speed;
    meshRef.current.scale.setScalar(currentScaleRef.current);
  });

  return { currentScaleRef };
}

/**
 * Spring animation for natural-feeling movements
 */
export function useSpringAnimation(
  options: {
    stiffness?: number;
    damping?: number;
    mass?: number;
  } = {}
) {
  const {
    stiffness = 100,
    damping = 10,
    mass = 1,
  } = options;

  const valueRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef(0);

  const setTarget = useCallback((target: number) => {
    targetRef.current = target;
  }, []);

  useFrame((_, delta) => {
    const displacement = valueRef.current - targetRef.current;
    const springForce = -stiffness * displacement;
    const dampingForce = -damping * velocityRef.current;
    const acceleration = (springForce + dampingForce) / mass;

    velocityRef.current += acceleration * delta;
    valueRef.current += velocityRef.current * delta;
  });

  return {
    value: valueRef,
    velocity: velocityRef,
    setTarget,
  };
}

/**
 * Combined animation controller for complex sequences
 */
export function useAnimationSequence(
  animations: Array<{
    type: AnimationType;
    duration: number;
    options?: Record<string, unknown>;
  }>
) {
  const currentIndexRef = useRef(0);
  const startTimeRef = useRef(performance.now());
  const isRunningRef = useRef(false);

  const start = useCallback(() => {
    currentIndexRef.current = 0;
    startTimeRef.current = performance.now();
    isRunningRef.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunningRef.current = false;
  }, []);

  const reset = useCallback(() => {
    currentIndexRef.current = 0;
    startTimeRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (!isRunningRef.current) return;

    const checkProgress = () => {
      const currentAnim = animations[currentIndexRef.current];
      if (!currentAnim) {
        isRunningRef.current = false;
        return;
      }

      const elapsed = performance.now() - startTimeRef.current;
      if (elapsed >= currentAnim.duration) {
        currentIndexRef.current++;
        startTimeRef.current = performance.now();

        if (currentIndexRef.current >= animations.length) {
          isRunningRef.current = false;
        }
      }
    };

    const interval = setInterval(checkProgress, 16);
    return () => clearInterval(interval);
  }, [animations]);

  return {
    currentIndex: currentIndexRef,
    isRunning: isRunningRef,
    start,
    stop,
    reset,
  };
}
