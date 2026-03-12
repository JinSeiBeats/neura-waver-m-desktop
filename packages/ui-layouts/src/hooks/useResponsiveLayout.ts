/**
 * Hook for responsive layout state management
 * @module packages/ui-layouts/hooks/useResponsiveLayout
 */

import { useState, useEffect, useCallback } from 'react';
import type { BreakpointConfig, LayoutConfig } from '../types';

/**
 * Breakpoint values in pixels
 */
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * Get current breakpoint based on window width
 */
function getCurrentBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS['2xl']) return '2xl';
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  return 'sm';
}

/**
 * Get resolved config for current breakpoint
 */
function resolveConfig(
  breakpoints: BreakpointConfig | undefined,
  currentBreakpoint: Breakpoint,
  defaultConfig: LayoutConfig
): LayoutConfig {
  if (!breakpoints) return defaultConfig;

  // Cascade from smallest to current breakpoint
  const breakpointOrder: Breakpoint[] = ['sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);

  let resolved = { ...defaultConfig };
  for (let i = 0; i <= currentIndex; i++) {
    const bp = breakpointOrder[i];
    if (breakpoints[bp]) {
      resolved = { ...resolved, ...breakpoints[bp] };
    }
  }

  return resolved;
}

export interface UseResponsiveLayoutOptions {
  /** Breakpoint configuration */
  breakpoints?: BreakpointConfig;
  /** Default layout config */
  defaultConfig?: LayoutConfig;
}

export interface UseResponsiveLayoutReturn {
  /** Current breakpoint */
  breakpoint: Breakpoint;
  /** Window width */
  width: number;
  /** Resolved layout config */
  config: LayoutConfig;
  /** Whether on mobile */
  isMobile: boolean;
  /** Whether on tablet */
  isTablet: boolean;
  /** Whether on desktop */
  isDesktop: boolean;
}

/**
 * Hook for managing responsive layout state
 *
 * @example
 * ```tsx
 * const { breakpoint, isMobile, config } = useResponsiveLayout({
 *   breakpoints: {
 *     sm: { sidebarVisible: false },
 *     lg: { sidebarVisible: true, sidebarCollapsed: false }
 *   }
 * });
 * ```
 */
export function useResponsiveLayout(
  options: UseResponsiveLayoutOptions = {}
): UseResponsiveLayoutReturn {
  const { breakpoints, defaultConfig = {} } = options;

  const [width, setWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  const handleResize = useCallback(() => {
    setWidth(window.innerWidth);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  const breakpoint = getCurrentBreakpoint(width);
  const config = resolveConfig(breakpoints, breakpoint, defaultConfig);

  return {
    breakpoint,
    width,
    config,
    isMobile: breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: ['lg', 'xl', '2xl'].includes(breakpoint),
  };
}

export default useResponsiveLayout;
